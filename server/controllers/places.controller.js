const placesService = require("../services/places.service");
const { validatePlacesQuery } = require("../utils/validatePlacesQuery");
const placesCache = require("../utils/placesCache");
const { placeQuerySchema } = require("../validators/placeQuery.schema");
const { analyticsEvent } = require("../utils/analyticsLogger");
const { buildPaginationMeta } = require("../utils/paginationMeta");
const mongoose = require("mongoose");

function isDbUnavailable() {
  return mongoose.connection.readyState !== 1;
}

const getPlaces = async (req, res) => {
  try {
    const parsed = placeQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid query params" });
    }

    const v = validatePlacesQuery(req.query);
    if (!v.ok) {
      return res.status(400).json({ error: v.error });
    }

    if (v.normalized.query) {
      analyticsEvent("SEARCH_QUERY", {
        query: v.normalized.query,
        category: v.normalized.category || null,
        city: v.normalized.city || null,
      });
    }

    if (v.normalized.mode === "list") {
      const cacheKey = JSON.stringify(v.normalized);
      const hit = placesCache.get(cacheKey);
      if (hit) {
        return res.json(hit);
      }
    }

    if (isDbUnavailable()) {
      return res.json({
        data: [],
        meta: buildPaginationMeta(0, v.normalized.page || 1, v.normalized.limit || 12),
      });
    }

    const result = await placesService.getFilteredPlaces(v.normalized);

    if (v.normalized.mode === "list") {
      placesCache.set(JSON.stringify(v.normalized), result);
    }

    return res.json(result);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ message: "Failed to load places" });
  }
};

const getPlaceById = async (req, res) => {
  try {
    const { id } = req.params;
    const cleanId = String(id || "").trim();
    if (!cleanId || cleanId.length > 200) {
      return res.status(400).json({ error: "Invalid place id" });
    }

    if (isDbUnavailable()) {
      return res.status(503).json({ error: "Database unavailable" });
    }

    const place = await placesService.getPlaceById(cleanId);
    if (!place) {
      return res.status(404).json({ error: "Place not found" });
    }
    analyticsEvent("PLACE_VIEW", { id: cleanId });
    return res.json(place);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

module.exports = { getPlaces, getPlaceById };
