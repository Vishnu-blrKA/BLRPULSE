import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { I18N } from "../i18n";

const LangContext = createContext(null);

function savedLang() {
  try { return localStorage.getItem("lang") === "kn" ? "kn" : "en"; } catch (e) { return "en"; }
}

// Provides t("key", {vars}), tv("type", value) and the current language to every component.
export function LangProvider({ children }) {
  const [lang, setLangState] = useState(savedLang);

  const value = useMemo(() => {
    const dict = I18N[lang] || {};
    const t = (key, vars = {}) => {
      let v = dict[key];
      if (v === undefined) v = I18N.en[key];
      if (v === undefined) return key;
      return typeof v === "string" ? v.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m)) : v;
    };
    // Translate a value from the data (an event type, field or work mode); falls back to the value itself.
    const tv = (prefix, v) => dict[`${prefix}.${v}`] ?? v;
    const fmt = (s) => {
      const [y, m, d] = s.split("-").map(Number);
      return `${d} ${t("months")[m - 1]} ${y}`;
    };
    const setLang = (next) => {
      setLangState(next);
      try { localStorage.setItem("lang", next); } catch (e) {}
    };
    return { lang, t, tv, fmt, setLang };
  }, [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = value.t("meta.title");
  }, [lang, value]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

// Renders text from i18n.js that contains simple markup (<br />, <span>). Only ever our own strings.
export function Html({ as: Tag = "span", k, ...rest }) {
  const { t } = useLang();
  return <Tag {...rest} dangerouslySetInnerHTML={{ __html: t(k) }} />;
}
