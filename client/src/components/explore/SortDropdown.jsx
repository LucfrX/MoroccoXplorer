import { useI18n } from "../../i18n/I18nProvider";

const OPTIONS = [
  { value: "top-rated", key: "sort_top_rated", label: "Top rated" },
  { value: "price-asc", key: "sort_lowest_price", label: "Lowest price" },
  { value: "popular", key: "sort_most_popular", label: "Most popular" },
  { value: "nearest", key: "sort_nearest", label: "Nearest (A-Z city)" },
];

export default function SortDropdown({ value, onChange }) {
  const { t } = useI18n();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="whitespace-nowrap text-slate-600 dark:text-slate-400">
        {t("sort_label", "Sort")}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-[10rem] rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-sm dark:border-white/10 dark:bg-slate-900 dark:text-white"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {t(o.key, o.label)}
          </option>
        ))}
      </select>
    </label>
  );
}
