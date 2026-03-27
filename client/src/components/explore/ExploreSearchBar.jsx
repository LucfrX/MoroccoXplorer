import { Search } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";

export default function ExploreSearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Search places, riads, food...",
}) {
  const { t } = useI18n();
  return (
    <form
      onSubmit={onSubmit}
      className="w-full rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-sm ring-1 ring-black/5 backdrop-blur dark:border-white/10 dark:bg-slate-900/70 dark:ring-white/10"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:pr-2">
        <div className="flex min-h-[48px] flex-1 items-center gap-3 px-3 sm:px-4">
          <Search
            className="h-5 w-5 shrink-0 text-[#006233] dark:text-[#34d399]"
            strokeWidth={2}
          />
          <input
            name="q"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t("search_placeholder", placeholder)}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>
        <button
          type="submit"
          className="mx-1 shrink-0 rounded-xl bg-[#006233] px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 dark:bg-[#2dd36f] dark:text-slate-950 sm:mx-0 sm:rounded-full"
        >
          {t("search_button", "Search")}
        </button>
      </div>
    </form>
  );
}
