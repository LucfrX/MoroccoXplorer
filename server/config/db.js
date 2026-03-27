const mongoose = require("mongoose");

function getMongoUri() {
  if (process.env.MONGO_URI) return process.env.MONGO_URI;
  if (process.env.NODE_ENV === "production") {
    throw new Error("MONGO_URI is required in production");
  }
  return "mongodb://127.0.0.1:27017/moroccoxplorer";
}

async function connectDb() {
  const uri = getMongoUri();
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10_000,
  });
  // eslint-disable-next-line no-console
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

module.exports = { connectDb };
