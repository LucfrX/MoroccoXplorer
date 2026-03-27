import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { Filter, SlidersHorizontal } from "lucide-react";
import { mapSortToApi } from "../api/placesApi";
import ExploreCategoryChips, {
  SectionFilterHint,
} from "../components/explore/ExploreCategoryChips";
import ExploreMap from "../components/ExploreMap";
import ExploreSearchBar from "../components/explore/ExploreSearchBar";
import {
  FilterMobileSheet,
  FilterSidebar,
} from "../components/explore/ExploreFilters";
import MapViewToggle from "../components/explore/MapViewToggle";
import ResultsGrid from "../components/explore/ResultsGrid";
import SortDropdown from "../components/explore/SortDropdown";
import { SECTION_SLUGS } from "../constants/exploreConstants";
import { useExplorePlaces } from "../hooks/useExplorePlaces";
import {
  addRecentSearch,
  getRecentSearches,
} from "../utils/personalization";
import { trackEvent } from "../utils/analytics";
import { useI18n } from "../i18n/I18nProvider";

function defaultFilterState() {
  return {
    minPrice: 0,
    maxPrice: 500,
    minRating: 0,
    city: "All cities",
    duration: "Any duration",
    browseSet: new Set(),
  };
}

export default function ExplorePage() {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("query") || "";
  const urlCategory = searchParams.get("category") || "";
  const urlCity = searchParams.get("city") || "";

  const [localQuery, setLocalQuery] = useState(urlQuery);
  const debounceRef = useRef(null);

  const [draft, setDraft] = useState(defaultFilterState);
  const [applied, setApplied] = useState(defaultFilterState);
  const [sortBy, setSortBy] = useState("top-rated");
  const [viewMode, setViewMode] = useState("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [savedVersion, setSavedVersion] = useState(0);
  const [recentTick, setRecentTick] = useState(0);
  const [retryNonce, setRetryNonce] = useState(0);
  const [hoveredId, setHoveredId] = useState(null);
  const [page, setPage] = useState(1);

  const bumpSaved = useCallback(() => setSavedVersion((v) => v + 1), []);

  const appliedKey = useMemo(
    () =>
      JSON.stringify({
        minPrice: applied.minPrice,
        maxPrice: applied.maxPrice,
        minRating: applied.minRating,
        city: applied.city,
        duration: applied.duration,
        browse: [...applied.browseSet].sort().join(","),
      }),
    [applied]
  );

  const filterEpochKey = useMemo(
    () =>
      `${urlQuery}|${urlCategory}|${urlCity}|${appliedKey}|${sortBy}|${
        urlCategory === "saved" ? savedVersion : ""
      }|${retryNonce}`,
    [urlQuery, urlCategory, urlCity, appliedKey, sortBy, savedVersion, retryNonce]
  );

  useLayoutEffect(() => {
    setPage(1);
  }, [filterEpochKey]);

  const listQueryParams = useMemo(() => {
    const q = {
      page: String(page),
      limit: "12",
      sort: mapSortToApi(sortBy),
    };
    const tq = urlQuery.trim();
    if (tq) q.query = tq;
    if (urlCategory && urlCategory !== "saved") {
      q.category = urlCategory;
    }
    if (applied.browseSet.size > 0) {
      q.browse = [...applied.browseSet].join(",");
    }
    const selectedCity = applied.city !== "All cities" ? applied.city : urlCity;
    if (selectedCity) q.city = selectedCity;
    if (applied.minRating > 0) q.minRating = String(applied.minRating);
    if (applied.duration !== "Any duration") q.duration = applied.duration;
    if (applied.minPrice > 0) q.minPrice = String(applied.minPrice);
    if (applied.maxPrice < 500) q.maxPrice = String(applied.maxPrice);
    return q;
  }, [page, urlQuery, urlCategory, urlCity, applied, sortBy]);

  const { places, loading, loadingMore, error, total } = useExplorePlaces({
    listQueryParams,
    filterEpochKey,
    urlCategory,
    page,
  });

  useEffect(() => {
    setLocalQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (!urlCity) return;
    setDraft((d) => ({ ...d, city: urlCity }));
    setApplied((a) => ({ ...a, city: urlCity }));
  }, [urlCity]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearchParams(
        (prev) => {
          const n = new URLSearchParams(prev);
          const t = localQuery.trim();
          if (t) n.set("query", t);
          else n.delete("query");
          return n;
        },
        { replace: true }
      );
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [localQuery, setSearchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const t = localQuery.trim();
    if (t) {
      addRecentSearch(t);
      trackEvent("SEARCH_QUERY", {
        query: t,
        category: urlCategory || null,
        city: applied.city !== "All cities" ? applied.city : urlCity || null,
        source: "ExplorePage",
      });
      setRecentTick((x) => x + 1);
    }
    setSearchParams(
      (prev) => {
        const n = new URLSearchParams(prev);
        if (t) n.set("query", t);
        else n.delete("query");
        return n;
      },
      { replace: true }
    );
  };

  const setCategoryParam = (value) => {
    setSearchParams(
      (prev) => {
        const n = new URLSearchParams(prev);
        if (value) n.set("category", value);
        else n.delete("category");
        return n;
      },
      { replace: true }
    );
  };

  const handleDraftChange = (patch) => {
    setDraft((d) => ({
      ...d,
      ...patch,
      browseSet:
        patch.browseSet !== undefined ? patch.browseSet : d.browseSet,
    }));
  };

  const handleApplyFilters = () => {
    setApplied({
      ...draft,
      browseSet: new Set(draft.browseSet),
    });
    setMobileFiltersOpen(false);
  };

  const handleResetFilters = () => {
    const next = defaultFilterState();
    setDraft(next);
    setApplied(next);
  };

  const clearAllFilters = () => {
    setLocalQuery("");
    setSearchParams(new URLSearchParams(), { replace: true });
    handleResetFilters();
  };

  const recentSearches = useMemo(() => {
    void recentTick;
    return getRecentSearches();
  }, [recentTick]);

  const filterSummary = useMemo(() => {
    const parts = [];
    if (localQuery.trim()) parts.push(`“${localQuery.trim()}”`);
    if (urlCategory && SECTION_SLUGS.has(urlCategory)) {
      parts.push(`collection: ${urlCategory}`);
    } else if (urlCategory) {
      parts.push(`type: ${urlCategory}`);
    }
    if (applied.minPrice > 0 || applied.maxPrice < 500) {
      parts.push(`MAD ${applied.minPrice}–${applied.maxPrice}`);
    }
    if (applied.minRating > 0) parts.push(`${applied.minRating}★+`);
    if (applied.city !== "All cities") parts.push(applied.city);
    if (applied.duration !== "Any duration") parts.push(applied.duration);
    if (applied.browseSet.size > 0) {
      parts.push([...applied.browseSet].join(", "));
    }
    return parts;
  }, [localQuery, urlCategory, applied]);

  const sectionHint =
    urlCategory && SECTION_SLUGS.has(urlCategory) ? urlCategory : "";

  const filterProps = {
    minPrice: draft.minPrice,
    maxPrice: draft.maxPrice,
    minRating: draft.minRating,
    city: draft.city,
    duration: draft.duration,
    browseSet: draft.browseSet,
    onChange: handleDraftChange,
    onApply: handleApplyFilters,
    onReset: handleResetFilters,
  };

  const canLoadMore =
    urlCategory !== "saved" &&
    !loading &&
    !loadingMore &&
    places.length < total;

  const handleLoadMore = () => {
    setPage((p) => p + 1);
  };

  const handleRetry = () => {
    setRetryNonce((n) => n + 1);
  };

  return (
    <Motion.div
      className="space-y-8 pb-16"
      initial={reduced ? false : { opacity: 0 }}
      animate={reduced ? false : { opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex flex-col gap-4 border-b border-slate-200/60 pb-8 dark:border-white/10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {t("explore_title", "Explore Morocco")}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t(
                "explore_subtitle",
                "Search, filter, and save - synced with your home experience."
              )}
            </p>
          </div>
          <Link
            to="/"
            className="text-sm font-semibold text-[#006233] hover:underline dark:text-[#34d399]"
          >
            ← {t("back_home", "Home")}
          </Link>
        </div>

        <ExploreSearchBar
          value={localQuery}
          onChange={setLocalQuery}
          onSubmit={handleSearchSubmit}
        />

        <div className="space-y-2">
          <ExploreCategoryChips
            urlCategory={urlCategory}
            onSelect={setCategoryParam}
          />
          <SectionFilterHint section={sectionHint} />
        </div>

        {recentSearches.length > 0 ? (
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              {t("recent_searches", "Recent searches")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {recentSearches.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setLocalQuery(q);
                    setSearchParams(
                      (prev) => {
                        const n = new URLSearchParams(prev);
                        n.set("query", q);
                        return n;
                      },
                      { replace: true }
                    );
                  }}
                  className="rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <FilterSidebar {...filterProps} />

        <div className="min-w-0 flex-1 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm lg:hidden dark:border-white/10 dark:bg-slate-900 dark:text-white"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                {t("filters", "Filters")}
              </button>
              <MapViewToggle mode={viewMode} onChange={setViewMode} />
              <SortDropdown value={sortBy} onChange={setSortBy} />
            </div>
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-white"
            >
              <Filter className="h-4 w-4" />
              {t("clear_filters", "Clear all filters")}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/60 bg-white/50 px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950/40">
            <p className="font-semibold text-slate-900 dark:text-white">
              {loading ? (
                <span className="inline-block h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              ) : (
                <>
                  {total} {t("results_found", "results found")}
                </>
              )}
            </p>
            {filterSummary.length > 0 ? (
              <p className="mt-1 text-slate-600 dark:text-slate-400">
                {t("active_filters", "Active")}: {filterSummary.join(" · ")}
              </p>
            ) : (
              <p className="mt-1 text-slate-500 dark:text-slate-500">
                {t("no_extra_filters", "No extra filters applied")}
              </p>
            )}
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200/80 bg-red-50/80 px-4 py-4 text-sm text-red-900 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-100">
              <p className="font-semibold">{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-3 rounded-full bg-[#006233] px-4 py-2 text-xs font-semibold text-white dark:bg-[#2dd36f] dark:text-slate-950"
              >
                {t("retry", "Retry")}
              </button>
            </div>
          ) : null}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-[22rem] animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : !error && places.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300/90 bg-slate-50/50 px-6 py-16 text-center dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-lg font-semibold text-slate-900 dark:text-white">
                {t("no_places_found", "No places found. Try another search.")}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {t(
                  "no_places_help",
                  "Broaden price or rating, clear experience-type checkboxes, or pick a category chip above."
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryParam("");
                  setLocalQuery("");
                }}
                className="mt-6 rounded-full bg-[#006233] px-6 py-2.5 text-sm font-semibold text-white dark:bg-[#2dd36f] dark:text-slate-950"
              >
                {t("reset_search_category", "Reset search and category")}
              </button>
            </div>
          ) : !error && viewMode === "grid" ? (
            <ResultsGrid
              places={places}
              onSavedChange={bumpSaved}
              highlightedId={hoveredId}
              onCardHover={setHoveredId}
            />
          ) : !error ? (
            <ExploreMap
              places={places}
              hoveredId={hoveredId}
              onHoverPlace={setHoveredId}
            />
          ) : null}

          {canLoadMore ? (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 shadow-sm disabled:opacity-60 dark:border-white/10 dark:bg-slate-900 dark:text-white"
              >
                {loadingMore ? t("loading", "Loading...") : t("load_more", "Load more")}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <FilterMobileSheet
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        {...filterProps}
      />
    </Motion.div>
  );
}
