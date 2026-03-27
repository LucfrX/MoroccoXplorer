import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { Compass, Lightbulb, Sparkles } from "lucide-react";
import ScrollReveal from "../components/ScrollReveal";
import ExperienceCard from "../components/home/ExperienceCard";
import { fetchPlaces } from "../api/placesApi";
import { useI18n } from "../i18n/I18nProvider";
import {
  CULTURE_ARTICLES,
  CULTURE_CATEGORIES,
  CULTURE_FACTS,
  CULTURE_QUOTE,
  CULTURE_REGIONS,
  CULTURE_TIPS,
} from "../data/cultureContent";

const CATEGORY_TARGETS = {
  traditions: "section-traditions",
  cuisine: "section-traditions",
  cities: "section-cities",
  "music-arts": "section-music-arts",
  crafts: "section-crafts",
  "desert-life": "section-desert-life",
};

function SectionFrame({ id, title, subtitle, children }) {
  return (
    <section
      id={id}
      className="rounded-3xl border border-slate-200/70 bg-white/70 p-5 backdrop-blur dark:border-white/10 dark:bg-slate-950/55 sm:p-6"
    >
      <div className="mb-4">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export default function CulturePage() {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const [culturePlaces, setCulturePlaces] = useState([]);
  const [loadingPlaces, setLoadingPlaces] = useState(true);

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const resp = await fetchPlaces(
          { category: "culture tours", limit: "6" },
          { signal: ac.signal }
        );
        setCulturePlaces(resp.data || []);
      } catch {
        setCulturePlaces([]);
      } finally {
        if (!ac.signal.aborted) setLoadingPlaces(false);
      }
    })();
    return () => ac.abort();
  }, []);

  const stagger = useMemo(
    () =>
      reduced
        ? {}
        : {
            initial: { opacity: 0, y: 12 },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, amount: 0.2 },
            transition: { duration: 0.35 },
          },
    [reduced]
  );

  return (
    <ScrollReveal>
      <div className="space-y-8 pb-10">
        <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-gradient-to-br from-[#c1272d]/20 via-[#0f172a]/85 to-[#006233]/25 p-7 text-white shadow-xl dark:border-white/10 sm:p-10">
          <div className="absolute inset-0 opacity-25 [background:radial-gradient(circle_at_top_right,rgba(255,255,255,0.4),transparent_45%),url('https://picsum.photos/seed/mx-culture-hero/1800/900')] bg-cover bg-center mix-blend-screen" />
          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
              {t("culture_hero_kicker", "Cultural guide")}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t("culture_hero_title", "Discover Moroccan Culture")}
            </h1>
            <p className="mt-3 text-sm text-slate-100/95 sm:text-base">
              {t("culture_hero_subtitle", "Traditions, flavors, and stories across Morocco")}
            </p>
          </div>
        </section>

        <SectionFrame
          id="culture-categories"
          title={t("culture_categories_title", "Culture Categories")}
          subtitle={t(
            "culture_categories_subtitle",
            "Jump into themes that shape Morocco's identity"
          )}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {CULTURE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  document
                    .getElementById(CATEGORY_TARGETS[cat.id] || "culture-categories")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lg dark:border-white/10 dark:bg-white/[0.04]"
              >
                <p className="text-xl">{cat.icon}</p>
                <h3 className="mt-2 font-semibold text-slate-900 dark:text-white">
                  {t(`culture_category_${cat.id}_title`, cat.title)}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {t(`culture_category_${cat.id}_desc`, cat.description)}
                </p>
              </button>
            ))}
          </div>
        </SectionFrame>

        <SectionFrame
          id="section-traditions"
          title={t("culture_articles_title", "Featured Articles")}
          subtitle={t(
            "culture_articles_subtitle",
            "Editorial highlights to understand Morocco beyond quick travel tips"
          )}
        >
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {CULTURE_ARTICLES.map((article) => (
              <Motion.article
                key={article.id}
                {...stagger}
                className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/80 dark:border-white/10 dark:bg-slate-900/55"
              >
                <img
                  src={article.image}
                  alt={article.title}
                  className="h-40 w-full object-cover"
                  loading="lazy"
                />
                <div className="p-4">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {t(`culture_article_${article.id}_title`, article.title)}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    {t(`culture_article_${article.id}_excerpt`, article.excerpt)}
                  </p>
                  <button
                    type="button"
                    className="mt-3 text-sm font-semibold text-[#006233] hover:underline dark:text-[#34d399]"
                  >
                    {t("culture_read_more", "Read more")}
                  </button>
                </div>
              </Motion.article>
            ))}
          </div>
        </SectionFrame>

        <SectionFrame
          id="section-cities"
          title={t("culture_experiences_title", "Cultural Experiences")}
          subtitle={t(
            "culture_experiences_subtitle",
            "Curated tours and activities from the Explore places system"
          )}
        >
          {loadingPlaces ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[22rem] animate-pulse rounded-[1.25rem] bg-slate-200/80 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : culturePlaces.length > 0 ? (
            <div className="flex snap-x gap-5 overflow-x-auto pb-1">
              {culturePlaces.map((item) => (
                <ExperienceCard
                  key={item.id}
                  item={item}
                  highlighted={false}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t(
                "culture_no_experiences",
                "No cultural experiences are available right now"
              )}
            </p>
          )}
          <div className="mt-4">
            <Link
              to="/explore?category=culture%20tours"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#006233] hover:underline dark:text-[#34d399]"
            >
              <Compass className="h-4 w-4" />
              {t("culture_explore_all_tours", "Explore all culture tours")}
            </Link>
          </div>
        </SectionFrame>

        <SectionFrame
          id="section-music-arts"
          title={t("culture_regions_title", "Regions and Cultural Identity")}
          subtitle={t(
            "culture_regions_subtitle",
            "Every region has its own rhythm, cuisine, and storytelling style"
          )}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {CULTURE_REGIONS.map((region) => (
              <article
                key={region.id}
                className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/80 dark:border-white/10 dark:bg-slate-900/55"
              >
                <img
                  src={region.image}
                  alt={region.city}
                  className="h-36 w-full object-cover"
                  loading="lazy"
                />
                <div className="p-4">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {t(`city_${region.id}`, region.city)}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {t(`culture_region_${region.id}_identity`, region.identity)}
                  </p>
                  <Link
                    to={`/explore?city=${encodeURIComponent(region.city)}`}
                    className="mt-3 inline-block text-sm font-semibold text-[#006233] hover:underline dark:text-[#34d399]"
                  >
                    {t("culture_explore_city", "Explore {city}").replace("{city}", t(`city_${region.id}`, region.city))}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </SectionFrame>

        <SectionFrame
          id="section-crafts"
          title={t("culture_tips_title", "Culture Tips")}
          subtitle={t(
            "culture_tips_subtitle",
            "Practical etiquette and behaviors that help you connect respectfully"
          )}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CULTURE_TIPS.map((tip, idx) => (
              <div
                key={tip}
                className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-white/80 p-3 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <Lightbulb className="mt-0.5 h-4 w-4 text-amber-500" />
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {t(`culture_tip_${idx + 1}`, tip)}
                </p>
              </div>
            ))}
          </div>
        </SectionFrame>

        <section
          id="section-desert-life"
          className="grid grid-cols-1 gap-4 lg:grid-cols-3"
        >
          <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-5 backdrop-blur dark:border-white/10 dark:bg-slate-950/55 lg:col-span-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t("culture_did_you_know", "Did you know?")}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {CULTURE_FACTS.map((fact, idx) => (
                <li key={fact} className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-4 w-4 text-[#006233] dark:text-[#34d399]" />
                  <span>{t(`culture_fact_${idx + 1}`, fact)}</span>
                </li>
              ))}
            </ul>
          </div>
          <blockquote className="rounded-3xl border border-slate-200/70 bg-white/70 p-5 text-sm italic text-slate-700 backdrop-blur dark:border-white/10 dark:bg-slate-950/55 dark:text-slate-300">
            {t("culture_quote", CULTURE_QUOTE)}
          </blockquote>
        </section>

        <section className="rounded-3xl border border-slate-200/70 bg-gradient-to-r from-[#006233]/10 via-white/70 to-[#c1272d]/10 p-6 backdrop-blur dark:border-white/10 dark:from-[#006233]/20 dark:via-slate-950/55 dark:to-[#c1272d]/20">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t("culture_cta_title", "Experience Morocco Beyond Tourism")}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {t(
              "culture_cta_subtitle",
              "Turn cultural insights into real journeys with curated local plans"
            )}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/explore?category=culture%20tours"
              className="rounded-full bg-[#006233] px-5 py-2 text-sm font-semibold text-white hover:brightness-110 dark:bg-[#2dd36f] dark:text-slate-950"
            >
              {t("culture_cta_explore", "Explore experiences")}
            </Link>
            <Link
              to="/planner"
              className="rounded-full border border-slate-300 bg-white/80 px-5 py-2 text-sm font-semibold text-slate-800 hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
            >
              {t("culture_cta_plan", "Plan your trip")}
            </Link>
          </div>
        </section>
      </div>
    </ScrollReveal>
  );
}
