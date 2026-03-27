import { Link } from "react-router-dom";
import { motion as Motion, useReducedMotion } from "framer-motion";
import {
  Compass,
  Heart,
  Lightbulb,
  MapPinned,
  MessageCircle,
  Search,
  Sparkles,
} from "lucide-react";
import ScrollReveal from "../components/ScrollReveal";
import { useI18n } from "../i18n/I18nProvider";

const TEAM_MEMBERS = [
  {
    name: "Mohammed Talbani",
    role: "Full-stack developer",
    skills: "React, Node.js, systems design, AI integration",
    whatsapp: "https://wa.me/qr/D7AZKPUQQLS5D1",
    instagram: "https://www.instagram.com/lv.a_911?igsh=azVrY3g3cDkyZjVk",
  },
  {
    name: "Salim Jaddar",
    role: "Frontend engineer",
    skills: "React, UI implementation, responsive design",
    whatsapp: "https://wa.me/",
    instagram: "https://www.instagram.com/sjr_271?igsh=bmlzdWRyOGppZ2Ns",
  },
  {
    name: "Mouad Koudali",
    role: "Backend engineer",
    skills: "Express APIs, validation, scalability and performance",
    whatsapp: "https://wa.me/",
    instagram: "https://www.instagram.com/mouad.__.kdl?igsh=MWlvN3huOWthdHoxaQ==",
  },
  {
    name: "Fatima Zahra Belouali",
    role: "UI/UX and content",
    skills: "Product storytelling, cultural content, design systems",
    whatsapp: "https://wa.me/",
    instagram: "https://www.instagram.com/fatima_zahra_belouali?igsh=cmJvZHk5cnFkYnpl",
  },
];

function SectionFrame({ title, subtitle, children }) {
  return (
    <section className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
      ) : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

export default function AboutPage() {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const features = [
    {
      title: t("about_feature_search_title", "Smart search and discovery"),
      description: t(
        "about_feature_search_desc",
        "Find places by interests, city, and travel style in seconds"
      ),
      icon: Search,
    },
    {
      title: t("about_feature_map_title", "Interactive map exploration"),
      description: t(
        "about_feature_map_desc",
        "Browse Morocco visually with live map markers and quick details"
      ),
      icon: MapPinned,
    },
    {
      title: t("about_feature_save_title", "Save and personalize trips"),
      description: t(
        "about_feature_save_desc",
        "Keep favorites, revisit places, and build your personal journey"
      ),
      icon: Heart,
    },
    {
      title: t("about_feature_plan_title", "Experience planning"),
      description: t(
        "about_feature_plan_desc",
        "Discover tours, activities, and practical options for every pace"
      ),
      icon: Compass,
    },
    {
      title: t("about_feature_culture_title", "Cultural insights"),
      description: t(
        "about_feature_culture_desc",
        "Learn stories, traditions, and context behind each destination"
      ),
      icon: Lightbulb,
    },
  ];

  const missionCards = [
    {
      title: t("about_mission_culture_title", "Culture"),
      text: t("about_mission_culture_desc", "Understand traditions, stories, and identity"),
    },
    {
      title: t("about_mission_exploration_title", "Exploration"),
      text: t("about_mission_exploration_desc", "Discover routes, places, and hidden corners"),
    },
    {
      title: t("about_mission_connection_title", "Connection"),
      text: t("about_mission_connection_desc", "Travel with context and local relevance"),
    },
  ];
  const motionIn = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.3 },
      };

  return (
    <ScrollReveal>
      <div className="space-y-8 pb-12">
        <section className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#006233]/35 p-8 text-white shadow-xl dark:border-white/10 sm:p-10">
          <div className="absolute inset-0 opacity-25 [background:linear-gradient(to_top,rgba(0,0,0,0.4),transparent),url('https://picsum.photos/seed/mx-about-hero/1800/900')] bg-cover bg-center" />
          <div className="relative max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
              {t("about_hero_kicker", "Our story")}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t("about_hero_title", "About MoroccoXplorer")}
            </h1>
            <p className="mt-3 text-sm text-slate-100/95 sm:text-base">
              {t("about_hero_subtitle", "Helping you discover Morocco beyond destinations")}
            </p>
          </div>
        </section>

        <SectionFrame
          title={t("about_mission_title", "Our mission")}
          subtitle={t(
            "about_mission_subtitle",
            "We help travelers explore Morocco through authentic experiences, culture, and local insights"
          )}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {missionCards.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </SectionFrame>

        <SectionFrame
          title={t("about_features_title", "Core features")}
          subtitle={t(
            "about_features_subtitle",
            "Everything is designed to make planning and discovery simple"
          )}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Motion.article
                  key={feature.title}
                  {...motionIn}
                  className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <Icon className="h-5 w-5 text-[#006233] dark:text-[#34d399]" />
                  <h3 className="mt-2 font-semibold text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {feature.description}
                  </p>
                </Motion.article>
              );
            })}
          </div>
        </SectionFrame>

        <SectionFrame
          title={t("about_why_title", "Why MoroccoXplorer")}
          subtitle={t(
            "about_why_subtitle",
            "Not just a travel app - a richer way to understand where you go"
          )}
        >
          <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
              {t(
                "about_why_body",
                "MoroccoXplorer goes beyond typical travel platforms by combining exploration, culture, and personalization in one experience. Instead of only showing destinations, it helps you understand the culture behind every destination."
              )}
            </p>
          </div>
        </SectionFrame>

        <SectionFrame
          title={t("about_team_title", "The team")}
          subtitle={t("about_team_subtitle", "The people shaping the platform")}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {TEAM_MEMBERS.map((member) => (
              <Motion.article
                key={member.name}
                {...motionIn}
                className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <p className="font-semibold text-slate-900 dark:text-white">
                  {member.name}
                </p>
                <p className="mt-1 text-sm text-[#006233] dark:text-[#34d399]">
                  {t(
                    `about_team_role_${member.name.toLowerCase().replaceAll(" ", "_")}`,
                    member.role
                  )}
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {t(
                    `about_team_skills_${member.name.toLowerCase().replaceAll(" ", "_")}`,
                    member.skills
                  )}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <a
                    href={member.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`WhatsApp ${member.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#006233] transition hover:scale-105 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.06] dark:text-[#34d399]"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                  <a
                    href={member.instagram}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Instagram ${member.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#c1272d] transition hover:scale-105 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.06] dark:text-rose-400"
                  >
                    <InstagramIcon />
                  </a>
                </div>
              </Motion.article>
            ))}
          </div>
        </SectionFrame>

        <section className="rounded-3xl border border-slate-200/70 bg-gradient-to-r from-[#006233]/10 via-white/70 to-[#c1272d]/10 p-6 backdrop-blur dark:border-white/10 dark:from-[#006233]/20 dark:via-slate-950/55 dark:to-[#c1272d]/20">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t("about_cta_title", "Start your journey")}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {t(
              "about_cta_subtitle",
              "Discover places, experiences, and stories that make Morocco unforgettable"
            )}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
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
          <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <Sparkles className="h-4 w-4" />
            {t("about_cta_badge", "Built with care for meaningful travel")}
          </div>
        </section>
      </div>
    </ScrollReveal>
  );
}

