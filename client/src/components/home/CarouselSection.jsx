import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import ExperienceCard from "./ExperienceCard";
import { useI18n } from "../../i18n/I18nProvider";

/**
 * @param {{
 *   kicker?: string,
 *   title: string,
 *   subtitle?: string,
 *   items: Array<{ id: string, title: string, subtitle: string, locationLabel: string, rating: number, reviews: number, accent?: string, tags?: string[] }>,
 *   seeAllCategory: string,
 *   onSavedChange?: () => void,
 * }} props
 */
export default function CarouselSection({
  kicker,
  title,
  subtitle,
  items,
  seeAllCategory,
  onSavedChange,
}) {
  const { t, language } = useI18n();
  const scrollerRef = useRef(null);

  const scrollByCards = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  const seeAllTo = `/explore?category=${encodeURIComponent(seeAllCategory)}`;

  return (
    <section className="relative">
      <div className="mb-8 flex flex-col gap-2 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          {kicker ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#006233] dark:text-[#34d399]">
              {kicker}
            </p>
          ) : null}
          <h2 className="mt-1 text-[1.75rem] font-semibold leading-[1.15] tracking-tight text-slate-900 dark:text-white sm:text-[2rem]">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-2 text-[17px] leading-relaxed text-slate-600 dark:text-slate-400">
              {subtitle}
            </p>
          ) : null}
        </div>
        <Link
          to={seeAllTo}
          className="group mt-4 inline-flex shrink-0 items-center gap-1 self-start text-[15px] font-medium text-[#006233] transition-colors hover:text-[#005029] dark:text-[#34d399] dark:hover:text-[#4ade80] sm:mt-0 sm:self-auto"
        >
          {t("see_all", "See all")}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300/80 bg-slate-50/50 px-6 py-12 text-center text-sm text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
          {t("nothing_here_yet", "Nothing here yet. Check back soon.")}
        </div>
      ) : (
        <div className="relative -mx-1 sm:mx-0">
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollByCards(-1)}
            className="group absolute left-0 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/70 bg-gradient-to-br from-white via-white to-slate-100/90 text-[#006233] shadow-[0_4px_16px_rgba(15,23,42,0.08),0_0_0_1px_rgba(0,98,51,0.06)] backdrop-blur-md transition-all duration-200 hover:border-[#006233]/45 hover:from-white hover:to-emerald-50/80 hover:text-[#005029] hover:shadow-[0_8px_24px_rgba(0,98,51,0.22),0_0_0_1px_rgba(193,39,45,0.12)] hover:ring-2 hover:ring-[#006233]/20 active:brightness-95 dark:border-white/12 dark:from-slate-900/95 dark:via-slate-950 dark:to-slate-950 dark:text-[#34d399] dark:shadow-[0_4px_18px_rgba(0,0,0,0.45),0_0_0_1px_rgba(45,211,111,0.08)] dark:hover:border-[#2dd36f]/50 dark:hover:from-slate-900 dark:hover:to-emerald-950/40 dark:hover:text-[#4ade80] dark:hover:shadow-[0_8px_28px_rgba(45,211,111,0.18),0_0_0_1px_rgba(193,39,45,0.1)] dark:hover:ring-[#2dd36f]/25 sm:flex"
          >
            <ChevronLeft
              className={`h-5 w-5 transition-transform duration-200 ${
                language === "ar"
                  ? "group-hover:translate-x-px"
                  : "group-hover:-translate-x-px"
              }`}
              strokeWidth={2.5}
              aria-hidden
            />
          </button>

          <div
            ref={scrollerRef}
            className="flex gap-5 overflow-x-auto scroll-smooth pb-3 pl-1 pr-1 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory sm:pl-12 sm:pr-12 [&::-webkit-scrollbar]:hidden"
          >
            {items.map((item) => (
              <ExperienceCard
                key={item.id}
                item={item}
                onSavedChange={onSavedChange}
              />
            ))}
          </div>

          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            onClick={() => scrollByCards(1)}
            className="group absolute right-0 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/70 bg-gradient-to-br from-white via-white to-slate-100/90 text-[#006233] shadow-[0_4px_16px_rgba(15,23,42,0.08),0_0_0_1px_rgba(0,98,51,0.06)] backdrop-blur-md transition-all duration-200 hover:border-[#006233]/45 hover:from-white hover:to-emerald-50/80 hover:text-[#005029] hover:shadow-[0_8px_24px_rgba(0,98,51,0.22),0_0_0_1px_rgba(193,39,45,0.12)] hover:ring-2 hover:ring-[#006233]/20 active:brightness-95 dark:border-white/12 dark:from-slate-900/95 dark:via-slate-950 dark:to-slate-950 dark:text-[#34d399] dark:shadow-[0_4px_18px_rgba(0,0,0,0.45),0_0_0_1px_rgba(45,211,111,0.08)] dark:hover:border-[#2dd36f]/50 dark:hover:from-slate-900 dark:hover:to-emerald-950/40 dark:hover:text-[#4ade80] dark:hover:shadow-[0_8px_28px_rgba(45,211,111,0.18),0_0_0_1px_rgba(193,39,45,0.1)] dark:hover:ring-[#2dd36f]/25 sm:flex"
          >
            <ChevronRight
              className={`h-5 w-5 transition-transform duration-200 ${
                language === "ar"
                  ? "group-hover:-translate-x-px"
                  : "group-hover:translate-x-px"
              }`}
              strokeWidth={2.5}
              aria-hidden
            />
          </button>
        </div>
      )}
    </section>
  );
}
