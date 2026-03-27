import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion, useReducedMotion } from "framer-motion";
import ScrollReveal from "../components/ScrollReveal";
import ExperienceCard from "../components/home/ExperienceCard";
import { fetchPlacesByIds } from "../api/placesApi";
import { savedRecordToExplore } from "../data/explorePlaces";
import { getSavedPlaces } from "../utils/personalization";
import { useI18n } from "../i18n/I18nProvider";

function EmptyState({ t }) {
  return (
    <section className="rounded-3xl border border-dashed border-slate-300/90 bg-slate-50/50 px-6 py-14 text-center dark:border-white/10 dark:bg-white/[0.03]">
      <p className="text-xl font-semibold text-slate-900 dark:text-white">
        {t("favorites_empty_title", "You have not saved any places yet")}
      </p>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        {t("favorites_empty_subtitle", "Start exploring and save your favorite destinations")}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/explore"
          className="rounded-full bg-[#006233] px-5 py-2 text-sm font-semibold text-white hover:brightness-110 dark:bg-[#2dd36f] dark:text-slate-950"
        >
          {t("footer_explore", "Explore")}
        </Link>
        <Link
          to="/experiences"
          className="rounded-full border border-slate-300 bg-white/80 px-5 py-2 text-sm font-semibold text-slate-800 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
        >
          {t("footer_experiences", "Experiences")}
        </Link>
      </div>
    </section>
  );
}

export default function FavoritesPage() {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savedVersion, setSavedVersion] = useState(0);

  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);
    setError("");

    async function run() {
      try {
        const saved = getSavedPlaces();
        if (!saved.length) {
          setPlaces([]);
          return;
        }

        const ids = saved.map((s) => String(s.id));
        const json = await fetchPlacesByIds(ids, { signal: ac.signal });
        const byId = new Map((json.data || []).map((p) => [String(p.id), p]));
        const merged = ids
          .map(
            (id) =>
              byId.get(id) ||
              savedRecordToExplore(saved.find((s) => String(s.id) === id))
          )
          .filter(Boolean);
        setPlaces(merged);
      } catch (err) {
        if (ac.signal.aborted) return;
        setError(err?.message || "Failed to load favorites");
        const fallback = getSavedPlaces().map(savedRecordToExplore);
        setPlaces(fallback);
      } finally {
        if (!ac.signal.aborted) setLoading(false);
      }
    }

    void run();
    return () => ac.abort();
  }, [savedVersion]);

  const countLabel = useMemo(() => {
    const n = places.length;
    return t("favorites_count", "{count} saved places").replace("{count}", String(n));
  }, [places.length, t]);

  return (
    <ScrollReveal>
      <div className="space-y-8 pb-12">
        <section className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t("favorites_title", "Your saved places")}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {t("favorites_subtitle", "All your favorite experiences in one place.")}
          </p>
          <p className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-white/[0.06] dark:text-slate-300">
            {loading ? t("place_loading_favorites", "Loading favorites...") : countLabel}
          </p>
        </section>

        {error ? (
          <section className="rounded-2xl border border-red-200/80 bg-red-50/80 px-4 py-4 text-sm text-red-900 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-100">
            {error}
          </section>
        ) : null}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-[22rem] animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : places.length === 0 ? (
          <EmptyState t={t} />
        ) : (
          <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {places.map((item, i) => (
              <Motion.div
                key={`${item.id}-${savedVersion}`}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={reduced ? false : { opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(i * 0.03, 0.3) }}
              >
                <ExperienceCard
                  item={item}
                  showMeta
                  fluid
                  onSavedChange={() => setSavedVersion((v) => v + 1)}
                />
              </Motion.div>
            ))}
          </section>
        )}

        <section className="rounded-3xl border border-slate-200/70 bg-gradient-to-r from-[#006233]/10 via-white/70 to-[#c1272d]/10 p-6 backdrop-blur dark:border-white/10 dark:from-[#006233]/20 dark:via-slate-950/55 dark:to-[#c1272d]/20">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t("favorites_keep_exploring", "Keep exploring Morocco")}
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/explore"
              className="rounded-full bg-[#006233] px-5 py-2 text-sm font-semibold text-white hover:brightness-110 dark:bg-[#2dd36f] dark:text-slate-950"
            >
              {t("footer_explore", "Explore")}
            </Link>
            <Link
              to="/culture"
              className="rounded-full border border-slate-300 bg-white/80 px-5 py-2 text-sm font-semibold text-slate-800 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
            >
              {t("footer_culture", "Culture")}
            </Link>
          </div>
        </section>
      </div>
    </ScrollReveal>
  );
}

