import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { CITY_OPTIONS, DURATION_OPTIONS } from "../../constants/exploreConstants";
import { useI18n } from "../../i18n/I18nProvider";

const BROWSE_OPTIONS = [
  { label: "Riads", value: "riads" },
  { label: "Things to Do", value: "things to do" },
  { label: "Restaurants", value: "restaurants" },
  { label: "Culture Tours", value: "culture tours" },
];

/**
 * @param {{
 *   minPrice: number,
 *   maxPrice: number,
 *   minRating: number,
 *   city: string,
 *   duration: string,
 *   browseSet: Set<string>,
 *   onChange: (patch: Record<string, unknown>) => void,
 *   onApply: () => void,
 *   onReset: () => void,
 * }} props
 */
export function FilterPanelFields({
  minPrice,
  maxPrice,
  minRating,
  city,
  duration,
  browseSet,
  onChange,
  onApply,
  onReset,
}) {
  const { t } = useI18n();
  const toggleBrowse = (v) => {
    const next = new Set(browseSet);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    onChange({ browseSet: next });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t("filter_price_night", "Price (MAD / night)")}
        </p>
        <div className="mt-2 flex gap-3">
          <label className="flex-1 text-sm">
            <span className="text-slate-500 dark:text-slate-500">{t("filter_min", "Min")}</span>
            <input
              type="number"
              min={0}
              max={500}
              value={minPrice}
              onChange={(e) =>
                onChange({ minPrice: Number(e.target.value) || 0 })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-white/10 dark:bg-slate-900 dark:text-white"
            />
          </label>
          <label className="flex-1 text-sm">
            <span className="text-slate-500 dark:text-slate-500">{t("filter_max", "Max")}</span>
            <input
              type="number"
              min={0}
              max={500}
              value={maxPrice}
              onChange={(e) =>
                onChange({ maxPrice: Number(e.target.value) || 500 })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-white/10 dark:bg-slate-900 dark:text-white"
            />
          </label>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t("filter_min_rating", "Minimum rating")}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[0, 3, 4, 4.5].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onChange({ minRating: r })}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                minRating === r
                  ? "bg-[#006233] text-white dark:bg-[#2dd36f] dark:text-slate-950"
                  : "bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-300"
              }`}
            >
              {r === 0 ? t("filter_any", "Any") : `${r}★+`}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t("place_city", "City")}
        </label>
        <select
          value={city}
          onChange={(e) => onChange({ city: e.target.value })}
          className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-white/10 dark:bg-slate-900 dark:text-white"
        >
          {CITY_OPTIONS.map((c) => (
            <option key={c} value={c === "All cities" ? "All cities" : c}>
              {c === "All cities"
                ? t("all_cities", "All cities")
                : c === "Marrakech"
                  ? t("city_marrakech", "Marrakech")
                  : c === "Fes"
                    ? t("city_fes", "Fes")
                    : c === "Chefchaouen"
                      ? t("city_chefchaouen", "Chefchaouen")
                      : c === "Casablanca"
                        ? t("city_casablanca", "Casablanca")
                        : c === "Essaouira"
                          ? t("city_essaouira", "Essaouira")
                          : c === "High Atlas"
                            ? t("city_high_atlas", "High Atlas")
                            : c === "Sahara"
                              ? t("city_sahara", "Sahara")
                              : c === "Atlantic coast"
                                ? t("city_atlantic_coast", "Atlantic coast")
                                : c === "Morocco"
                                  ? t("city_morocco", "Morocco")
                                  : c === "North Morocco"
                                    ? t("city_north_morocco", "North Morocco")
                                    : c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t("place_duration", "Duration")}
        </label>
        <select
          value={duration}
          onChange={(e) => onChange({ duration: e.target.value })}
          className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-white/10 dark:bg-slate-900 dark:text-white"
        >
          {DURATION_OPTIONS.map((d) => (
            <option key={d} value={d}>
              {d === "Any duration"
                ? t("any_duration", "Any duration")
                : d === "Half day"
                  ? t("duration_half_day", "Half day")
                  : d === "Full day"
                    ? t("duration_full_day", "Full day")
                    : d === "2 days"
                      ? t("duration_2_days", "2 days")
                      : d === "3+ days"
                        ? t("duration_3_plus_days", "3+ days")
                        : d}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t("filter_experience_type", "Experience type")}
        </p>
        <ul className="mt-2 space-y-2">
          {BROWSE_OPTIONS.map(({ label, value }) => (
            <li key={value}>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={browseSet.has(value)}
                  onChange={() => toggleBrowse(value)}
                  className="rounded border-slate-300 text-[#006233] focus:ring-[#006233]"
                />
                {value === "things to do"
                  ? t("chip_things_to_do", label)
                  : value === "culture tours"
                    ? t("chip_culture_tours", label)
                    : t(`chip_${value}`, label)}
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onApply}
          className="flex-1 rounded-full bg-[#006233] py-2.5 text-sm font-semibold text-white transition hover:brightness-110 dark:bg-[#2dd36f] dark:text-slate-950"
        >
          {t("apply_filters", "Apply filters")}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex-1 rounded-full border border-slate-200 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
        >
          {t("reset", "Reset")}
        </button>
      </div>
    </div>
  );
}

export function FilterSidebar(props) {
  const { t } = useI18n();
  return (
    <aside className="hidden w-full max-w-[280px] shrink-0 lg:block">
      <div className="sticky top-24 rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-950/60">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          {t("filters", "Filters")}
        </h2>
        <div className="mt-4">
          <FilterPanelFields {...props} />
        </div>
      </div>
    </aside>
  );
}

/**
 * @param {{ open: boolean, onClose: () => void } & React.ComponentProps<typeof FilterPanelFields>} props
 */
export function FilterMobileSheet({ open, onClose, ...fieldProps }) {
  const { t } = useI18n();
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    panelRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <>
      <button
        type="button"
        aria-label={t("filters", "Close filters")}
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        onClick={onClose}
      />
      <div
        className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-3xl border border-slate-200/80 bg-white p-5 pb-8 shadow-2xl dark:border-white/10 dark:bg-slate-950 lg:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Filters dialog"
        ref={panelRef}
        tabIndex={-1}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {t("filters", "Filters")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <FilterPanelFields {...fieldProps} />
      </div>
    </>
  );
}
