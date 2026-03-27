import { useEffect, useMemo, useState } from "react";
import { fetchPlaces } from "../api/placesApi";

function stableParamsKey(params) {
  if (params == null) return "";
  if (typeof params !== "object") return JSON.stringify(params);
  const sorted = {};
  for (const k of Object.keys(params).sort()) {
    sorted[k] = params[k];
  }
  return JSON.stringify(sorted);
}

/**
 * Generic list fetch for places (home sections, simple lists).
 * @param {Record<string, string | number | undefined | null> | null} params
 * @param {{ enabled?: boolean }} [options]
 */
export function usePlaces(params, options = {}) {
  const { enabled = true } = options;
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);

  const paramsKey = useMemo(() => stableParamsKey(params), [params]);

  useEffect(() => {
    if (!enabled || params == null) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    const ac = new AbortController();

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchPlaces(params, { signal: ac.signal });
        if (active) {
          setData(res.data || []);
          setMeta(res.meta || null);
        }
      } catch (e) {
        if (e.name === "AbortError") return;
        if (active) {
          setError(e);
          setData([]);
          setMeta(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      ac.abort();
    };
  }, [paramsKey, enabled]);

  return { data, meta, loading, error };
}
