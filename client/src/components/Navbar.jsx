import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitcher from "./LanguageSwitcher";
import { useI18n } from "../i18n/I18nProvider";

export default function Navbar({ darkMode, setDarkMode }) {
  const { t } = useI18n();
  const text = "MoroccoXplorer";
  const NAV_ITEMS = [
    { to: "/", label: t("nav_home", "Home") },
    { to: "/explore", label: t("nav_explore", "Explore") },
    { to: "/planner", label: t("nav_planner", "AI Planner") },
    { to: "/culture", label: t("nav_culture", "Culture") },
    { to: "/experiences", label: t("nav_experiences", "Experiences") },
    { to: "/favorites", label: t("nav_favorites", "Favorites") },
    { to: "/about", label: t("nav_about", "About") },
  ];

  const [index, setIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const delay = isDeleting ? 45 : 95;

    let timeoutMs = delay;
    if (!isDeleting && index === text.length) timeoutMs = 900;
    if (isDeleting && index === 0) timeoutMs = 500;

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (index < text.length) setIndex((v) => v + 1);
        else setIsDeleting(true);
      } else {
        if (index > 0) setIndex((v) => v - 1);
        else setIsDeleting(false);
      }
    }, timeoutMs);

    return () => clearTimeout(timeout);
  }, [index, isDeleting, text.length]);

  useEffect(() => {
    // Close drawer when navigating; route change is the signal.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync UI to URL
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="fixed left-0 right-0 top-4 z-50">
      <div className="mx-auto max-w-6xl px-4">
        <div className="rounded-2xl border border-slate-200/70 bg-white/55 shadow-lg backdrop-blur-[34px] dark:border-white/10 dark:bg-slate-950/55">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3 font-bold">
            <img src="/logo.svg" alt="MoroccoXplorer logo" className="h-8 w-8" />
            <span className="inline-flex items-center gap-0.5">
              <span
                aria-label="MoroccoXplorer"
                className="mx-brand inline-block text-[15px] font-extrabold tracking-[0.12em] text-slate-900 dark:text-white"
                style={{
                  minWidth:
                    typeof window !== "undefined" && window.innerWidth >= 640
                      ? `${text.length}ch`
                      : undefined,
                }}
              >
                {text.slice(0, index)}
              </span>
              <span
                className="inline-block h-5 w-px translate-y-[1px] bg-current/85 animate-pulse"
                aria-hidden="true"
              />
            </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Desktop nav */}
              <nav className="hidden items-center gap-1 md:flex">
                {NAV_ITEMS.map(({ to, label }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      `rounded-full px-3 py-2 text-sm font-semibold opacity-80 hover:opacity-100 hover:bg-white/50 dark:hover:bg-slate-800/60 transition ${
                        isActive
                          ? "opacity-100 bg-white/70 text-slate-900 dark:bg-emerald-950/55 dark:text-white"
                          : "text-slate-900 dark:text-white"
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </nav>

              <LanguageSwitcher className="hidden sm:inline-flex" />
              <ThemeToggle
                darkMode={darkMode}
                setDarkMode={setDarkMode}
                className="ml-1"
              />

              {/* Mobile menu button */}
              <button
                type="button"
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((v) => !v)}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200/70 bg-white/50 px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm backdrop-blur transition hover:bg-white/70 dark:border-white/10 dark:bg-slate-950/50 dark:text-white dark:hover:bg-slate-800/50 md:hidden"
              >
                <span className="sr-only">Menu</span>
                <span aria-hidden="true" className="text-lg leading-none">
                  ☰
                </span>
              </button>
            </div>
          </div>

          {/* Mobile dropdown */}
          {mobileOpen ? (
            <div className="border-t border-slate-200/60 px-3 py-3 dark:border-white/10 md:hidden">
              <nav className="grid gap-1">
                {NAV_ITEMS.map(({ to, label }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      `rounded-xl px-3 py-2 text-sm font-semibold transition ${
                        isActive
                          ? "bg-white/70 text-slate-900 dark:bg-emerald-950/50 dark:text-white"
                          : "text-slate-900/90 hover:bg-white/40 dark:text-white/90 dark:hover:bg-slate-800/50"
                      }`
                    }
                    onClick={() => setMobileOpen(false)}
                  >
                    {label}
                  </NavLink>
                ))}
              </nav>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
