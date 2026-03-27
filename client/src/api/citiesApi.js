import { apiFetch } from "./apiClient";

/**
 * @param {{ signal?: AbortSignal }} [opts]
 * @returns {Promise<{ city?: string }>}
 */
export async function fetchRandomCity(opts = {}) {
  const res = await apiFetch("/cities/random", { signal: opts.signal });
  if (!res.ok) throw new Error(`cities request failed (${res.status})`);
  return res.json();
}
