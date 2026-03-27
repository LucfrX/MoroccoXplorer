import { createContext, useContext, useMemo, useState } from "react";
import { SUPPORTED_LANGUAGES, translations } from "./translations";

const I18nContext = createContext(null);

function normalizeLanguage(lang) {
  const base = String(lang || "en");
  if (translations[base]) return base;
  const short = base.split("-")[0];
  if (translations[short]) return short;
  return "en";
}

export function I18nProvider({ children }) {
  const [language, setLanguageState] = useState(() =>
    normalizeLanguage(localStorage.getItem("mx-lang"))
  );

  const setLanguage = (next) => {
    const n = normalizeLanguage(next);
    setLanguageState(n);
    localStorage.setItem("mx-lang", n);
    document.documentElement.lang = n;
    document.documentElement.dir = n === "ar" ? "rtl" : "ltr";
  };

  const value = useMemo(() => {
    const dict = translations[language] || translations.en;
    const t = (key, fallback) => dict[key] || translations.en[key] || fallback || key;
    return { language, setLanguage, t, supportedLanguages: SUPPORTED_LANGUAGES };
  }, [language]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return ctx;
}
