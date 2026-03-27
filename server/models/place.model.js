const Place = require("./Place");

async function findPlaceById(id) {
  return Place.findOne({ id: String(id) }).lean();
}

async function findPlacesByIds(ids) {
  if (!ids || !ids.length) return [];
  return Place.find({ id: { $in: ids.map((x) => String(x)) } }).lean();
}

async function findPlaces(filter, opts = {}) {
  const query = Place.find(filter);
  if (opts.sort) query.sort(opts.sort);
  if (Number.isFinite(opts.skip) && opts.skip > 0) query.skip(opts.skip);
  if (Number.isFinite(opts.limit) && opts.limit > 0) query.limit(opts.limit);
  return query.lean();
}

async function countPlaces(filter) {
  return Place.countDocuments(filter);
}

module.exports = {
  findPlaceById,
  findPlacesByIds,
  findPlaces,
  countPlaces,
};
