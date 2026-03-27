const mongoose = require("mongoose");

const placeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    locationLabel: { type: String, default: "" },
    rating: { type: Number, default: 0, min: 0, max: 5, index: true },
    reviews: { type: Number, default: 0, min: 0, index: true },
    accent: { type: String, default: "maroon" },
    tags: { type: [String], default: [] },
    section: { type: String, default: "", index: true },
    browseCategory: { type: String, default: "", index: true },
    city: { type: String, default: "Morocco", index: true },
    lng: { type: Number, default: null },
    lat: { type: Number, default: null },
    price: { type: Number, default: 0, index: true },
    duration: { type: String, default: "Half day", index: true },
    popularityScore: { type: Number, default: 0, index: true },
    description: { type: String, default: "" },
    images: { type: [String], default: [] },
    amenities: { type: [String], default: [] },
  },
  { timestamps: true, versionKey: false }
);

placeSchema.index({ city: 1, browseCategory: 1, section: 1 });
placeSchema.index({ rating: -1, reviews: -1, popularityScore: -1 });
placeSchema.index({ price: 1, duration: 1 });
placeSchema.index({ title: "text", subtitle: "text", locationLabel: "text" });

module.exports = mongoose.model("Place", placeSchema);
