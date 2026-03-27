import { useEffect, useMemo, useState } from "react";
import { fetchPlaces, fetchPlacesByIds } from "../api/placesApi";
import { savedRecordToExplore } from "../data/explorePlaces";
import { getSavedPlaces } from "../utils/personalization";

/**
 * Explore page catalog: API list with pagination + saved tab via ids.
 * Uses a serialized query key so the effect does not depend on object identity.
 */
export function useExplorePlaces({
  listQueryParams,
  filterEpochKey,
  urlCategory,
  page,
}) {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);

  const listQueryKey = useMemo(
    () => JSON.stringify(listQueryParams),
    [listQueryParams]
  );

  useEffect(() => {
    const ac = new AbortController();

    async function run() {
      if (urlCategory === "saved") {
        setLoading(true);
        setError(null);
        try {
          const saved = getSavedPlaces();
          if (saved.length === 0) {
            setPlaces([]);
            setTotal(0);
            return;
          }
          const ids = saved.map((s) => String(s.id));
          const json = await fetchPlacesByIds(ids, { signal: ac.signal });
          const byId = new Map(
            (json.data || []).map((p) => [String(p.id), p])
          );
          const merged = ids
            .map((id) => {
              const fromApi = byId.get(id);
              if (fromApi) return fromApi;
              const rec = saved.find((s) => String(s.id) === id);
              return rec ? savedRecordToExplore(rec) : null;
            })
            .filter(Boolean);
          setPlaces(merged);
          setTotal(merged.length);
        } catch (err) {
          if (err.name === "AbortError") return;
          setError(
            err?.message && typeof err.message === "string"
              ? err.message
              : "Failed to load places"
          );
          const saved = getSavedPlaces();
          setPlaces(saved.map(savedRecordToExplore));
          setTotal(saved.length);
        } finally {
          setLoading(false);
          setLoadingMore(false);
        }
        return;
      }

      const isFirst = page === 1;
      if (isFirst) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      try {
        const json = await fetchPlaces(listQueryParams, { signal: ac.signal });
        if (isFirst) {
          setPlaces(json.data || []);
        } else {
          setPlaces((prev) => [...prev, ...(json.data || [])]);
        }
        setTotal(json.meta?.total ?? 0);
      } catch (err) {
        if (err.name === "AbortError") return;
        const message =
          err?.message && typeof err.message === "string"
            ? err.message
            : "Failed to load places";
        const transientApiError =
          /502|bad gateway|network|failed to fetch/i.test(message);
        if (isFirst && transientApiError) {
          setPlaces([]);
          setTotal(0);
          setError(null);
          return;
        }
        setError(
          message
        );
        if (isFirst) setPlaces([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    }

    void run();
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- listQueryKey serializes listQueryParams; object identity must not retrigger fetches.
  }, [listQueryKey, filterEpochKey, urlCategory, page]);

  return {
    places,
    loading,
    loadingMore,
    error,
    total,
  };
}
