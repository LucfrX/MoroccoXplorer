const express = require("express");
const cors = require("cors");
const compression = require("compression");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const placesRoutes = require("./routes/places.routes");
const cultureRoutes = require("./routes/cultureRoutes");
const chatRoutes = require("./routes/chatRoutes");
const citiesRoutes = require("./routes/cities.routes");
const { requestLogger } = require("./middleware/requestLogger");
const { errorHandler } = require("./middleware/errorHandler");
const { connectDb } = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});

const placesLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many place queries, slow down for a minute." },
});

app.use(
  cors({
    origin: [CLIENT_URL, "http://localhost:5173", "http://localhost:5174"],
    credentials: false,
  })
);
app.use(helmet());
app.use(compression());
app.use(express.json());
app.use(requestLogger);
app.use("/api", apiLimiter);
app.use("/api/places", placesLimiter);

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "MoroccoXplorer API",
    env: process.env.NODE_ENV || "development",
  });
});

app.use("/places", placesRoutes);
app.use("/api/places", placesRoutes);
app.use("/culture", cultureRoutes);
app.use("/chat", chatRoutes);
app.use("/cities", citiesRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.use(errorHandler);

async function startServer() {
  try {
    await connectDb();
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("MongoDB unavailable at startup:", err.message);
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
      return;
    }
    // Keep API available in development even without DB; places endpoint returns empty payloads.
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server running without DB on http://localhost:${PORT}`);
    });
  }
}

void startServer();
