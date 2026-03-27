import { CATEGORY_PILLS } from "../../data/categories";
import { useI18n } from "../../i18n/I18nProvider";

export default function CategoryPills({ categoryPreset, onPickCategory }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
      {CATEGORY_PILLS.map((cat) => {
        const { label, value } = cat;
        const key =
          value === ""
            ? "chip_search_all"
            : value === "things to do"
              ? "chip_things_to_do"
              : value === "culture tours"
                ? "chip_culture_tours"
                : `chip_${value}`;
        const Icon = cat.icon;
        const active =
          categoryPreset !== "__typed__" && categoryPreset === value;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onPickCategory(value)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-medium transition-all duration-300 ${
              active
                ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 dark:bg-white dark:text-slate-900 dark:shadow-white/10"
                : "bg-slate-100/90 text-slate-700 hover:bg-slate-200/90 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.1]"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${
                active
                  ? "text-white dark:text-slate-900"
                  : "text-[#006233] dark:text-[#34d399]"
              }`}
            />
            {t(key, label)}
          </button>
        );
      })}
    </div>
  );
}
