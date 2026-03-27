import CategoryPills from "./CategoryPills";
import SearchBar from "./SearchBar";
import { useI18n } from "../../i18n/I18nProvider";

export default function HeroSection({
  inputRef,
  query,
  categoryPreset,
  onPickCategory,
  onSearchInputChange,
  onSearchSubmit,
}) {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-slate-200/60 bg-white/70 px-5 py-12 shadow-[0_4px_24px_rgba(15,23,42,0.06)] backdrop-blur-2xl sm:px-10 sm:py-16 md:px-14 md:py-20 dark:border-white/[0.08] dark:bg-slate-950/50 dark:shadow-[0_4px_40px_rgba(0,0,0,0.35)]">
      <div
        className="pointer-events-none absolute -right-20 -top-32 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle_at_center,_rgba(193,39,45,0.14)_0%,_transparent_65%)] blur-3xl dark:bg-[radial-gradient(circle_at_center,_rgba(193,39,45,0.22)_0%,_transparent_60%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-40 -left-24 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle_at_center,_rgba(0,98,51,0.12)_0%,_transparent_65%)] blur-3xl dark:bg-[radial-gradient(circle_at_center,_rgba(45,211,111,0.12)_0%,_transparent_60%)]"
        aria-hidden
      />

      <div className="relative mx-auto max-w-3xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#006233] dark:text-[#34d399]">
          MoroccoXplorer
        </p>
        <h1 className="mt-4 text-[clamp(2.5rem,6vw,3.5rem)] font-semibold leading-[1.05] tracking-tight text-slate-900 dark:text-white">
          {t("hero_title", "Where to next?")}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-slate-600 dark:text-slate-400 md:text-[19px]">
          {t(
            "hero_subtitle",
            "Curated experiences, hidden corners, and culture - distilled into a calm, simple search."
          )}
        </p>
      </div>

      <div className="relative mx-auto mt-10 max-w-2xl">
        <CategoryPills
          categoryPreset={categoryPreset}
          onPickCategory={onPickCategory}
        />
        <div className="mt-8">
          <SearchBar
            inputRef={inputRef}
            value={query}
            onChange={onSearchInputChange}
            onSubmit={onSearchSubmit}
            placeholder={t(
              "search_placeholder",
              "Places, riads, food, tours..."
            )}
            submitLabel={t("search_button", "Search")}
          />
        </div>
      </div>
    </section>
  );
}
