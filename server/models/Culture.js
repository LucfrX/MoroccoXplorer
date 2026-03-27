const mongoose = require("mongoose");

// Placeholder schema: the real fields come back when you rebuild the app.
const cultureSchema = new mongoose.Schema({}, { timestamps: true });

module.exports = mongoose.model("Culture", cultureSchema);
