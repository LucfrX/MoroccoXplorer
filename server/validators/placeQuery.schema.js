const { z } = require("zod");

const scalarOpt = z.union([z.string(), z.number()]).optional();

const placeQuerySchema = z.object({
  ids: scalarOpt,
  query: scalarOpt,
  category: scalarOpt,
  section: scalarOpt,
  browse: scalarOpt,
  city: scalarOpt,
  minPrice: scalarOpt,
  maxPrice: scalarOpt,
  minRating: scalarOpt,
  duration: scalarOpt,
  sort: scalarOpt,
  page: scalarOpt,
  limit: scalarOpt,
});

module.exports = { placeQuerySchema };
