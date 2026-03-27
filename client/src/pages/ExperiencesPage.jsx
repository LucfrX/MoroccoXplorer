import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { Filter, SlidersHorizontal, TrendingUp } from "lucide-react";
import { fetchPlaces, mapSortToApi } from "../api/placesApi";
import ExploreMap from "../components/ExploreMap";
import { FilterMobileSheet, FilterSidebar } from "../components/explore/ExploreFilters";
import MapViewToggle from "../components/explore/MapViewToggle";
import ExperienceCard from "../components/home/ExperienceCard";
import { useExplorePlaces } from "../hooks/useExplorePlaces";
import { trackEvent } from "../utils/analytics";
import { useI18n } from "../i18n/I18nProvider";

const CATEGORY_CHIPS = [
  { value: "all", label: "All" },
  { value: "desert", label: "Desert Tours 🐪", query: "desert" },
  { value: "city", label: "City Tours 🏙️", query: "city tour" },
  { value: "food", label: "Food Experiences 🍲", query: "food" },
  { value: "adventure", label: "Adventure ⛰️", query: "adventure" },
  { value: "workshops", label: "Cultural Workshops 🧵", query: "workshop" },
];

function defaultFilterState() {
  return {
    minPrice: 0,
    maxPrice: 500,
    minRating: 0,
    city: "All cities",
    duration: "Any duration",
    browseSet: new Set(["things to do"]),
  };
}

const SORT_OPTIONS = [
  { value: "top-rated", label: "Top rated" },
  { value: "popular", label: "Most popular" },
  { value: "price-asc", label: "Price low to high" },
  { value: "duration", label: "Duration" },
];

export default function ExperiencesPage() {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const chip = searchParams.get("category") || "all";

  const [heroQuery, setHeroQuery] = useState("");
  const [sortBy, setSortBy] = useState("top-rated");
  const [viewMode, setViewMode] = useState("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const [page, setPage] = useState(1);
  const [featured, setFeatured] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [savedVersion, setSavedVersion] = useState(0);
  const [draft, setDraft] = useState(defaultFilterState);
  const [applied, setApplied] = useState(defaultFilterState);

  const chipQuery =
    CATEGORY_CHIPS.find((c) => c.value === chip)?.query || "";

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
    () => `${chip}|${sortBy}|${appliedKey}`,
    [chip, sortBy, appliedKey]
  );

  useLayoutEffect(() => {
    setPage(1);
  }, [filterEpochKey]);

  const listQueryParams = useMemo(() => {
    const q = {
      page: String(page),
      limit: "12",
      category: "things to do",
      sort: sortBy === "duration" ? "duration_asc" : mapSortToApi(sortBy),
    };
    if (chipQuery) q.query = chipQuery;
    if (applied.browseSet.size > 0) q.browse = [...applied.browseSet].join(",");
    if (applied.city !== "All cities") q.city = applied.city;
    if (applied.minRating > 0) q.minRating = String(applied.minRating);
    if (applied.duration !== "Any duration") q.duration = applied.duration;
    if (applied.minPrice > 0) q.minPrice = String(applied.minPrice);
    if (applied.maxPrice < 500) q.maxPrice = String(applied.maxPrice);
    return q;
  }, [page, sortBy, chipQuery, applied]);

  const { places, loading, loadingMore, error, total } = useExplorePlaces({
    listQueryParams,
    filterEpochKey,
    urlCategory: "things to do",
    page,
  });

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const json = await fetchPlaces(
          { category: "things to do", sort: "rating_desc", limit: "6" },
          { signal: ac.signal }
        );
        setFeatured(json.data || []);
      } catch {
        setFeatured([]);
      } finally {
        if (!ac.signal.aborted) setFeaturedLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  const handleDraftChange = (patch) => {
    setDraft((d) => ({
      ...d,
      ...patch,
      browseSet: patch.browseSet !== undefined ? patch.browseSet : d.browseSet,
    }));
  };

  const handleApplyFilters = () => {
    const nextBrowse =
      draft.browseSet.size > 0 ? new Set(draft.browseSet) : new Set(["things to do"]);
    setApplied({ ...draft, browseSet: nextBrowse });
    setMobileFiltersOpen(false);
  };

  const handleResetFilters = () => {
    const next = defaultFilterState();
    setDraft(next);
    setApplied(next);
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    trackEvent("SEARCH_QUERY", {
      query: q,
      category: "things to do",
      source: "ExperiencesPage",
    });
    navigate(
      `/explore?category=${encodeURIComponent("things to do")}${
        q ? `&query=${encodeURIComponent(q)}` : ""
      }`
    );
  };

  const canLoadMore = !loading && !loadingMore && places.length < total;
  const bumpSaved = () => setSavedVersion((v) => v + 1);

  return (
    <Motion.div
      className="space-y-8 pb-12"
      initial={reduced ? false : { opacity: 0 }}
      animate={reduced ? false : { opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#006233]/40 p-7 text-white shadow-xl dark:border-white/10 sm:p-10">
        <div className="absolute inset-0 opacity-25 [background:linear-gradient(to_top,rgba(0,0,0,0.5),transparent),url('https://picsum.photos/seed/mx-experiences-hero/1800/900')] bg-cover bg-center" />
        <div className="relative max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            {t("exp_hero_title", "Find unforgettable experiences")}
          </h1>
          <p className="mt-3 text-sm text-slate-100/95 sm:text-base">
            {t("exp_hero_subtitle", "Tours, activities, and cultural moments across Morocco")}
          </p>
          <form onSubmit={handleHeroSearch} className="mt-5 flex gap-2">
            <input
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder={t("exp_search_placeholder", "Search experiences, cities, or activities...")}
              className="w-full rounded-full border border-white/20 bg-white/90 px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none ring-[#006233]/40 focus:ring-2"
            />
            <button
              type="submit"
              className="rounded-full bg-[#006233] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 dark:bg-[#2dd36f] dark:text-slate-950"
            >
              {t("search_button", "Search")}
            </button>
          </form>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex snap-x gap-2 overflow-x-auto pb-1">
          {CATEGORY_CHIPS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() =>
                setSearchParams((prev) => {
                  const n = new URLSearchParams(prev);
                  if (c.value === "all") n.delete("category");
                  else n.set("category", c.value);
                  return n;
                })
              }
              className={`snap-start rounded-full px-4 py-2 text-sm font-semibold transition ${
                chip === c.value
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
              }`}
            >
              {t(`exp_chip_${c.value}`, c.label)}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/70 bg-white/70 p-5 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t("exp_featured_title", "Featured experiences")}
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#c1272d]/10 px-3 py-1 text-xs font-semibold text-[#c1272d] dark:bg-[#c1272d]/20">
            <TrendingUp className="h-3.5 w-3.5" />
            {t("exp_trending_now", "Trending now")}
          </span>
        </div>
        {featuredLoading ? (
          <div className="flex gap-4 overflow-x-auto pb-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-[22rem] min-w-[280px] animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : (
          <div className="flex gap-5 overflow-x-auto pb-1">
            {featured.map((item, i) => (
              <div key={`${item.id}-${savedVersion}`} className="relative">
                <ExperienceCard item={item} showMeta onSavedChange={bumpSaved} />
                {i % 3 === 0 ? (
                  <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#006233] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    {t("sort_top_rated", "Top rated")}
                  </span>
                ) : i % 3 === 1 ? (
                  <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#c1272d] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    {t("exp_limited_spots", "Limited spots")}
                  </span>
                ) : (
                  <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#334155] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    {t("exp_best_for_couples", "Best for couples")}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <FilterSidebar
          minPrice={draft.minPrice}
          maxPrice={draft.maxPrice}
          minRating={draft.minRating}
          city={draft.city}
          duration={draft.duration}
          browseSet={draft.browseSet}
          onChange={handleDraftChange}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
        />

        <div className="min-w-0 flex-1 space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm lg:hidden dark:border-white/10 dark:bg-slate-900 dark:text-white"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {t("filters", "Filters")}
              </button>
              <MapViewToggle mode={viewMode} onChange={setViewMode} />
              <label className="flex items-center gap-2 text-sm">
                <span className="text-slate-600 dark:text-slate-400">{t("sort_label", "Sort")}</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="min-w-[11rem] rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-sm dark:border-white/10 dark:bg-slate-900 dark:text-white"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {t(`exp_sort_${o.value}`, o.label)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-white"
            >
              <Filter className="h-4 w-4" />
              {t("clear_filters", "Clear filters")}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/60 bg-white/50 px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950/40">
            <p className="font-semibold text-slate-900 dark:text-white">
              {loading
                ? t("exp_loading", "Loading experiences...")
                : `${total} ${t("exp_found", "experiences found")}`}
            </p>
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200/80 bg-red-50/80 px-4 py-4 text-sm text-red-900 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-100">
              {error}
            </div>
          ) : null}

          {!error && loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-[22rem] animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : null}

          {!error && !loading && places.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300/90 bg-slate-50/50 px-6 py-14 text-center dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-lg font-semibold text-slate-900 dark:text-white">
                {t("exp_none", "No experiences found")}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {t(
                  "exp_none_help",
                  "Clear filters or try another category to discover more activities."
                )}
              </p>
            </div>
          ) : null}

          {!error && !loading && places.length > 0 && viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {places.map((item, i) => (
                <Motion.div
                  key={`${item.id}-${savedVersion}`}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={reduced ? false : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: Math.min(i * 0.03, 0.35) }}
                  onMouseEnter={() => setHoveredId(String(item.id))}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <ExperienceCard
                    item={item}
                    showMeta
                    fluid
                    highlighted={String(hoveredId) === String(item.id)}
                    onSavedChange={bumpSaved}
                  />
                </Motion.div>
              ))}
            </div>
          ) : null}

          {!error && !loading && places.length > 0 && viewMode === "map" ? (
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
                onClick={() => setPage((p) => p + 1)}
                disabled={loadingMore}
                className="rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 shadow-sm disabled:opacity-60 dark:border-white/10 dark:bg-slate-900 dark:text-white"
              >
                {loadingMore ? t("loading", "Loading...") : t("load_more", "Load more")}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <section className="rounded-3xl border border-slate-200/70 bg-gradient-to-r from-[#006233]/10 via-white/70 to-[#c1272d]/10 p-6 backdrop-blur dark:border-white/10 dark:from-[#006233]/20 dark:via-slate-950/55 dark:to-[#c1272d]/20">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t("exp_cta_title", "Plan your perfect Moroccan adventure")}
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/explore"
            className="rounded-full bg-[#006233] px-5 py-2 text-sm font-semibold text-white hover:brightness-110 dark:bg-[#2dd36f] dark:text-slate-950"
          >
            {t("exp_cta_explore_all", "Explore all places")}
          </Link>
          <Link
            to="/planner"
            className="rounded-full border border-slate-300 bg-white/80 px-5 py-2 text-sm font-semibold text-slate-800 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
          >
            {t("cta_build_trip", "Build your trip")}
          </Link>
        </div>
      </section>

      <FilterMobileSheet
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        minPrice={draft.minPrice}
        maxPrice={draft.maxPrice}
        minRating={draft.minRating}
        city={draft.city}
        duration={draft.duration}
        browseSet={draft.browseSet}
        onChange={handleDraftChange}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />
    </Motion.div>
  );
}

