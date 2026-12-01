import { Notice, Platform, Plugin } from "obsidian";
import { t } from "./i18n";
import { getPresetTargetScheme, GLASS_PRESETS, TYPOGRAPHY_PRESETS } from "./palettes";
import { PrismGlassSettingTab } from "./settings-tab";
import { PrismStyleEngine } from "./style-engine";
import {
  DEFAULT_SETTINGS,
  GlassPresetId,
  MacVibrancy,
  PrismGlassSettings,
  sanitizeSettings,
  TypographyPresetId,
  WindowsMaterial,
} from "./types";
import { WindowMaterialController } from "./window-material";

export default class PrismGlassPlugin extends Plugin {
  public settings: PrismGlassSettings = { ...DEFAULT_SETTINGS };
  public windowMaterial!: WindowMaterialController;
  public styleEngine!: PrismStyleEngine;

  private bodyObserver: MutationObserver | null = null;
  private ribbonEl: HTMLElement | null = null;
  private lastDarkState = false;
  private lastFullscreenState = false;
  private lastTranslucentState = false;

  async onload(): Promise<void> {
    this.settings = sanitizeSettings(await this.loadData());
    this.windowMaterial = new WindowMaterialController(this.app);
    this.styleEngine = new PrismStyleEngine();

    this.addSettingTab(new PrismGlassSettingTab(this.app, this));
    this.registerCommands();
    this.refreshRibbonIcon();

    this.applyAll();
    this.observeEnvironment();

    this.registerDomEvent(activeDocument, "fullscreenchange", () => {
      this.applyAll();
    });

    // Apply PrismGlass styles to popout windows and clean them up when closed
    this.registerEvent(
      this.app.workspace.on("window-open", (_workspaceWin, win) => {
        if (win?.document) {
          this.styleEngine.applyToDocument(win.document, this.settings, false);
        }
      })
    );
    this.registerEvent(
      this.app.workspace.on("window-close", (_workspaceWin, win) => {
        if (win?.document) {
          this.styleEngine.untrackDocument(win.document);
        }
      })
    );
  }

  onunload(): void {
    this.bodyObserver?.disconnect();
    this.bodyObserver = null;
    this.ribbonEl?.remove();
    this.ribbonEl = null;
    this.windowMaterial?.clear();
    this.styleEngine?.clear();
  }

  public async saveAndApply(syncScheme = false): Promise<void> {
    await this.saveData(this.settings);
    if (syncScheme && this.settings.enabled && this.settings.syncObsidianTheme) {
      this.syncObsidianColorScheme();
    }
    this.applyAll();
  }

  public syncObsidianColorScheme(): void {
    const target = getPresetTargetScheme(
      this.settings.glassPreset,
      this.settings.customBaseColor
    );
    if (!target) return;

    const currentlyDark = activeDocument.body.classList.contains("theme-dark");
    const wantsDark = target === "obsidian";
    if (currentlyDark === wantsDark) return;

    const appInternal = this.app as unknown as {
      setTheme?: (theme: "obsidian" | "moonstone") => void;
    };
    const vaultInternal = this.app.vault as unknown as {
      setConfig?: (key: string, val: unknown) => void;
    };

    try {
      appInternal.setTheme?.(target);
      vaultInternal.setConfig?.("theme", target);
      this.app.workspace.trigger("css-change");
    } catch (err) {
      console.error("[PrismGlass] Failed to sync Obsidian color scheme:", err);
    }
  }

  public applyAll(): void {
    const doc = activeDocument;
    this.lastDarkState = doc.body.classList.contains("theme-dark");
    this.lastFullscreenState = this.windowMaterial.isFullscreen(doc);
    const isTranslucent = this.windowMaterial.apply(this.settings, doc);
    this.lastTranslucentState = doc.body.classList.contains("is-translucent");
    this.styleEngine.apply(this.settings, isTranslucent);
  }

  public refreshRibbonIcon(): void {
    if (this.ribbonEl) {
      this.ribbonEl.remove();
      this.ribbonEl = null;
    }
    if (this.settings.showRibbonButton) {
      this.ribbonEl = this.addRibbonIcon(
        "sparkles",
        t("打开 PrismGlass 毛玻璃设置", "Open PrismGlass settings"),
        () => this.openSettings()
      );
    }
  }

  private openSettings(): void {
    const settingApi = (
      this.app as unknown as {
        setting?: { open?: () => void; openTabById?: (id: string) => void };
      }
    ).setting;
    settingApi?.open?.();
    settingApi?.openTabById?.(this.manifest.id);
  }

  private observeEnvironment(): void {
    this.bodyObserver?.disconnect();
    const doc = activeDocument;
    this.bodyObserver = new MutationObserver(() => {
      const darkNow = doc.body.classList.contains("theme-dark");
      const fullNow = this.windowMaterial.isFullscreen(doc);
      const translucentNow = doc.body.classList.contains("is-translucent");
      if (
        darkNow !== this.lastDarkState ||
        fullNow !== this.lastFullscreenState ||
        translucentNow !== this.lastTranslucentState
      ) {
        this.applyAll();
      }
    });
    this.bodyObserver.observe(doc.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  private registerCommands(): void {
    this.addCommand({
      id: "open-settings",
      name: t("打开设置面板", "Open settings"),
      callback: () => this.openSettings(),
    });

    this.addCommand({
      id: "toggle-enabled",
      name: t("开关毛玻璃效果", "Toggle frosted glass effect"),
      callback: async () => {
        this.settings.enabled = !this.settings.enabled;
        await this.saveAndApply();
        new Notice(
          this.settings.enabled
            ? t("PrismGlass 已开启", "PrismGlass enabled")
            : t("PrismGlass 已暂停", "PrismGlass paused")
        );
      },
    });

    this.addCommand({
      id: "cycle-glass-preset",
      name: t("切换背景毛玻璃配色", "Cycle glass backdrop preset"),
      callback: async () => {
        const order: GlassPresetId[] = GLASS_PRESETS.filter((p) => p.id !== "custom").map(
          (p) => p.id
        );
        const idx = order.indexOf(this.settings.glassPreset);
        const nextId = order[(idx + 1) % order.length];
        const meta = GLASS_PRESETS.find((p) => p.id === nextId);
        this.settings.glassPreset = nextId;
        if (meta?.recommendedTypography) {
          this.settings.typographyPreset = meta.recommendedTypography;
        }
        await this.saveAndApply(true);
        new Notice(`PrismGlass: ${meta ? t(meta.labelZh, meta.labelEn) : nextId}`);
      },
    });

    this.addCommand({
      id: "cycle-typography-preset",
      name: t("切换字体层级配色", "Cycle typography color theme"),
      callback: async () => {
        const order: TypographyPresetId[] = TYPOGRAPHY_PRESETS.map((p) => p.id);
        const idx = order.indexOf(this.settings.typographyPreset);
        const nextId = order[(idx + 1) % order.length];
        this.settings.typographyPreset = nextId;
        this.settings.typographyEnabled = true;
        await this.saveAndApply();
        const meta = TYPOGRAPHY_PRESETS.find((p) => p.id === nextId);
        new Notice(
          `${t("字体配色", "Typography")}: ${meta ? t(meta.labelZh, meta.labelEn) : nextId}`
        );
      },
    });

    if (Platform.isWin) {
      this.addCommand({
        id: "cycle-windows-material",
        name: t("切换 Windows 窗口材质 (Acrylic / Mica)", "Cycle Windows material (Acrylic / Mica)"),
        callback: async () => {
          const order: WindowsMaterial[] = ["acrylic", "mica", "tabbed", "none"];
          const idx = order.indexOf(this.settings.windowsMaterial);
          const next = order[(idx + 1) % order.length];
          this.settings.windowsMaterial = next;
          await this.saveAndApply();
          new Notice(`PrismGlass Window Material: ${next}`);
        },
      });
    } else if (Platform.isMacOS) {
      this.addCommand({
        id: "cycle-macos-vibrancy",
        name: t("切换 macOS 窗口 Vibrancy 材质", "Cycle macOS vibrancy"),
        callback: async () => {
          const order: MacVibrancy[] = ["under-window", "sidebar", "window", "hud", "none"];
          const idx = order.indexOf(this.settings.macVibrancy);
          const next = order[(idx + 1) % order.length];
          this.settings.macVibrancy = next;
          await this.saveAndApply();
          new Notice(`PrismGlass Vibrancy: ${next}`);
        },
      });
    }
  }
}
