import { App, Platform } from "obsidian";
import { MacVibrancy, PrismGlassSettings, WindowsMaterial } from "./types";

interface ElectronBrowserWindowLike {
  setBackgroundMaterial?: (material: "auto" | "none" | "mica" | "acrylic" | "tabbed") => void;
  setVibrancy?: (type: string | null) => void;
}

interface WindowWithElectron extends Window {
  electron?: {
    remote?: { getCurrentWindow?: () => ElectronBrowserWindowLike | null };
    getCurrentWindow?: () => ElectronBrowserWindowLike | null;
  };
  require?: (id: string) => unknown;
}

export interface MaterialStatus {
  supported: boolean;
  platform: "windows" | "macos" | "other";
  activeMaterial: string;
}

export class WindowMaterialController {
  private electronWindow: ElectronBrowserWindowLike | null = null;
  private activeMaterial = "none";
  private lastAppliedKey = "";
  private trackedDocs = new Set<Document>();

  constructor(private readonly app: App) {}

  private acquireElectronWindow(): ElectronBrowserWindowLike | null {
    if (this.electronWindow) return this.electronWindow;
    if (!Platform.isDesktopApp) return null;

    const win = window as unknown as WindowWithElectron;

    try {
      const fromWindowElectron =
        win.electron?.remote?.getCurrentWindow?.() ?? win.electron?.getCurrentWindow?.();
      if (fromWindowElectron) {
        this.electronWindow = fromWindowElectron;
        return this.electronWindow;
      }
    } catch {
      // Fall through to next acquisition strategy
    }

    try {
      const remoteMod = win.require?.("@electron/remote") as
        | { getCurrentWindow?: () => ElectronBrowserWindowLike | null }
        | undefined;
      const fromRemote = remoteMod?.getCurrentWindow?.();
      if (fromRemote) {
        this.electronWindow = fromRemote;
        return this.electronWindow;
      }
    } catch {
      // Fall through to next acquisition strategy
    }

    try {
      const electronMod = win.require?.("electron") as
        | {
            remote?: { getCurrentWindow?: () => ElectronBrowserWindowLike | null };
            getCurrentWindow?: () => ElectronBrowserWindowLike | null;
          }
        | undefined;
      const fromElectronMod =
        electronMod?.remote?.getCurrentWindow?.() ?? electronMod?.getCurrentWindow?.();
      if (fromElectronMod) {
        this.electronWindow = fromElectronMod;
        return this.electronWindow;
      }
    } catch {
      // Electron window inaccessible
    }

    return null;
  }

  public isFullscreen(doc: Document = activeDocument): boolean {
    return doc.body.classList.contains("is-fullscreen") || Boolean(doc.fullscreenElement);
  }

  public apply(settings: PrismGlassSettings, doc: Document = activeDocument): boolean {
    this.trackedDocs.add(doc);
    if (!settings.enabled) {
      this.clear();
      return false;
    }

    const ew = this.acquireElectronWindow();
    if (!ew) {
      this.clearTranslucencyClasses(doc);
      this.activeMaterial = "none";
      return false;
    }

    if (Platform.isWin) {
      return this.applyWindows(ew, settings.windowsMaterial, doc);
    }

    if (Platform.isMacOS) {
      return this.applyMacOS(ew, settings.macVibrancy, doc);
    }

    this.clearTranslucencyClasses(doc);
    this.activeMaterial = "none";
    return false;
  }

  private applyWindows(
    ew: ElectronBrowserWindowLike,
    material: WindowsMaterial,
    doc: Document
  ): boolean {
    if (typeof ew.setBackgroundMaterial !== "function") {
      this.clearTranslucencyClasses(doc);
      this.activeMaterial = "none";
      return false;
    }

    const effective: WindowsMaterial = this.isFullscreen(doc) ? "none" : material;
    const applyKey = `win:${effective}`;

    try {
      if (this.lastAppliedKey !== applyKey) {
        ew.setBackgroundMaterial(effective);
        this.lastAppliedKey = applyKey;
      }
      this.activeMaterial = effective;

      if (effective !== "none") {
        doc.documentElement.classList.add("pg-translucent");
        doc.body.classList.add("is-translucent", "pg-translucent");
        doc.body.setAttribute("data-pg-material", effective);
        return true;
      } else {
        this.clearTranslucencyClasses(doc);
        return false;
      }
    } catch (err) {
      console.error("[PrismGlass] Failed to apply Windows material:", err);
      this.clearTranslucencyClasses(doc);
      this.activeMaterial = "none";
      return false;
    }
  }

  private applyMacOS(
    ew: ElectronBrowserWindowLike,
    vibrancy: MacVibrancy,
    doc: Document
  ): boolean {
    if (typeof ew.setVibrancy !== "function") {
      this.clearTranslucencyClasses(doc);
      this.activeMaterial = "none";
      return false;
    }

    const effective = this.isFullscreen(doc) ? "none" : vibrancy;
    const isDark = doc.body.classList.contains("theme-dark");
    const applyKey = `mac:${effective}:${isDark ? "dark" : "light"}`;

    try {
      if (effective === "none") {
        if (this.lastAppliedKey !== applyKey) {
          ew.setVibrancy(null);
          this.lastAppliedKey = applyKey;
        }
        this.activeMaterial = "none";
        this.clearTranslucencyClasses(doc);
        return false;
      }

      const vaultWithConfig = this.app.vault as unknown as {
        getConfig?: (key: string) => unknown;
        setConfig?: (key: string, val: unknown) => void;
      };
      if (vaultWithConfig.getConfig && !vaultWithConfig.getConfig("translucency")) {
        vaultWithConfig.setConfig?.("translucency", true);
      }

      if (this.lastAppliedKey !== applyKey) {
        ew.setVibrancy(effective);
        this.lastAppliedKey = applyKey;
      }
      this.activeMaterial = effective;
      doc.documentElement.classList.add("pg-translucent");
      doc.body.classList.add("is-translucent", "pg-translucent");
      doc.body.setAttribute("data-pg-material", effective);
      return true;
    } catch (err) {
      console.error("[PrismGlass] Failed to apply macOS vibrancy:", err);
      this.clearTranslucencyClasses(doc);
      this.activeMaterial = "none";
      return false;
    }
  }

  public clear(): void {
    const ew = this.electronWindow ?? this.acquireElectronWindow();
    if (ew) {
      try {
        if (Platform.isWin && typeof ew.setBackgroundMaterial === "function") {
          ew.setBackgroundMaterial("none");
        } else if (Platform.isMacOS && typeof ew.setVibrancy === "function") {
          ew.setVibrancy(null);
        }
      } catch (err) {
        console.error("[PrismGlass] Failed to reset window material:", err);
      }
    }
    this.activeMaterial = "none";
    this.lastAppliedKey = "";
    for (const doc of Array.from(this.trackedDocs)) {
      if (doc.defaultView && !doc.defaultView.closed) {
        this.clearTranslucencyClasses(doc);
      }
    }
    this.trackedDocs.clear();
  }

  private clearTranslucencyClasses(doc: Document): void {
    doc.documentElement.classList.remove("pg-translucent");
    doc.body.classList.remove("pg-translucent");
    if (Platform.isWin) {
      doc.body.classList.remove("is-translucent");
    }
    doc.body.removeAttribute("data-pg-material");
  }

  public getStatus(): MaterialStatus {
    const ew = this.acquireElectronWindow();
    if (Platform.isWin) {
      return {
        supported: Boolean(ew && typeof ew.setBackgroundMaterial === "function"),
        platform: "windows",
        activeMaterial: this.activeMaterial,
      };
    }
    if (Platform.isMacOS) {
      return {
        supported: Boolean(ew && typeof ew.setVibrancy === "function"),
        platform: "macos",
        activeMaterial: this.activeMaterial,
      };
    }
    return {
      supported: false,
      platform: "other",
      activeMaterial: "none",
    };
  }
}
