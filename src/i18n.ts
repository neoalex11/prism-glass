import { moment } from "obsidian";

export type Locale = "zh" | "en";

export function detectLocale(): Locale {
  try {
    const stored = window.localStorage?.getItem("language") ?? "";
    if (stored.toLowerCase().startsWith("zh")) return "zh";
    if (stored.toLowerCase().startsWith("en")) return "en";
  } catch {
    // Ignore storage access errors
  }
  const mLocale = typeof moment?.locale === "function" ? moment.locale() : "";
  if (mLocale.toLowerCase().startsWith("zh")) return "zh";
  const nav = typeof navigator !== "undefined" ? navigator.language : "";
  return nav.toLowerCase().startsWith("zh") ? "zh" : "en";
}

export function t(zh: string, en: string): string {
  return detectLocale() === "zh" ? zh : en;
}
