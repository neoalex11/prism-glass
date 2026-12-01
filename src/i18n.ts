import { getLanguage, moment } from "obsidian";

export type Locale = "zh" | "en";

export function detectLocale(): Locale {
  try {
    const lang = typeof getLanguage === "function" ? getLanguage() : "";
    if (lang.toLowerCase().startsWith("zh")) return "zh";
    if (lang.toLowerCase().startsWith("en")) return "en";
  } catch {
    // Fallback if getLanguage is unavailable
  }
  const mLocale = typeof moment?.locale === "function" ? moment.locale() : "";
  if (mLocale.toLowerCase().startsWith("zh")) return "zh";
  const nav = typeof navigator !== "undefined" ? navigator.language : "";
  return nav.toLowerCase().startsWith("zh") ? "zh" : "en";
}

export function t(zh: string, en: string): string {
  return detectLocale() === "zh" ? zh : en;
}
