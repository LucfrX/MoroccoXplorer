require("dotenv").config();
const mongoose = require("mongoose");
const { connectDb } = require("../config/db");
const Place = require("../models/Place");
const { PLACES } = require("../data/placesSeed");

async function seedPlaces() {
  await connectDb();

  if (!Array.isArray(PLACES) || PLACES.length === 0) {
    // eslint-disable-next-line no-console
    console.log("No places found in seed source.");
    return;
  }

  const ops = PLACES.map((p) => ({
    updateOne: {
      filter: { id: String(p.id) },
      update: { $set: { ...p, id: String(p.id) } },
      upsert: true,
    },
  }));

  const result = await Place.bulkWrite(ops, { ordered: false });
  // eslint-disable-next-line no-console
  console.log(
    `Seed complete. upserted=${result.upsertedCount || 0} modified=${result.modifiedCount || 0} matched=${result.matchedCount || 0}`
  );
}

seedPlaces()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
