import { LayoutGrid, Map } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";

export default function MapViewToggle({ mode, onChange }) {
  const { t } = useI18n();
  return (
    <div
      className="inline-flex rounded-full border border-slate-200/80 bg-white/80 p-1 shadow-sm dark:border-white/10 dark:bg-slate-900/60"
      role="group"
      aria-label={t("sort_label", "Results view")}
    >
      <button
        type="button"
        aria-pressed={mode === "grid"}
        onClick={() => onChange("grid")}
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
          mode === "grid"
            ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
        }`}
      >
        <LayoutGrid className="h-4 w-4" />
        {t("view_grid", "Grid")}
      </button>
      <button
        type="button"
        aria-pressed={mode === "map"}
        onClick={() => onChange("map")}
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
          mode === "map"
            ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
        }`}
      >
        <Map className="h-4 w-4" />
        {t("view_map", "Map")}
      </button>
    </div>
  );
}
