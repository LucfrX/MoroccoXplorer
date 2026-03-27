import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import CarouselSection from "./CarouselSection";
import {
  getRecentPlaceIds,
  getRecentSearches,
  getSavedPlaces,
} from "../../utils/personalization";
import { useI18n } from "../../i18n/I18nProvider";

/**
 * @param {{ placeIndex: Record<string, { id: string, title: string, subtitle: string, locationLabel: string, rating: number, reviews: number, accent?: string, tags?: string[] }>, onSavedChange: () => void, refreshKey: number }} props
 */
export default function RecentlyViewedSection({
  placeIndex,
  onSavedChange,
  refreshKey,
}) {
  const { t } = useI18n();
  const navigate = useNavigate();

  const { combinedItems, recentSearches } = useMemo(() => {
    void refreshKey;
    const saved = getSavedPlaces();
    const recentIds = getRecentPlaceIds();
    const seen = new Set();
    /** @type {Array<{ id: string, title: string, subtitle: string, locationLabel: string, rating: number, reviews: number, accent?: string, tags?: string[] }>} */
    const combined = [];

    for (const p of saved) {
      if (p?.id && !seen.has(p.id)) {
        seen.add(p.id);
        combined.push({
          id: p.id,
          title: p.title,
          subtitle: p.subtitle,
          locationLabel: p.locationLabel,
          rating: p.rating,
          reviews: p.reviews,
          accent: p.accent || "maroon",
          tags: p.tags,
        });
      }
    }
    for (const id of recentIds) {
      if (seen.has(id)) continue;
      const meta = placeIndex[id];
      if (meta) {
        seen.add(id);
        combined.push(meta);
      }
    }

    return {
      combinedItems: combined.slice(0, 12),
      recentSearches: getRecentSearches(),
    };
  }, [placeIndex, refreshKey]);

  const empty = combinedItems.length === 0;

  return (
    <section className="space-y-6">
      {recentSearches.length > 0 ? (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-500">
            {t("home_recent_searches", "Recent searches")}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {recentSearches.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() =>
                  navigate(`/explore?query=${encodeURIComponent(q)}`)
                }
                className="rounded-full border border-slate-200/80 bg-white/80 px-4 py-2 text-[13px] font-medium text-slate-700 shadow-sm transition hover:border-[#006233]/30 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {empty ? (
        <div className="rounded-[1.5rem] border border-dashed border-slate-300/80 bg-slate-50/40 px-6 py-14 text-center dark:border-white/10 dark:bg-white/[0.03]">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">
            {t("recent_saved_title", "Saved and recently viewed")}
          </p>
          <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
            {t(
              "recent_saved_subtitle",
              "Save places with the heart icon or open a destination - your picks will show up here for quick access."
            )}
          </p>
        </div>
      ) : (
        <CarouselSection
          kicker={t("recent_saved_kicker", "For you")}
          title={t("recent_saved_title", "Saved and recently viewed")}
          subtitle={t(
            "recent_saved_subtitle_filled",
            "Places you saved and opened lately."
          )}
          items={combinedItems}
          seeAllCategory="saved"
          onSavedChange={onSavedChange}
        />
      )}
    </section>
  );
}
