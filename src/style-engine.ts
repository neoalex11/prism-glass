import { resolveGlassPalette, resolveTypographyColors } from "./palettes";
import { PrismGlassSettings } from "./types";

const MANAGED_BODY_CLASSES = [
  "prism-glass-enabled",
  "pg-typography-enabled",
  "pg-folder-bold",
  "pg-dim-hash",
  "pg-code-pill",
  "pg-floating-glass",
  "pg-auto-hide-ribbon",
  "pg-shimmer-enabled",
] as const;

export class PrismStyleEngine {
  private appliedProps = new Set<string>();

  public isDarkMode(): boolean {
    return document.body.classList.contains("theme-dark");
  }

  private setProp(name: string, value: string): void {
    document.body.style.setProperty(name, value);
    this.appliedProps.add(name);
  }

  public apply(settings: PrismGlassSettings, isNativeTranslucent: boolean): void {
    if (!settings.enabled) {
      this.clear();
      return;
    }

    const isDark = this.isDarkMode();
    const glass = resolveGlassPalette(
      settings.glassPreset,
      settings.customBaseColor,
      settings.customGlowColor,
      isDark
    );
    const typo = resolveTypographyColors(
      settings.typographyPreset,
      settings.customTypography,
      isDark
    );

    // Toggle body feature classes
    document.body.classList.add("prism-glass-enabled");
    document.body.classList.toggle("pg-typography-enabled", settings.typographyEnabled);
    document.body.classList.toggle("pg-folder-bold", settings.folderBold);
    document.body.classList.toggle("pg-dim-hash", settings.dimHeadingHash);
    document.body.classList.toggle("pg-code-pill", settings.codePill);
    document.body.classList.toggle("pg-floating-glass", settings.floatingGlassChrome);
    document.body.classList.toggle("pg-auto-hide-ribbon", settings.autoHideRibbon);
    document.body.classList.toggle("pg-shimmer-enabled", settings.ambientShimmer);

    // Ambient glass backdrop variables
    this.setProp("--pg-base", glass.base);
    this.setProp("--pg-glow-1", glass.glow1);
    this.setProp("--pg-glow-2", glass.glow2);
    this.setProp("--pg-glow-3", glass.glow3);
    this.setProp("--pg-glow-4", glass.glow4);
    this.setProp("--pg-sheen", glass.sheen);
    this.setProp("--pg-accent", glass.accent);
    this.setProp("--pg-accent-hover", glass.accentHover);

    this.setProp("--pg-glow-strength", String(settings.glowStrength));
    this.setProp("--pg-sheen-strength", String(settings.sheenStrength));
    this.setProp("--pg-glow-blur", `${settings.glowBlur}px`);
    this.setProp(
      "--pg-backdrop-opacity",
      isNativeTranslucent ? String(settings.backdropOpacity) : "1"
    );
    this.setProp("--pg-surface-blur", `${settings.surfaceBlur}px`);
    this.setProp("--pg-surface-opacity", String(settings.surfaceOpacity));
    this.setProp("--pg-grain-opacity", String(settings.grainOpacity));

    // Clear Obsidian shell variables when native translucency is active
    if (isNativeTranslucent) {
      this.setProp("--workspace-background-translucent", "transparent");
      this.setProp("--titlebar-background", "transparent");
      this.setProp("--titlebar-background-focused", "transparent");
    } else {
      this.removeProp("--workspace-background-translucent");
      this.removeProp("--titlebar-background");
      this.removeProp("--titlebar-background-focused");
    }

    // Typography hierarchy variables
    this.setProp("--pg-folder", typo.folder);
    this.setProp("--pg-file", typo.file);
    this.setProp("--pg-file-active", typo.fileActive);
    this.setProp("--pg-note-title", typo.noteTitle);
    this.setProp("--pg-h1", typo.h1);
    this.setProp("--pg-h2", typo.h2);
    this.setProp("--pg-h3", typo.h3);
    this.setProp("--pg-h4", typo.h4);
    this.setProp("--pg-body", typo.body);
    this.setProp("--pg-bold", typo.bold);
    this.setProp("--pg-italic", typo.italic);
    this.setProp("--pg-link", typo.link);
    this.setProp("--pg-code", typo.code);
  }

  private removeProp(name: string): void {
    document.body.style.removeProperty(name);
    this.appliedProps.delete(name);
  }

  public clear(): void {
    for (const cls of MANAGED_BODY_CLASSES) {
      document.body.classList.remove(cls);
    }
    for (const prop of this.appliedProps) {
      document.body.style.removeProperty(prop);
    }
    this.appliedProps.clear();
  }
}
