import { useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { isPlaceSaved, toggleSavedPlace } from "../../utils/personalization";
import { trackEvent } from "../../utils/analytics";

const ACCENT_STYLES = {
  maroon: "from-[#c1272d]/25 via-transparent to-[#006233]/20",
  emerald: "from-[#006233]/25 via-transparent to-[#2dd36f]/20",
  blue: "from-[#2563eb]/20 via-transparent to-[#06b6d4]/20",
  amber: "from-[#f59e0b]/20 via-transparent to-[#f97316]/20",
  rose: "from-[#fb7185]/20 via-transparent to-[#f43f5e]/20",
  violet: "from-[#8b5cf6]/20 via-transparent to-[#ec4899]/20",
};

function accentBg(accent) {
  return ACCENT_STYLES[accent] || ACCENT_STYLES.maroon;
}

/**
 * @param {{ item: { id: string, title: string, subtitle: string, locationLabel: string, rating: number, reviews: number, accent?: string, tags?: string[], price?: number, duration?: string }, onSavedChange?: () => void, highlighted?: boolean, showMeta?: boolean, fluid?: boolean }} props
 */
export default function ExperienceCard({
  item,
  onSavedChange,
  highlighted,
  showMeta = false,
  fluid = false,
}) {
  const reduced = useReducedMotion();
  const bg = accentBg(item.accent);
  const saved = isPlaceSaved(item.id);

  const tags = useMemo(() => item.tags || [], [item.tags]);

  const handleSave = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      const savedNow = toggleSavedPlace(item);
      trackEvent(savedNow ? "SAVE_PLACE" : "UNSAVE_PLACE", {
        id: item.id,
        source: "ExperienceCard",
      });
      onSavedChange?.();
    },
    [item, onSavedChange]
  );

  const CardInner = (
    <article className="relative overflow-hidden rounded-[1.25rem] border border-slate-200/60 bg-white/80 shadow-[0_2px_8px_rgba(15,23,42,0.04)] backdrop-blur-xl transition-shadow duration-500 dark:border-white/[0.08] dark:bg-slate-950/70 dark:shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
      <div
        className={`relative h-44 w-full overflow-hidden bg-gradient-to-br ${bg} dark:opacity-[0.92]`}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-black/30" />
        {tags.length > 0 ? (
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <span
                key={t}
                className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-800 shadow-sm backdrop-blur-sm dark:bg-slate-900/90 dark:text-white"
              >
                {t}
              </span>
            ))}
          </div>
        ) : null}
        <div className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium tracking-wide text-slate-800 shadow-sm backdrop-blur-sm dark:bg-slate-900/90 dark:text-white">
          <span className="tabular-nums">★ {item.rating.toFixed(1)}</span>
          <span className="text-slate-500 dark:text-slate-400">
            {" "}
            · {item.reviews.toLocaleString()} reviews
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="text-[17px] font-semibold leading-snug tracking-tight text-slate-900 dark:text-white">
          {item.title}
        </div>
        <div className="mt-1.5 text-[15px] font-normal leading-relaxed text-slate-600 dark:text-slate-400">
          {item.subtitle}
        </div>
        <div className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">
          {item.locationLabel}
        </div>
        {showMeta ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
            {Number.isFinite(item.price) ? (
              <span className="rounded-full bg-[#006233]/10 px-2.5 py-1 text-[#006233] dark:bg-[#34d399]/20 dark:text-[#34d399]">
                MAD {item.price}
              </span>
            ) : null}
            {item.duration ? (
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                {item.duration}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );

  const motionProps = reduced
    ? {}
    : {
        whileHover: { y: -6, scale: 1.02 },
        whileTap: { scale: 0.99 },
        transition: { type: "spring", stiffness: 420, damping: 28 },
      };

  return (
    <div className="group relative snap-start">
      <Motion.div
        className={`relative ${
          fluid ? "w-full min-w-0 max-w-none" : "min-w-[280px] max-w-[280px]"
        } rounded-[1.25rem] transition-shadow ${
          highlighted
            ? "ring-2 ring-[#006233]/50 ring-offset-2 ring-offset-white dark:ring-[#34d399]/50 dark:ring-offset-slate-950"
            : ""
        }`}
        {...motionProps}
      >
        <Link
          to={`/places/${item.id}`}
          className="block rounded-[1.25rem] shadow-none outline-none ring-0 transition-shadow duration-500 hover:shadow-[0_20px_40px_-12px_rgba(15,23,42,0.14)] focus-visible:ring-2 focus-visible:ring-[#006233]/40 dark:hover:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.55)]"
        >
          {CardInner}
        </Link>
        <button
          type="button"
          aria-label={saved ? "Remove from saved" : "Save place"}
          aria-pressed={saved}
          onClick={handleSave}
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/90 text-[#c1272d] shadow-md backdrop-blur-sm transition hover:scale-105 hover:bg-white dark:border-white/10 dark:bg-slate-900/90 dark:text-rose-400"
        >
          <Heart
            className="h-5 w-5"
            fill={saved ? "currentColor" : "none"}
            strokeWidth={2}
          />
        </button>
      </Motion.div>
    </div>
  );
}
