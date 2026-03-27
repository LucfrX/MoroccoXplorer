/** Simple in-memory TTL cache for list responses (swap for Redis later). */

const store = new Map();
const DEFAULT_TTL_MS = 30_000;
/** Prevent unbounded memory growth under traffic. */
const MAX_ENTRIES = 200;

function get(key) {
  const e = store.get(key);
  if (!e) return null;
  if (Date.now() > e.expires) {
    store.delete(key);
    return null;
  }
  return e.value;
}

function set(key, value, ttlMs = DEFAULT_TTL_MS) {
  if (store.has(key)) {
    store.delete(key);
  } else if (store.size >= MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }
  store.set(key, { value, expires: Date.now() + ttlMs });
}

module.exports = { get, set };
