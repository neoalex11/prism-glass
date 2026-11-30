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

  constructor(private readonly app: App) {}

  private acquireElectronWindow(): ElectronBrowserWindowLike | null {
    if (this.electronWindow) return this.electronWindow;
    if (!Platform.isDesktopApp) return null;

    const win = window as unknown as WindowWithElectron;

    try {
      // Path 1: window.electron.remote (Obsidian desktop renderer)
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
      // Path 2: window.require("@electron/remote")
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
      // Path 3: window.require("electron").remote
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

  public isFullscreen(): boolean {
    return (
      document.body.classList.contains("is-fullscreen") ||
      Boolean(document.fullscreenElement)
    );
  }

  public apply(settings: PrismGlassSettings): boolean {
    if (!settings.enabled) {
      this.clear();
      return false;
    }

    const ew = this.acquireElectronWindow();
    if (!ew) {
      this.clearTranslucencyClasses();
      this.activeMaterial = "none";
      return false;
    }

    if (Platform.isWin) {
      return this.applyWindows(ew, settings.windowsMaterial);
    }

    if (Platform.isMacOS) {
      return this.applyMacOS(ew, settings.macVibrancy);
    }

    this.clearTranslucencyClasses();
    this.activeMaterial = "none";
    return false;
  }

  private applyWindows(ew: ElectronBrowserWindowLike, material: WindowsMaterial): boolean {
    if (typeof ew.setBackgroundMaterial !== "function") {
      this.clearTranslucencyClasses();
      this.activeMaterial = "none";
      return false;
    }

    const effective: WindowsMaterial = this.isFullscreen() ? "none" : material;

    try {
      ew.setBackgroundMaterial(effective);
      this.activeMaterial = effective;

      if (effective !== "none") {
        document.documentElement.classList.add("pg-translucent");
        document.body.classList.add("is-translucent", "pg-translucent");
        document.body.setAttribute("data-pg-material", effective);
        return true;
      } else {
        this.clearTranslucencyClasses();
        return false;
      }
    } catch (err) {
      console.error("[PrismGlass] Failed to apply Windows material:", err);
      this.clearTranslucencyClasses();
      this.activeMaterial = "none";
      return false;
    }
  }

  private applyMacOS(ew: ElectronBrowserWindowLike, vibrancy: MacVibrancy): boolean {
    if (typeof ew.setVibrancy !== "function") {
      this.clearTranslucencyClasses();
      this.activeMaterial = "none";
      return false;
    }

    const effective = this.isFullscreen() ? "none" : vibrancy;

    try {
      if (effective === "none") {
        ew.setVibrancy(null);
        this.activeMaterial = "none";
        this.clearTranslucencyClasses();
        return false;
      }

      // Hint Obsidian vault config for macOS translucent mode if available
      const vaultWithConfig = this.app.vault as unknown as {
        getConfig?: (key: string) => unknown;
        setConfig?: (key: string, val: unknown) => void;
      };
      if (vaultWithConfig.getConfig && !vaultWithConfig.getConfig("translucency")) {
        vaultWithConfig.setConfig?.("translucency", true);
      }

      ew.setVibrancy(effective);
      this.activeMaterial = effective;
      document.documentElement.classList.add("pg-translucent");
      document.body.classList.add("is-translucent", "pg-translucent");
      document.body.setAttribute("data-pg-material", effective);
      return true;
    } catch (err) {
      console.error("[PrismGlass] Failed to apply macOS vibrancy:", err);
      this.clearTranslucencyClasses();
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
    this.clearTranslucencyClasses();
  }

  private clearTranslucencyClasses(): void {
    document.documentElement.classList.remove("pg-translucent");
    document.body.classList.remove("pg-translucent");
    // Only remove is-translucent on Windows (macOS users may have Obsidian native translucency on)
    if (Platform.isWin) {
      document.body.classList.remove("is-translucent");
    }
    document.body.removeAttribute("data-pg-material");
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
