import { Link } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";

export default function PlanningCtaSection() {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-slate-200/60 bg-gradient-to-br from-slate-900 via-slate-900 to-[#0a1628] px-6 py-14 text-center shadow-xl dark:border-white/10 dark:from-slate-950 dark:via-[#0a1628] dark:to-[#020617] sm:px-12 sm:py-16">
      <div
        className="pointer-events-none absolute -right-16 top-0 h-64 w-64 rounded-full bg-[#c1272d]/20 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-20 bottom-0 h-56 w-56 rounded-full bg-[#006233]/25 blur-3xl"
        aria-hidden
      />
      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-[clamp(1.5rem,4vw,2rem)] font-semibold leading-tight tracking-tight text-white">
          {t("cta_plan_title", "Start planning your Moroccan adventure")}
        </h2>
        <p className="mt-3 text-[17px] leading-relaxed text-slate-300">
          {t(
            "cta_plan_subtitle",
            "Browse hand-picked places or sketch an itinerary - your trip starts with one tap."
          )}
        </p>
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/explore"
            className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3.5 text-[15px] font-semibold text-slate-900 shadow-lg transition hover:bg-slate-100 active:scale-[0.98]"
          >
            {t("cta_explore_destinations", "Explore destinations")}
          </Link>
          <Link
            to="/planner"
            className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-8 py-3.5 text-[15px] font-semibold text-white backdrop-blur-sm transition hover:bg-white/15 active:scale-[0.98]"
          >
            {t("cta_build_trip", "Build your trip")}
          </Link>
        </div>
      </div>
    </section>
  );
}
