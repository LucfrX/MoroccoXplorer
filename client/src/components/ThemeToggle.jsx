import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ darkMode, setDarkMode, className = "" }) {
  return (
    <button
      onClick={() => setDarkMode((value) => !value)}
      className={`rounded-full border border-slate-200/80 bg-white/90 px-3 py-2 text-slate-900 shadow-lg transition hover:bg-white dark:border-slate-600/70 dark:bg-slate-950/90 dark:text-amber-100 dark:hover:bg-slate-900 ${className}`.trim()}
      aria-label="Toggle dark mode"
    >
      {darkMode ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
