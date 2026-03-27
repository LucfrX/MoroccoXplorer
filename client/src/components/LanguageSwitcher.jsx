import { useI18n } from "../i18n/I18nProvider";

export default function LanguageSwitcher({ className = "" }) {
  const { language, setLanguage, supportedLanguages, t } = useI18n();

  return (
    <label className={`inline-flex items-center ${className}`}>
      <span className="sr-only">{t("lang_label", "Language")}</span>
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="rounded-full border border-slate-200/70 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-900 shadow-sm backdrop-blur transition hover:bg-white dark:border-white/10 dark:bg-slate-900/70 dark:text-white"
        title={t("lang_label", "Language")}
        aria-label={t("lang_label", "Language")}
      >
        {supportedLanguages.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
