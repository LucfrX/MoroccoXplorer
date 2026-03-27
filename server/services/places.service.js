const placeModel = require("../models/place.model");
const { buildPaginationMeta } = require("../utils/paginationMeta");
const { SECTION_SLUGS } = require("../utils/validatePlacesQuery");

function escRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function sortPlaces(list, sortKey) {
  const sorted = [...list];
  const durationRank = {
    "Half day": 1,
    "Full day": 2,
    "2 days": 3,
    "3+ days": 4,
  };
  switch (sortKey) {
    case "rating_desc":
      sorted.sort((a, b) => b.rating - a.rating);
      break;
    case "price_asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "reviews_desc":
      sorted.sort((a, b) => b.reviews - a.reviews);
      break;
    case "city_asc":
      sorted.sort((a, b) => a.city.localeCompare(b.city));
      break;
    case "duration_asc":
      sorted.sort(
        (a, b) =>
          (durationRank[a.duration] || 999) - (durationRank[b.duration] || 999)
      );
      break;
    case "popularity_desc":
    default:
      sorted.sort((a, b) => b.popularityScore - a.popularityScore);
      break;
  }
  return sorted;
}

function toMongoSort(sortKey) {
  switch (sortKey) {
    case "rating_desc":
      return { rating: -1 };
    case "price_asc":
      return { price: 1 };
    case "reviews_desc":
      return { reviews: -1 };
    case "city_asc":
      return { city: 1 };
    case "duration_asc":
      return { duration: 1 };
    case "popularity_desc":
    default:
      return { popularityScore: -1 };
  }
}

const sortMap = {
  rating: "rating_desc",
  rating_desc: "rating_desc",
  "top-rated": "rating_desc",
  price_asc: "price_asc",
  reviews_desc: "reviews_desc",
  popular: "reviews_desc",
  city_asc: "city_asc",
  nearest: "city_asc",
  duration: "duration_asc",
  duration_asc: "duration_asc",
  popularity: "popularity_desc",
  popularity_desc: "popularity_desc",
};

/** @param {object} normalized Output of validatePlacesQuery (ok branch) */
async function getFilteredPlaces(normalized) {
  if (normalized.mode === "ids") {
    const all = await placeModel.findPlacesByIds(normalized.ids);
    const map = new Map(all.map((p) => [String(p.id), p]));
    const data = normalized.ids.map((id) => map.get(id)).filter(Boolean);
    const limit = data.length || 12;
    return {
      data,
      meta: buildPaginationMeta(data.length, 1, limit),
    };
  }

  const n = normalized;
  /** @type {Record<string, unknown>} */
  const filter = {};

  const q = String(n.query || "").trim().toLowerCase();
  if (q) {
    const re = new RegExp(escRegex(q), "i");
    filter.$or = [{ title: re }, { subtitle: re }, { locationLabel: re }];
  }

  if (n.city && n.city !== "All cities") {
    filter.city = new RegExp(`^${escRegex(n.city)}$`, "i");
  }

  if (Number.isFinite(n.minRating) && n.minRating > 0) {
    filter.rating = { $gte: n.minRating };
  }

  if (Number.isFinite(n.minPrice) || Number.isFinite(n.maxPrice)) {
    filter.price = {};
    if (Number.isFinite(n.minPrice)) filter.price.$gte = n.minPrice;
    if (Number.isFinite(n.maxPrice)) filter.price.$lte = n.maxPrice;
  }

  if (n.duration && n.duration !== "Any duration") {
    filter.duration = n.duration;
  }

  if (n.section) {
    filter.section = n.section;
  } else if (n.category) {
    if (SECTION_SLUGS.has(n.category)) {
      filter.section = n.category;
    } else {
      filter.browseCategory = n.category;
    }
  }

  if (n.browse) {
    const browseValues = n.browse
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (browseValues.length > 0) {
      filter.browseCategory = { $in: browseValues };
    }
  }

  const sortKey = sortMap[n.sort] || "popularity_desc";
  const page = n.page;
  const limit = n.limit;
  const skip = (page - 1) * limit;

  let data = await placeModel.findPlaces(filter, {
    sort: toMongoSort(sortKey),
    skip,
    limit,
  });
  if (sortKey === "duration_asc") {
    data = sortPlaces(data, sortKey);
  }

  const total = await placeModel.countPlaces(filter);

  return {
    data,
    meta: buildPaginationMeta(total, page, limit),
  };
}

async function getPlaceById(id) {
  const place = await placeModel.findPlaceById(id);
  if (!place) return null;

  const city = place.city || place.locationLabel || "Morocco";
  const typeLabel =
    place.browseCategory || place.section || "local experience";
  const duration = place.duration || "Flexible";

  return {
    ...place,
    description:
      place.description ||
      `${place.title} in ${city}. ${place.subtitle || "A curated local experience"} designed for travelers who want authentic Morocco moments.`,
    images:
      Array.isArray(place.images) && place.images.length > 0
        ? place.images
        : [
            `https://picsum.photos/seed/${encodeURIComponent(place.id)}-1/1400/900`,
            `https://picsum.photos/seed/${encodeURIComponent(place.id)}-2/1200/800`,
            `https://picsum.photos/seed/${encodeURIComponent(place.id)}-3/1200/800`,
          ],
    amenities:
      Array.isArray(place.amenities) && place.amenities.length > 0
        ? place.amenities
        : ["Local guide", "Free cancellation", "Instant confirmation"],
    duration,
    tags:
      Array.isArray(place.tags) && place.tags.length > 0
        ? place.tags
        : [typeLabel, "Verified"],
  };
}

module.exports = {
  getFilteredPlaces,
  getPlaceById,
};
