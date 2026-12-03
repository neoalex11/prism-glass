import { Platform } from "obsidian";
import { resolveGlassPalette, resolveTypographyColors } from "./palettes";
import { PrismGlassSettings } from "./types";

const MANAGED_BODY_CLASSES = [
  "prism-glass-enabled",
  "pg-macos",
  "pg-mobile",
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
  private trackedDocs = new Set<Document>();

  public isDarkMode(doc: Document = activeDocument): boolean {
    return doc.body.classList.contains("theme-dark");
  }

  private setProp(doc: Document, name: string, value: string): void {
    doc.body.style.setProperty(name, value);
    this.appliedProps.add(name);
  }

  private removeProp(doc: Document, name: string): void {
    doc.body.style.removeProperty(name);
  }

  public applyToDocument(
    doc: Document,
    settings: PrismGlassSettings,
    isNativeTranslucent: boolean
  ): void {
    this.trackedDocs.add(doc);
    if (!settings.enabled) {
      this.clearDocument(doc);
      return;
    }

    const isDark = this.isDarkMode(doc);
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

    const body = doc.body;
    const effectiveTranslucent =
      isNativeTranslucent || (Platform.isMacOS && body.classList.contains("is-translucent"));
    body.classList.add("prism-glass-enabled");
    body.classList.toggle("pg-macos", Platform.isMacOS);
    body.classList.toggle("pg-mobile", Platform.isMobile);
    body.classList.toggle("pg-typography-enabled", settings.typographyEnabled);
    body.classList.toggle("pg-folder-bold", settings.folderBold);
    body.classList.toggle("pg-dim-hash", settings.dimHeadingHash);
    body.classList.toggle("pg-code-pill", settings.codePill);
    body.classList.toggle("pg-floating-glass", settings.floatingGlassChrome);
    body.classList.toggle("pg-auto-hide-ribbon", settings.autoHideRibbon);
    body.classList.toggle("pg-shimmer-enabled", settings.ambientShimmer);

    // Ambient glass backdrop variables
    this.setProp(doc, "--pg-base", glass.base);
    this.setProp(doc, "--pg-glow-1", glass.glow1);
    this.setProp(doc, "--pg-glow-2", glass.glow2);
    this.setProp(doc, "--pg-glow-3", glass.glow3);
    this.setProp(doc, "--pg-glow-4", glass.glow4);
    this.setProp(doc, "--pg-sheen", glass.sheen);
    this.setProp(doc, "--pg-accent", glass.accent);
    this.setProp(doc, "--pg-accent-hover", glass.accentHover);

    this.setProp(doc, "--pg-glow-strength", String(settings.glowStrength));
    this.setProp(doc, "--pg-sheen-strength", String(settings.sheenStrength));
    this.setProp(doc, "--pg-glow-blur", `${settings.glowBlur}px`);
    this.setProp(
      doc,
      "--pg-backdrop-opacity",
      effectiveTranslucent ? String(settings.backdropOpacity) : "1"
    );
    this.setProp(doc, "--pg-surface-blur", `${settings.surfaceBlur}px`);
    this.setProp(doc, "--pg-surface-opacity", String(settings.surfaceOpacity));
    this.setProp(doc, "--pg-grain-opacity", String(settings.grainOpacity));

    if (effectiveTranslucent) {
      this.setProp(doc, "--workspace-background-translucent", "transparent");
      this.setProp(doc, "--titlebar-background", "transparent");
      this.setProp(doc, "--titlebar-background-focused", "transparent");
    } else {
      this.removeProp(doc, "--workspace-background-translucent");
      this.removeProp(doc, "--titlebar-background");
      this.removeProp(doc, "--titlebar-background-focused");
    }

    // Typography hierarchy variables
    this.setProp(doc, "--pg-folder", typo.folder);
    this.setProp(doc, "--pg-file", typo.file);
    this.setProp(doc, "--pg-file-active", typo.fileActive);
    this.setProp(doc, "--pg-note-title", typo.noteTitle);
    this.setProp(doc, "--pg-h1", typo.h1);
    this.setProp(doc, "--pg-h2", typo.h2);
    this.setProp(doc, "--pg-h3", typo.h3);
    this.setProp(doc, "--pg-h4", typo.h4);
    this.setProp(doc, "--pg-body", typo.body);
    this.setProp(doc, "--pg-bold", typo.bold);
    this.setProp(doc, "--pg-italic", typo.italic);
    this.setProp(doc, "--pg-link", typo.link);
    this.setProp(doc, "--pg-code", typo.code);
  }

  public apply(settings: PrismGlassSettings, isNativeTranslucent: boolean): void {
    this.trackedDocs.add(activeDocument);
    for (const doc of Array.from(this.trackedDocs)) {
      if (!doc.defaultView || doc.defaultView.closed) {
        this.trackedDocs.delete(doc);
        continue;
      }
      this.applyToDocument(doc, settings, isNativeTranslucent);
    }
  }

  public clearDocument(doc: Document): void {
    for (const cls of MANAGED_BODY_CLASSES) {
      doc.body.classList.remove(cls);
    }
    for (const prop of this.appliedProps) {
      doc.body.style.removeProperty(prop);
    }
  }

  public untrackDocument(doc: Document): void {
    this.clearDocument(doc);
    this.trackedDocs.delete(doc);
  }

  public clear(): void {
    for (const doc of Array.from(this.trackedDocs)) {
      if (doc.defaultView && !doc.defaultView.closed) {
        this.clearDocument(doc);
      }
    }
    this.trackedDocs.clear();
    this.appliedProps.clear();
  }
}
