export type GlassPresetId =
  | "auto"
  | "midnight-navy"
  | "space-gray"
  | "pure-obsidian"
  | "slate-blue"
  | "velocity-gray"
  | "obsidian-gray"
  | "jet-black-matte"
  | "british-racing-green"
  | "nordblau-metallic"
  | "frosted-silver"
  | "mist-blue"
  | "warm-alabaster"
  | "velocity-silver"
  | "obsidian-white"
  | "utopia-gray"
  | "touring-beige"
  | "jet-blue-metallic"
  | "custom";

export type TypographyPresetId =
  | "starlight"
  | "apple"
  | "amber"
  | "forest"
  | "morandi"
  | "tokyo"
  | "velocity-cobalt"
  | "velocity-obsidian"
  | "velocity-crimson"
  | "velocity-racing"
  | "velocity-nordblau"
  | "custom";

export type WindowsMaterial = "acrylic" | "mica" | "tabbed" | "none";

export type MacVibrancy =
  | "under-window"
  | "sidebar"
  | "window"
  | "hud"
  | "popover"
  | "menu"
  | "header"
  | "content"
  | "none";

export interface TypographyColors {
  folder: string;
  file: string;
  fileActive: string;
  noteTitle: string;
  h1: string;
  h2: string;
  h3: string;
  h4: string;
  body: string;
  bold: string;
  italic: string;
  link: string;
  code: string;
}

export interface GlassPaletteColors {
  base: string;
  glow1: string;
  glow2: string;
  glow3: string;
  glow4: string;
  sheen: string;
  accent: string;
  accentHover: string;
}

export interface PrismGlassSettings {
  enabled: boolean;
  syncObsidianTheme: boolean;

  // Background glass & ambient glow
  glassPreset: GlassPresetId;
  customBaseColor: string;
  customGlowColor: string;
  glowStrength: number; // 0.0 - 1.0
  sheenStrength: number; // 0.0 - 1.0
  glowBlur: number; // 0 - 120 px
  backdropOpacity: number; // 0.0 - 1.0
  surfaceBlur: number; // 8 - 44 px
  surfaceOpacity: number; // 0.2 - 0.95
  grainOpacity: number; // 0.0 - 0.08
  ambientShimmer: boolean;

  // Native OS window material (Desktop)
  windowsMaterial: WindowsMaterial;
  macVibrancy: MacVibrancy;

  // Typography color hierarchy
  typographyEnabled: boolean;
  typographyPreset: TypographyPresetId;
  customTypography: TypographyColors;

  // Visual & reading polish
  folderBold: boolean;
  dimHeadingHash: boolean;
  codePill: boolean;
  floatingGlassChrome: boolean;
  autoHideRibbon: boolean;
  showRibbonButton: boolean;
}

export const DEFAULT_CUSTOM_TYPOGRAPHY: TypographyColors = {
  folder: "#e8c584",
  file: "#b4c3d8",
  fileActive: "#7cc4ff",
  noteTitle: "#f2f7ff",
  h1: "#7cc4ff",
  h2: "#6ee0cf",
  h3: "#a9b8ff",
  h4: "#8fa8c8",
  body: "#d5deeb",
  bold: "#f5d799",
  italic: "#b8cbe2",
  link: "#6cb6ff",
  code: "#8bd5ca",
};

export const DEFAULT_SETTINGS: PrismGlassSettings = {
  enabled: true,
  syncObsidianTheme: true,

  glassPreset: "auto",
  customBaseColor: "#081137",
  customGlowColor: "#245cd4",
  glowStrength: 0.72,
  sheenStrength: 0.58,
  glowBlur: 56,
  backdropOpacity: 0.72,
  surfaceBlur: 24,
  surfaceOpacity: 0.78,
  grainOpacity: 0.025,
  ambientShimmer: true,

  windowsMaterial: "acrylic",
  macVibrancy: "under-window",

  typographyEnabled: true,
  typographyPreset: "starlight",
  customTypography: { ...DEFAULT_CUSTOM_TYPOGRAPHY },

  folderBold: true,
  dimHeadingHash: true,
  codePill: true,
  floatingGlassChrome: true,
  autoHideRibbon: false,
  showRibbonButton: true,
};

const VALID_GLASS_PRESETS: ReadonlySet<string> = new Set<GlassPresetId>([
  "auto",
  "midnight-navy",
  "space-gray",
  "pure-obsidian",
  "slate-blue",
  "velocity-gray",
  "obsidian-gray",
  "jet-black-matte",
  "british-racing-green",
  "nordblau-metallic",
  "frosted-silver",
  "mist-blue",
  "warm-alabaster",
  "velocity-silver",
  "obsidian-white",
  "utopia-gray",
  "touring-beige",
  "jet-blue-metallic",
  "custom",
]);

const VALID_TYPO_PRESETS: ReadonlySet<string> = new Set<TypographyPresetId>([
  "starlight",
  "apple",
  "amber",
  "forest",
  "morandi",
  "tokyo",
  "velocity-cobalt",
  "velocity-obsidian",
  "velocity-crimson",
  "velocity-racing",
  "velocity-nordblau",
  "custom",
]);

const VALID_WIN_MATERIALS: ReadonlySet<string> = new Set<WindowsMaterial>([
  "acrylic",
  "mica",
  "tabbed",
  "none",
]);

const VALID_MAC_VIBRANCY: ReadonlySet<string> = new Set<MacVibrancy>([
  "under-window",
  "sidebar",
  "window",
  "hud",
  "popover",
  "menu",
  "header",
  "content",
  "none",
]);

function clampNumber(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== "number" || Number.isNaN(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function sanitizeHex(val: unknown, fallback: string): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

export function sanitizeSettings(raw: unknown): PrismGlassSettings {
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const rawCustomTypo =
    src.customTypography && typeof src.customTypography === "object"
      ? (src.customTypography as Record<string, unknown>)
      : {};

  return {
    enabled: typeof src.enabled === "boolean" ? src.enabled : DEFAULT_SETTINGS.enabled,
    syncObsidianTheme:
      typeof src.syncObsidianTheme === "boolean"
        ? src.syncObsidianTheme
        : DEFAULT_SETTINGS.syncObsidianTheme,

    glassPreset:
      typeof src.glassPreset === "string" && VALID_GLASS_PRESETS.has(src.glassPreset)
        ? (src.glassPreset as GlassPresetId)
        : DEFAULT_SETTINGS.glassPreset,
    customBaseColor: sanitizeHex(src.customBaseColor, DEFAULT_SETTINGS.customBaseColor),
    customGlowColor: sanitizeHex(src.customGlowColor, DEFAULT_SETTINGS.customGlowColor),
    glowStrength: clampNumber(src.glowStrength, DEFAULT_SETTINGS.glowStrength, 0, 1),
    sheenStrength: clampNumber(src.sheenStrength, DEFAULT_SETTINGS.sheenStrength, 0, 1),
    glowBlur: clampNumber(src.glowBlur, DEFAULT_SETTINGS.glowBlur, 0, 120),
    backdropOpacity: clampNumber(src.backdropOpacity, DEFAULT_SETTINGS.backdropOpacity, 0, 1),
    surfaceBlur: clampNumber(src.surfaceBlur, DEFAULT_SETTINGS.surfaceBlur, 6, 48),
    surfaceOpacity: clampNumber(src.surfaceOpacity, DEFAULT_SETTINGS.surfaceOpacity, 0.2, 0.96),
    grainOpacity: clampNumber(src.grainOpacity, DEFAULT_SETTINGS.grainOpacity, 0, 0.08),
    ambientShimmer:
      typeof src.ambientShimmer === "boolean"
        ? src.ambientShimmer
        : DEFAULT_SETTINGS.ambientShimmer,

    windowsMaterial:
      typeof src.windowsMaterial === "string" && VALID_WIN_MATERIALS.has(src.windowsMaterial)
        ? (src.windowsMaterial as WindowsMaterial)
        : DEFAULT_SETTINGS.windowsMaterial,
    macVibrancy:
      typeof src.macVibrancy === "string" && VALID_MAC_VIBRANCY.has(src.macVibrancy)
        ? (src.macVibrancy as MacVibrancy)
        : DEFAULT_SETTINGS.macVibrancy,

    typographyEnabled:
      typeof src.typographyEnabled === "boolean"
        ? src.typographyEnabled
        : DEFAULT_SETTINGS.typographyEnabled,
    typographyPreset:
      typeof src.typographyPreset === "string" && VALID_TYPO_PRESETS.has(src.typographyPreset)
        ? (src.typographyPreset as TypographyPresetId)
        : DEFAULT_SETTINGS.typographyPreset,
    customTypography: {
      folder: sanitizeHex(rawCustomTypo.folder, DEFAULT_CUSTOM_TYPOGRAPHY.folder),
      file: sanitizeHex(rawCustomTypo.file, DEFAULT_CUSTOM_TYPOGRAPHY.file),
      fileActive: sanitizeHex(rawCustomTypo.fileActive, DEFAULT_CUSTOM_TYPOGRAPHY.fileActive),
      noteTitle: sanitizeHex(rawCustomTypo.noteTitle, DEFAULT_CUSTOM_TYPOGRAPHY.noteTitle),
      h1: sanitizeHex(rawCustomTypo.h1, DEFAULT_CUSTOM_TYPOGRAPHY.h1),
      h2: sanitizeHex(rawCustomTypo.h2, DEFAULT_CUSTOM_TYPOGRAPHY.h2),
      h3: sanitizeHex(rawCustomTypo.h3, DEFAULT_CUSTOM_TYPOGRAPHY.h3),
      h4: sanitizeHex(rawCustomTypo.h4, DEFAULT_CUSTOM_TYPOGRAPHY.h4),
      body: sanitizeHex(rawCustomTypo.body, DEFAULT_CUSTOM_TYPOGRAPHY.body),
      bold: sanitizeHex(rawCustomTypo.bold, DEFAULT_CUSTOM_TYPOGRAPHY.bold),
      italic: sanitizeHex(rawCustomTypo.italic, DEFAULT_CUSTOM_TYPOGRAPHY.italic),
      link: sanitizeHex(rawCustomTypo.link, DEFAULT_CUSTOM_TYPOGRAPHY.link),
      code: sanitizeHex(rawCustomTypo.code, DEFAULT_CUSTOM_TYPOGRAPHY.code),
    },

    folderBold: typeof src.folderBold === "boolean" ? src.folderBold : DEFAULT_SETTINGS.folderBold,
    dimHeadingHash:
      typeof src.dimHeadingHash === "boolean"
        ? src.dimHeadingHash
        : DEFAULT_SETTINGS.dimHeadingHash,
    codePill: typeof src.codePill === "boolean" ? src.codePill : DEFAULT_SETTINGS.codePill,
    floatingGlassChrome:
      typeof src.floatingGlassChrome === "boolean"
        ? src.floatingGlassChrome
        : DEFAULT_SETTINGS.floatingGlassChrome,
    autoHideRibbon:
      typeof src.autoHideRibbon === "boolean"
        ? src.autoHideRibbon
        : DEFAULT_SETTINGS.autoHideRibbon,
    showRibbonButton:
      typeof src.showRibbonButton === "boolean"
        ? src.showRibbonButton
        : DEFAULT_SETTINGS.showRibbonButton,
  };
}
