const MAX_QUERY_LEN = 500;
const MAX_IDS_LEN = 4000;

const SECTION_SLUGS = new Set([
  "interest",
  "picked",
  "nearby",
  "itineraries",
  "coast",
  "landmarks",
]);

function parseNum(v) {
  if (v === undefined || v === null || v === "") return NaN;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function parseIntSafe(v, fallback, min, max) {
  const n = parseInt(String(v), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/**
 * @param {Record<string, unknown>} q
 * @returns {{ ok: true, normalized: object } | { ok: false, error: string }}
 */
function validatePlacesQuery(q) {
  const idsParam = q.ids;
  if (idsParam != null && String(idsParam).trim() !== "") {
    const raw = String(idsParam);
    if (raw.length > MAX_IDS_LEN) {
      return { ok: false, error: "Invalid query parameters" };
    }
    const ids = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (ids.length === 0) {
      return { ok: false, error: "Invalid query parameters" };
    }
    return {
      ok: true,
      normalized: { mode: "ids", ids },
    };
  }

  const queryStr = q.query != null ? String(q.query).trim() : "";
  if (queryStr.length > MAX_QUERY_LEN) {
    return { ok: false, error: "Invalid query parameters" };
  }

  const page = parseIntSafe(q.page, 1, 1, 10_000);
  const limit = parseIntSafe(q.limit, 12, 1, 100);

  const minPrice = parseNum(q.minPrice);
  const maxPrice = parseNum(q.maxPrice);
  if (Number.isFinite(minPrice) && Number.isFinite(maxPrice) && minPrice > maxPrice) {
    return { ok: false, error: "Invalid query parameters" };
  }

  const minRating = parseNum(q.minRating);
  if (
    String(q.minRating || "").trim() !== "" &&
    (!Number.isFinite(minRating) || minRating < 0 || minRating > 5)
  ) {
    return { ok: false, error: "Invalid query parameters" };
  }

  const category = q.category != null ? String(q.category).trim() : "";
  if (category.length > 120) {
    return { ok: false, error: "Invalid query parameters" };
  }

  const sortRaw = q.sort != null ? String(q.sort).trim() : "";

  return {
    ok: true,
    normalized: {
      mode: "list",
      query: queryStr,
      category,
      section: q.section != null ? String(q.section).trim() : "",
      browse: q.browse != null ? String(q.browse).trim() : "",
      city: q.city != null ? String(q.city).trim() : "",
      duration: q.duration != null ? String(q.duration).trim() : "",
      minRating: Number.isFinite(minRating) ? minRating : NaN,
      minPrice: Number.isFinite(minPrice) ? minPrice : NaN,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : NaN,
      sort: sortRaw,
      page,
      limit,
    },
  };
}

module.exports = {
  validatePlacesQuery,
  SECTION_SLUGS,
};
