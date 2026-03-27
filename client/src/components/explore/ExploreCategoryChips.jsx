import { SECTION_SLUGS } from "../../constants/exploreConstants";
import { useI18n } from "../../i18n/I18nProvider";

const CHIPS = [
  { label: "Search All", value: "" },
  { label: "Riads", value: "riads" },
  { label: "Things to Do", value: "things to do" },
  { label: "Restaurants", value: "restaurants" },
  { label: "Culture Tours", value: "culture tours" },
];

/**
 * Browse chips: when URL `category` is a home *section* (interest, …), no browse chip matches — Search All stays active.
 * @param {{ urlCategory: string, onSelect: (value: string) => void }} props
 */
export default function ExploreCategoryChips({ urlCategory, onSelect }) {
  const { t } = useI18n();
  const activeBrowse =
    !urlCategory || SECTION_SLUGS.has(urlCategory) ? "" : urlCategory;

  return (
    <div className="flex flex-wrap gap-2">
      {CHIPS.map(({ label, value }) => {
        const active = activeBrowse === value;
        const key =
          value === ""
            ? "chip_search_all"
            : value === "things to do"
              ? "chip_things_to_do"
              : value === "culture tours"
                ? "chip_culture_tours"
                : `chip_${value}`;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onSelect(value)}
            className={`rounded-full px-4 py-2 text-[13px] font-medium transition ${
              active
                ? "bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-900"
                : "bg-slate-100/90 text-slate-700 hover:bg-slate-200/90 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.1]"
            }`}
          >
            {t(key, label)}
          </button>
        );
      })}
    </div>
  );
}

const SECTION_LABELS = {
  interest: "Interest",
  picked: "Picked for you",
  nearby: "Near you",
  itineraries: "Itineraries",
  coast: "Coast",
  landmarks: "Landmarks",
  saved: "Saved",
};

export function SectionFilterHint({ section }) {
  const { t } = useI18n();
  if (!section || !SECTION_LABELS[section]) return null;
  return (
    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
      {t("collection", "Collection")}:{" "}
      <span className="text-slate-800 dark:text-slate-200">
        {t(`section_${section}`, SECTION_LABELS[section])}
      </span>
    </p>
  );
}
