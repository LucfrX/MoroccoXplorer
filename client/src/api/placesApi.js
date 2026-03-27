import { apiFetch } from "./apiClient";
const PLACES_BASE = "/api/places";

/**
 * @param {Response} res
 * @returns {Promise<string>}
 */
async function readErrorMessage(res) {
  const text = await res.text();
  if (!text) return `Request failed (${res.status})`;
  try {
    const j = JSON.parse(text);
    if (typeof j.error === "string") return j.error;
    if (typeof j.message === "string") return j.message;
  } catch {
    /* not JSON */
  }
  return text.slice(0, 200);
}

/**
 * @param {string} sortBy UI value from SortDropdown
 * @returns {string} server sort key
 */
export function mapSortToApi(sortBy) {
  const m = {
    "top-rated": "rating_desc",
    "price-asc": "price_asc",
    popular: "reviews_desc",
    nearest: "city_asc",
    duration: "duration_asc",
  };
  return m[sortBy] || "popularity_desc";
}

/**
 * Trim and lowercase free-text search for consistent API matching.
 * @param {Record<string, string | number | undefined | null>} params
 * @returns {Record<string, string>}
 */
export function normalizePlacesParams(params) {
  /** @type {Record<string, string>} */
  const out = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    let s = String(v).trim();
    if (k === "query") {
      s = s.toLowerCase();
    }
    if (s !== "") out[k] = s;
  }
  return out;
}

/**
 * @param {Record<string, string | number | undefined | null>} query
 * @param {{ signal?: AbortSignal }} [opts]
 * @returns {Promise<{ data: unknown[], meta: { total: number, page: number, limit: number, totalPages: number } }>}
 */
export async function fetchPlaces(query, opts = {}) {
  const params = normalizePlacesParams(query);
  const qs = new URLSearchParams(params).toString();
  const url = qs ? `${PLACES_BASE}?${qs}` : PLACES_BASE;
  const res = await apiFetch(url, { signal: opts.signal });
  if (!res.ok) {
    const msg = await readErrorMessage(res);
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

/**
 * @param {string[]} ids
 * @param {{ signal?: AbortSignal }} [opts]
 */
export async function fetchPlacesByIds(ids, opts = {}) {
  if (!ids.length) {
    return {
      data: [],
      meta: { total: 0, page: 1, limit: 12, totalPages: 0 },
    };
  }
  return fetchPlaces({ ids: ids.join(",") }, opts);
}

/**
 * @param {string} id
 * @param {{ signal?: AbortSignal }} [opts]
 */
export async function fetchPlaceById(id, opts = {}) {
  const res = await apiFetch(
    `${PLACES_BASE}/${encodeURIComponent(id)}`,
    { signal: opts.signal }
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    const msg = await readErrorMessage(res);
    const err = new Error(msg || "Failed to fetch place");
    err.status = res.status;
    throw err;
  }
  return res.json();
}
