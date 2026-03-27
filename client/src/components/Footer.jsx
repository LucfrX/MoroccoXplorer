import {
  Camera,
  Globe,
  Landmark,
  Mail,
  MapPin,
  Map as MapIcon,
  MessageCircle,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useI18n } from "../i18n/I18nProvider";

function SocialIconButton({ label, href, children }) {
  return (
    <a
      aria-label={label}
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:bg-white/10"
    >
      <span className="h-5 w-5 text-[#E6E8F2] transition group-hover:text-white">
        {children}
      </span>
    </a>
  );
}

function InstagramIcon() {
  // Simple outline Instagram mark (keeps it light and dependency-free).
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4V9h4v2Z" />
      <path d="M2 9h4v12H2z" />
      <path d="M4 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
    </svg>
  );
}

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-16 border-t border-white/10 bg-gradient-to-b from-[#05060d] via-[#070a15] to-[#03040a] px-4 pt-14 text-slate-200">
      <div className="mx-auto w-full max-w-6xl">
        {/* Thin top border accent */}
        <div className="h-[1px] w-full bg-gradient-to-r from-[#C1272D] via-white/10 to-[#006233]" />

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-4">
          {/* 1) Brand Section (LEFT SIDE) */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                <img
                  src="/logo.svg"
                  alt="MorocX"
                  className="h-10 w-10 object-contain"
                />
              </div>

              <div>
                <div className="mx-brand text-[14px] font-extrabold tracking-[0.12em] text-white">
                  MoroccoXplorer /{" "}
                  <span className="text-[#C1272D]">MorocX</span>
                </div>
                <div className="mt-2 text-sm text-slate-200/80">
                  {t(
                    "footer_brand_text",
                    "Discover the hidden soul of Morocco through culture, stories, and intelligent exploration."
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-xs leading-relaxed text-slate-200/85">
              {t(
                "footer_brand_tagline",
                "Transforming cultural memory into digital opportunity"
              )}
            </div>
          </div>

          {/* 2) Explore Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <MapIcon className="h-4 w-4 text-[#006233]" />
              <div className="text-sm font-semibold">{t("footer_explore", "Explore")}</div>
            </div>
            <ul className="space-y-2 text-sm text-slate-200/85">
              <li>
                <NavLink
                  to="/explore"
                  className="inline-flex items-center justify-between gap-3 rounded-xl px-2 py-1 transition hover:bg-white/5 hover:text-white"
                >
                  <span>{t("footer_explore_map", "Explore Map")}</span>
                  <span className="text-xs opacity-60">›</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/explore"
                  className="inline-flex items-center justify-between gap-3 rounded-xl px-2 py-1 transition hover:bg-white/5 hover:text-white"
                >
                  <span>{t("footer_hidden_places", "Hidden Places")}</span>
                  <span className="text-xs opacity-60">›</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/explore"
                  className="inline-flex items-center justify-between gap-3 rounded-xl px-2 py-1 transition hover:bg-white/5 hover:text-white"
                >
                  <span>{t("footer_cities", "Cities")}</span>
                  <span className="text-xs opacity-60">›</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/experiences"
                  className="inline-flex items-center justify-between gap-3 rounded-xl px-2 py-1 transition hover:bg-white/5 hover:text-white"
                >
                  <span>{t("footer_experiences", "Experiences")}</span>
                  <span className="text-xs opacity-60">›</span>
                </NavLink>
              </li>
            </ul>
          </div>

          {/* 3) Culture Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-[#C1272D]" />
              <div className="text-sm font-semibold">{t("footer_culture", "Culture")}</div>
            </div>
            <ul className="space-y-2 text-sm text-slate-200/85">
              <li>
                <NavLink
                  to="/culture"
                  className="inline-flex items-center justify-between gap-3 rounded-xl px-2 py-1 transition hover:bg-white/5 hover:text-white"
                >
                  <span>
                    {t("footer_food", "Food")} <span aria-hidden="true">🍲</span>
                  </span>
                  <span className="text-xs opacity-60">›</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/culture"
                  className="inline-flex items-center justify-between gap-3 rounded-xl px-2 py-1 transition hover:bg-white/5 hover:text-white"
                >
                  <span>
                    {t("footer_clothing", "Clothing")} <span aria-hidden="true">👘</span>
                  </span>
                  <span className="text-xs opacity-60">›</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/culture"
                  className="inline-flex items-center justify-between gap-3 rounded-xl px-2 py-1 transition hover:bg-white/5 hover:text-white"
                >
                  <span>
                    {t("footer_traditions", "Traditions")} <span aria-hidden="true">🎭</span>
                  </span>
                  <span className="text-xs opacity-60">›</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/culture"
                  className="inline-flex items-center justify-between gap-3 rounded-xl px-2 py-1 transition hover:bg-white/5 hover:text-white"
                >
                  <span>
                    {t("footer_history", "History")} <span aria-hidden="true">📜</span>
                  </span>
                  <span className="text-xs opacity-60">›</span>
                </NavLink>
              </li>
            </ul>
          </div>

          {/* 4) Contact & Social */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-[#f59e0b]" />
              <div className="text-sm font-semibold">
                {t("footer_contact_social", "Contact and Social")}
              </div>
            </div>

            <div className="space-y-2 text-sm text-slate-200/85">
              <a
                href="mailto:roboticsai.club.ests@gmail.com"
                className="flex items-center gap-2 rounded-xl px-2 py-1 transition hover:bg-white/5 hover:text-white"
              >
                <Mail className="h-4 w-4 text-[#006233]" />
                <span>roboticsai.club.ests@gmail.com</span>
              </a>
              <div className="flex items-center gap-2 rounded-xl px-2 py-1">
                <MapPin className="h-4 w-4 text-[#C1272D]" />
                <span>
                  Route Dar Si Aïssa, B.P. 89, 46000 – Safi, Morocco{" "}
                  <span aria-hidden="true">🇲🇦</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <SocialIconButton
                label="Instagram"
                href="https://www.instagram.com/robotics_aiclub.ests?igsh=Y2N0cm55MDluOXV0"
              >
                <InstagramIcon />
              </SocialIconButton>
              <SocialIconButton
                label="LinkedIn"
                href="https://www.linkedin.com/in/robotics-ai-club?utm_source=share_via&utm_content=profile&utm_medium=member_android"
              >
                <LinkedinIcon />
              </SocialIconButton>
              <SocialIconButton label="WhatsApp" href="https://wa.me/212684449712">
                <MessageCircle />
              </SocialIconButton>
              <SocialIconButton
                label="Website"
                href="https://www.roboticsai-ests.com/"
              >
                <Globe />
              </SocialIconButton>
            </div>
          </div>
        </div>

        {/* 🔻 Bottom Bar (VERY IMPORTANT) */}
        <div className="mt-12 border-t border-white/10 pt-6 pb-2 text-xs opacity-90">
          <div className="text-[11px] opacity-70">
            "{t("footer_bottom_quote", "From Morocco to the world")}"{" "}
            <span aria-hidden="true">🌍</span>
          </div>

          <div className="mt-2 font-semibold">© 2026 MorocX — MoroccoXplorer</div>
          <div className="mt-0.5">
            Built for Hackathon M\u00E9moire, Patrimoine, Innovation &
            Investissement
          </div>
        </div>
      </div>
    </footer>
  );
}
