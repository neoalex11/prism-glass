import {
  App,
  Modal,
  Notice,
  Platform,
  PluginSettingTab,
  SettingDefinitionItem,
  SettingGroupItem,
} from "obsidian";
import { t } from "./i18n";
import type PrismGlassPlugin from "./main";
import {
  GLASS_PRESETS,
  resolveTypographyColors,
  TYPOGRAPHY_PRESETS,
} from "./palettes";
import {
  DEFAULT_SETTINGS,
  MacVibrancy,
  PrismGlassSettings,
  sanitizeSettings,
  TypographyColors,
  TypographyPresetId,
  WindowsMaterial,
} from "./types";

class ImportConfigModal extends Modal {
  private value = "";

  constructor(
    app: App,
    private readonly onImport: (jsonText: string) => Promise<void>
  ) {
    super(app);
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    this.setTitle(t("导入 PrismGlass 配置 (JSON)", "Import PrismGlass configuration (JSON)"));
    contentEl.createEl("p", {
      text: t(
        "粘贴之前导出的 JSON 配置文本，点击导入后立即生效。",
        "Paste previously exported JSON configuration below and click Import."
      ),
      cls: "setting-item-description",
    });

    const textarea = contentEl.createEl("textarea", {
      cls: "pg-import-textarea",
      attr: {
        rows: "10",
        placeholder: '{"glassPreset": "midnight-navy", ...}',
      },
    });
    textarea.addEventListener("input", () => {
      this.value = textarea.value;
    });

    const actions = contentEl.createDiv({ cls: "pg-modal-actions" });
    const cancelBtn = actions.createEl("button", {
      text: t("取消", "Cancel"),
    });
    cancelBtn.addEventListener("click", () => this.close());

    const importBtn = actions.createEl("button", {
      text: t("导入并应用", "Import & apply"),
      cls: "mod-cta",
    });
    importBtn.addEventListener("click", () => {
      void this.onImport(this.value).then(() => this.close());
    });
  }

  onClose(): void {
    this.contentEl.empty();
  }
}

const CUSTOM_TYPO_PREFIX = "customTypography.";

const COLOR_FIELDS: ReadonlyArray<{
  key: keyof TypographyColors;
  nameZh: string;
  nameEn: string;
}> = [
  { key: "folder", nameZh: "文件夹标题颜色", nameEn: "Folder title" },
  { key: "file", nameZh: "侧栏笔记标题颜色", nameEn: "Sidebar note title" },
  { key: "fileActive", nameZh: "当前选中笔记高亮色", nameEn: "Active note highlight" },
  { key: "noteTitle", nameZh: "笔记顶部大标题颜色", nameEn: "Inline note title" },
  { key: "h1", nameZh: "一级标题 (H1)", nameEn: "Heading 1 (H1)" },
  { key: "h2", nameZh: "二级标题 (H2)", nameEn: "Heading 2 (H2)" },
  { key: "h3", nameZh: "三级标题 (H3)", nameEn: "Heading 3 (H3)" },
  { key: "h4", nameZh: "四~六级标题 (H4–H6)", nameEn: "Headings 4–6 (H4–H6)" },
  { key: "body", nameZh: "正文文字颜色", nameEn: "Body text" },
  { key: "bold", nameZh: "加粗强调颜色", nameEn: "Bold emphasis" },
  { key: "italic", nameZh: "斜体颜色", nameEn: "Italic text" },
  { key: "link", nameZh: "链接颜色", nameEn: "Link color" },
  { key: "code", nameZh: "行内代码颜色", nameEn: "Inline code" },
];

export class PrismGlassSettingTab extends PluginSettingTab {
  private statusBadgeEl: HTMLElement | null = null;
  private glassGridEl: HTMLElement | null = null;
  private previewContainer: HTMLElement | null = null;
  private typoGridEl: HTMLElement | null = null;

  constructor(app: App, private readonly plugin: PrismGlassPlugin) {
    super(app, plugin);
    this.icon = "sparkles";
  }

  hide(): void {
    this.statusBadgeEl = null;
    this.glassGridEl = null;
    this.previewContainer = null;
    this.typoGridEl = null;
  }

  getControlValue(key: string): unknown {
    const settings = this.plugin.settings;
    if (key.startsWith(CUSTOM_TYPO_PREFIX)) {
      const subKey = key.slice(CUSTOM_TYPO_PREFIX.length) as keyof TypographyColors;
      return settings.customTypography[subKey];
    }
    return settings[key as keyof PrismGlassSettings];
  }

  async setControlValue(key: string, value: unknown): Promise<void> {
    const settings = this.plugin.settings;

    if (key.startsWith(CUSTOM_TYPO_PREFIX)) {
      const subKey = key.slice(CUSTOM_TYPO_PREFIX.length) as keyof TypographyColors;
      settings.customTypography[subKey] = String(value);
      await this.plugin.saveAndApply();
      this.refreshPreview();
      this.refreshTypoGrid();
      return;
    }

    switch (key) {
      case "enabled":
        settings.enabled = Boolean(value);
        await this.plugin.saveAndApply();
        this.refreshStatusBadge();
        return;
      case "syncObsidianTheme": {
        const next = Boolean(value);
        settings.syncObsidianTheme = next;
        await this.plugin.saveAndApply(next);
        this.refreshAllCustomViews();
        return;
      }
      case "customBaseColor":
        settings.customBaseColor = String(value);
        await this.plugin.saveAndApply(true);
        this.refreshAllCustomViews();
        return;
      case "customGlowColor":
        settings.customGlowColor = String(value);
        await this.plugin.saveAndApply();
        this.refreshAllCustomViews();
        return;
      case "glowStrength":
        settings.glowStrength = Number(value);
        await this.plugin.saveAndApply();
        return;
      case "sheenStrength":
        settings.sheenStrength = Number(value);
        await this.plugin.saveAndApply();
        return;
      case "ambientShimmer":
        settings.ambientShimmer = Boolean(value);
        await this.plugin.saveAndApply();
        return;
      case "glowBlur":
        settings.glowBlur = Number(value);
        await this.plugin.saveAndApply();
        return;
      case "backdropOpacity":
        settings.backdropOpacity = Number(value);
        await this.plugin.saveAndApply();
        return;
      case "surfaceBlur":
        settings.surfaceBlur = Number(value);
        await this.plugin.saveAndApply();
        return;
      case "surfaceOpacity":
        settings.surfaceOpacity = Number(value);
        await this.plugin.saveAndApply();
        return;
      case "grainOpacity":
        settings.grainOpacity = Number(value);
        await this.plugin.saveAndApply();
        return;
      case "windowsMaterial":
        settings.windowsMaterial = value as WindowsMaterial;
        await this.plugin.saveAndApply();
        this.refreshStatusBadge();
        return;
      case "macVibrancy":
        settings.macVibrancy = value as MacVibrancy;
        await this.plugin.saveAndApply();
        this.refreshStatusBadge();
        return;
      case "typographyEnabled":
        settings.typographyEnabled = Boolean(value);
        await this.plugin.saveAndApply();
        this.refreshDomState();
        return;
      case "folderBold":
        settings.folderBold = Boolean(value);
        await this.plugin.saveAndApply();
        return;
      case "dimHeadingHash":
        settings.dimHeadingHash = Boolean(value);
        await this.plugin.saveAndApply();
        return;
      case "codePill":
        settings.codePill = Boolean(value);
        await this.plugin.saveAndApply();
        return;
      case "floatingGlassChrome":
        settings.floatingGlassChrome = Boolean(value);
        await this.plugin.saveAndApply();
        return;
      case "autoHideRibbon":
        settings.autoHideRibbon = Boolean(value);
        await this.plugin.saveAndApply();
        return;
      case "showRibbonButton":
        settings.showRibbonButton = Boolean(value);
        await this.plugin.saveAndApply();
        this.plugin.refreshRibbonIcon();
        return;
      default:
        await this.plugin.saveAndApply();
    }
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    const windowMaterialItems: SettingGroupItem[] = Platform.isWin
      ? [
          {
            name: t("Windows 11 窗口材质", "Windows 11 backdrop material"),
            desc: t(
              "Acrylic（亚克力）可实时透出模糊桌面与背后窗口；Mica（云母）仅采样壁纸色调更克制。需开启 Windows 系统「透明效果」并使用隐藏/Obsidian 窗口边框。",
              "Acrylic blurs live content behind Obsidian; Mica samples wallpaper subtly. Requires Windows Transparency effects enabled and Hidden or Obsidian frame."
            ),
            control: {
              type: "dropdown",
              key: "windowsMaterial",
              options: {
                acrylic: t(
                  "Acrylic（亚克力毛玻璃 · 推荐）",
                  "Acrylic (frosted glass · recommended)"
                ),
                mica: t("Mica（云母柔和质感）", "Mica (subtle wallpaper tint)"),
                tabbed: t("Mica Alt（深层云母）", "Mica Alt (tabbed)"),
                none: t("关闭系统透明", "None (disable)"),
              },
            },
          },
        ]
      : Platform.isMacOS
        ? [
            {
              name: t("macOS 窗口 Vibrancy 材质", "macOS window vibrancy"),
              desc: t(
                "调用 macOS 原生窗口毛玻璃，推荐 Under Window 或 Sidebar。",
                "Applies native macOS window vibrancy (Under window or Sidebar recommended)."
              ),
              control: {
                type: "dropdown",
                key: "macVibrancy",
                options: {
                  "under-window": "Under window (recommended)",
                  sidebar: "Sidebar",
                  window: "Window",
                  hud: "HUD",
                  popover: "Popover",
                  menu: "Menu",
                  header: "Header",
                  content: "Content",
                  none: t("关闭", "None"),
                },
              },
            },
          ]
        : [
            {
              name: t("桌面端专属能力", "Desktop-only translucency"),
              desc: t(
                "当前平台不支持 Electron 原生窗口透明，应用内磨砂玻璃与字体层级配色仍完整可用。",
                "Native OS window translucency is available on Windows 11 and macOS desktop. In-app frosted glass and typography hierarchy remain fully active."
              ),
              searchable: false,
            },
          ];

    const customColorItems: SettingGroupItem[] = COLOR_FIELDS.map((field) => ({
      name: t(field.nameZh, field.nameEn),
      visible: () =>
        this.plugin.settings.typographyEnabled &&
        this.plugin.settings.typographyPreset === "custom",
      control: {
        type: "color",
        key: `${CUSTOM_TYPO_PREFIX}${field.key}`,
      },
    }));

    return [
      // Status header + Master switches
      {
        type: "group",
        cls: "pg-settings-root",
        items: [
          {
            name: "",
            searchable: false,
            render: (setting) => {
              setting.settingEl.empty();
              setting.settingEl.addClass("pg-custom-row-flush");
              const header = setting.settingEl.createDiv({ cls: "pg-settings-header" });
              const titleWrap = header.createDiv({ cls: "pg-settings-title-wrap" });
              titleWrap.createSpan({
                text: t("光学磨砂与字体层级控制台", "Optical glass & typography studio"),
                cls: "pg-settings-subtitle",
              });
              titleWrap.createSpan({
                text: `v${this.plugin.manifest.version}`,
                cls: "pg-version-tag",
              });
              this.statusBadgeEl = header.createSpan({ cls: "pg-status-badge" });
              this.refreshStatusBadge();
            },
          },
          {
            name: t("启用 PrismGlass", "Enable PrismGlass"),
            desc: t(
              "总开关：关闭后立即还原 Obsidian 默认界面与窗口材质，不留任何样式残留。",
              "Master toggle. Disabling immediately restores Obsidian's default appearance and window material."
            ),
            control: { type: "toggle", key: "enabled" },
          },
          {
            name: t("自动同步 Obsidian 深浅模式", "Auto-sync Obsidian dark/light mode"),
            desc: t(
              "选择深色或浅色背景预设（或更改自定义底色明暗）时，自动把 Obsidian 系统外观同步切到深色或浅色模式。",
              "Automatically switches Obsidian's base theme between Dark and Light whenever you select a dark or light glass preset."
            ),
            control: { type: "toggle", key: "syncObsidianTheme" },
          },
        ],
      },

      // Section 1: Frosted Glass Backdrop & Ambient Glow
      {
        type: "group",
        heading: t("背景毛玻璃配色", "Frosted glass backdrop"),
        items: [
          {
            name: t("磨砂背景主题预设", "Glass backdrop presets"),
            searchable: false,
            render: (setting) => {
              setting.settingEl.empty();
              setting.settingEl.addClass("pg-custom-row");
              this.glassGridEl = setting.settingEl.createDiv({ cls: "pg-swatch-grid" });
              this.refreshGlassGrid();
            },
          },
          {
            name: t("自定义底色", "Custom base color"),
            desc: t(
              "背景玻璃的主基底色调（开启明暗同步后，选浅色/深色底会自动切换 Obsidian 外观）。",
              "Primary backdrop base color. Automatically syncs Obsidian Light/Dark mode when enabled."
            ),
            visible: () => this.plugin.settings.glassPreset === "custom",
            control: { type: "color", key: "customBaseColor" },
          },
          {
            name: t("自定义氛围光色", "Custom ambient glow color"),
            desc: t(
              "HSL 光学算法会自动按你选的色相派生明暗有致的 4 层同色系柔光与棱镜炫光。",
              "HSL optical derivation generates 4 luminous single-hue ambient pools plus a matching prism sheen."
            ),
            visible: () => this.plugin.settings.glassPreset === "custom",
            control: { type: "color", key: "customGlowColor" },
          },
          {
            name: t("柔光氛围浓度", "Ambient glow intensity"),
            desc: t(
              "控制背景四周同色系漫射光晕的明暗层次（0 = 关闭光晕，推荐 0.60 ~ 0.85）。",
              "Controls luminous single-hue ambient light pools (0 = off, 0.60–0.85 recommended)."
            ),
            control: { type: "slider", key: "glowStrength", min: 0, max: 1, step: 0.05 },
          },
          {
            name: t("棱镜炫光光泽度", "Prism optical sheen"),
            desc: t(
              "控制斜向玻璃折光光带与顶部天光高光的强弱，让毛玻璃更有立体光感（0 = 关闭，推荐 0.45 ~ 0.75）。",
              "Controls diagonal glass prism reflection bands and top skylight caustic sheen (0 = off, 0.45–0.75 recommended)."
            ),
            control: { type: "slider", key: "sheenStrength", min: 0, max: 1, step: 0.05 },
          },
          {
            name: t("缓慢呼吸流光动画", "Subtle breathing shimmer"),
            desc: t(
              "让背景柔光以 24 秒极慢节奏微微漂移，像真实光线穿过玻璃（纯 GPU 合成，低占用）。",
              "Ultra-gentle 24s optical drift of the ambient glass glow (GPU-composited, respects reduced motion)."
            ),
            visible: () => Platform.isDesktopApp,
            control: { type: "toggle", key: "ambientShimmer" },
          },
          {
            name: t("柔光模糊半径 (px)", "Ambient blur radius (px)"),
            desc: t("数值越大，背景光晕过渡越柔和细腻。", "Larger values produce softer gradient diffusion."),
            visible: () => Platform.isDesktopApp,
            control: { type: "slider", key: "glowBlur", min: 0, max: 120, step: 4 },
          },
          {
            name: t("背景层不透明度（配合窗口透视）", "Backdrop tint opacity (desktop see-through)"),
            desc: t(
              "开启系统窗口材质（Acrylic / Vibrancy）后生效：0 为完全透出模糊桌面，0.30 ~ 0.75 为半透叠加当前色调，1 为完全不透。",
              "Active with OS window material: 0 shows pure frosted desktop, 0.30–0.75 blends your glass tint, 1 is fully opaque."
            ),
            visible: () => Platform.isDesktopApp,
            control: { type: "slider", key: "backdropOpacity", min: 0, max: 1, step: 0.02 },
          },
          {
            name: t("浮层玻璃模糊度 (px)", "Frosted overlay blur (px)"),
            desc: t(
              "控制弹窗、命令面板、右键菜单与激活标签页的毛玻璃模糊半径。",
              "Blur radius for modals, command palette, menus, and active glass tabs."
            ),
            control: { type: "slider", key: "surfaceBlur", min: 6, max: 48, step: 2 },
          },
          {
            name: t("浮层玻璃不透明度", "Frosted overlay opacity"),
            desc: t(
              "控制弹窗、菜单和悬浮预览层的磨砂底色浓淡（推荐 0.70 ~ 0.85）。",
              "Controls frosted backdrop density on modals, menus, and popovers (0.70–0.85 recommended)."
            ),
            control: { type: "slider", key: "surfaceOpacity", min: 0.2, max: 0.96, step: 0.02 },
          },
          {
            name: t("细腻磨砂颗粒感", "Fine frosted grain"),
            desc: t("模拟 macOS 玻璃微纹理（0 为关闭）。", "Subtle tactile frosted glass texture (0 to disable)."),
            control: { type: "slider", key: "grainOpacity", min: 0, max: 0.08, step: 0.005 },
          },
        ],
      },

      // Section 2: Native OS Window Material
      {
        type: "group",
        heading: t("系统原生窗口材质（桌面端）", "Native OS window material (desktop)"),
        items: windowMaterialItems,
      },

      // Section 3: Typography Color Hierarchy
      {
        type: "group",
        heading: t("字体层级配色系统", "Typography color hierarchy"),
        items: [
          {
            name: t("启用字体层级分色", "Enable typography hierarchy colors"),
            desc: t(
              "清晰区分文件夹标题、侧栏笔记标题、当前笔记大标题、H1~H6 标题、正文、加粗、链接与行内代码。",
              "Visually distinguishes folders, sidebar notes, inline note titles, H1–H6 headings, body text, bold, links, and inline code."
            ),
            control: { type: "toggle", key: "typographyEnabled" },
          },
          {
            name: t("字体配色实时预览", "Typography live preview"),
            searchable: false,
            visible: () => this.plugin.settings.typographyEnabled,
            render: (setting) => {
              setting.settingEl.empty();
              setting.settingEl.addClass("pg-custom-row");
              this.previewContainer = setting.settingEl.createDiv({ cls: "pg-typo-preview" });
              this.refreshPreview();
            },
          },
          {
            name: t("字体配色预设", "Typography presets"),
            searchable: false,
            visible: () => this.plugin.settings.typographyEnabled,
            render: (setting) => {
              setting.settingEl.empty();
              setting.settingEl.addClass("pg-custom-row");
              this.typoGridEl = setting.settingEl.createDiv({ cls: "pg-typo-grid" });
              this.refreshTypoGrid();
            },
          },
          {
            name: t("从预设复制颜色作为起点", "Clone from a preset"),
            desc: t(
              "先复制一套精选主题到自定义颜色，再只修改你关心的 1~2 项。",
              "Copy any built-in theme into your custom colors so you only tweak what you want."
            ),
            visible: () =>
              this.plugin.settings.typographyEnabled &&
              this.plugin.settings.typographyPreset === "custom",
            render: (setting) => {
              let cloneSource: TypographyPresetId = "starlight";
              setting
                .addDropdown((dd) => {
                  for (const p of TYPOGRAPHY_PRESETS) {
                    dd.addOption(p.id, t(p.labelZh, p.labelEn));
                  }
                  dd.setValue(cloneSource).onChange((val) => {
                    cloneSource = val as TypographyPresetId;
                  });
                })
                .addButton((btn) =>
                  btn.setButtonText(t("复制到自定义", "Clone")).onClick(async () => {
                    const isDark = this.plugin.styleEngine.isDarkMode();
                    const src =
                      TYPOGRAPHY_PRESETS.find((p) => p.id === cloneSource) ?? TYPOGRAPHY_PRESETS[0];
                    this.plugin.settings.customTypography = { ...(isDark ? src.dark : src.light) };
                    await this.plugin.saveAndApply();
                    this.update();
                    new Notice(t("已复制到自定义配色", "Cloned preset into custom colors"));
                  })
                );
            },
          },
          ...customColorItems,
        ],
      },

      // Section 4: Visual & Chrome Polish
      {
        type: "group",
        heading: t("界面与排版细节", "UI & typography polish"),
        items: [
          {
            name: t("文件夹标题加粗醒目", "Bold folder titles"),
            desc: t(
              "侧边栏文件夹标题略粗于普通笔记，目录层级一目了然。",
              "Slightly bolder font weight for folders in file explorer."
            ),
            control: { type: "toggle", key: "folderBold" },
          },
          {
            name: t("弱化编辑模式下的标题 # 号", "Dim markdown # heading hashes"),
            desc: t(
              "降低实时预览与源码模式中 ### 符号透明度，标题文字更干净。",
              "Softens ### symbols in live preview and source mode."
            ),
            control: { type: "toggle", key: "dimHeadingHash" },
          },
          {
            name: t("行内代码柔和微胶囊", "Tinted inline code pill"),
            desc: t(
              "为正文中的行内代码增加圆角微底色，提高技术笔记扫读效率。",
              "Adds a subtle rounded tinted backdrop to inline code spans."
            ),
            control: { type: "toggle", key: "codePill" },
          },
          {
            name: t("macOS 玻璃浮层与高光边线", "macOS frosted overlays & specular rims"),
            desc: t(
              "为弹窗、命令面板、右键菜单、激活标签页和侧栏悬停项添加磨砂玻璃与 0.5px 顶部高光。",
              "Applies frosted backdrop blur and subtle top specular rims to modals, menus, popovers, and active tabs."
            ),
            control: { type: "toggle", key: "floatingGlassChrome" },
          },
          {
            name: t("自动隐藏最左侧工具栏", "Auto-hide left ribbon"),
            desc: t(
              "平时收起最左侧窄图标栏，鼠标靠近窗口左边缘时丝滑展开。",
              "Collapses the left ribbon until your pointer approaches the left edge."
            ),
            visible: () => Platform.isDesktopApp,
            control: { type: "toggle", key: "autoHideRibbon" },
          },
          {
            name: t("在左侧栏显示 PrismGlass 快捷图标", "Show ribbon shortcut icon"),
            desc: t(
              "点击图标即可一键直达 PrismGlass 设置面板。",
              "Adds a ribbon button to open PrismGlass settings quickly."
            ),
            control: { type: "toggle", key: "showRibbonButton" },
          },
        ],
      },

      // Section 5: Share / Backup & Reset
      {
        type: "group",
        heading: t("配置导出 / 导入与重置", "Export, import & reset"),
        items: [
          {
            name: t("导出 / 导入配色方案 (JSON)", "Share configuration (JSON)"),
            desc: t(
              "复制当前玻璃与字体配置用于备份或分享给他人，或导入他人的 JSON 方案。",
              "Copy your current glass & typography setup as JSON, or import a shared preset."
            ),
            render: (setting) => {
              setting
                .addButton((btn) =>
                  btn.setButtonText(t("复制配置 JSON", "Copy JSON")).onClick(async () => {
                    const text = JSON.stringify(this.plugin.settings, null, 2);
                    try {
                      await navigator.clipboard.writeText(text);
                      new Notice(
                        t("已复制 PrismGlass 配置到剪贴板", "PrismGlass configuration copied to clipboard")
                      );
                    } catch {
                      new Notice(
                        t("剪贴板写入失败，请手动查看 data.json", "Could not access clipboard")
                      );
                    }
                  })
                )
                .addButton((btn) =>
                  btn.setButtonText(t("导入 JSON", "Import JSON")).onClick(() => {
                    new ImportConfigModal(this.app, async (raw) => {
                      try {
                        const parsed: unknown = JSON.parse(raw);
                        this.plugin.settings = sanitizeSettings(parsed);
                        await this.plugin.saveAndApply(true);
                        this.plugin.refreshRibbonIcon();
                        this.update();
                        new Notice(t("已成功导入并应用配置", "Configuration imported and applied"));
                      } catch {
                        new Notice(t("JSON 格式无效，请检查后重试", "Invalid JSON format"));
                      }
                    }).open();
                  })
                );
            },
          },
          {
            name: t("恢复默认设置", "Reset to defaults"),
            desc: t(
              "将所有毛玻璃与字体配色参数恢复为初始默认值。",
              "Restores all PrismGlass settings to factory defaults."
            ),
            render: (setting) => {
              setting.addButton((btn) =>
                btn
                  .setButtonText(t("恢复默认", "Reset"))
                  .setClass("mod-warning")
                  .onClick(async () => {
                    this.plugin.settings = sanitizeSettings(DEFAULT_SETTINGS);
                    await this.plugin.saveAndApply(true);
                    this.plugin.refreshRibbonIcon();
                    this.update();
                    new Notice(t("PrismGlass 已恢复默认设置", "PrismGlass settings reset to defaults"));
                  })
              );
            },
          },
        ],
      },
    ];
  }

  private refreshAllCustomViews(): void {
    this.refreshStatusBadge();
    this.refreshGlassGrid();
    this.refreshPreview();
    this.refreshTypoGrid();
  }

  private refreshStatusBadge(): void {
    if (!this.statusBadgeEl) return;
    const settings = this.plugin.settings;
    const matStatus = this.plugin.windowMaterial.getStatus();
    const badgeText = !settings.enabled
      ? t("已暂停", "Paused")
      : matStatus.supported && matStatus.activeMaterial !== "none"
        ? t(
            `系统窗口材质: ${matStatus.activeMaterial}`,
            `Window material: ${matStatus.activeMaterial}`
          )
        : t("纯应用内毛玻璃模式", "In-app frosted glass mode");

    this.statusBadgeEl.setText(badgeText);
    this.statusBadgeEl.toggleClass(
      "is-active",
      settings.enabled && matStatus.activeMaterial !== "none"
    );
  }

  private refreshGlassGrid(): void {
    if (!this.glassGridEl) return;
    const glassGrid = this.glassGridEl;
    glassGrid.empty();
    const settings = this.plugin.settings;

    for (const preset of GLASS_PRESETS) {
      const card = glassGrid.createDiv({
        cls: `pg-swatch-card ${settings.glassPreset === preset.id ? "is-selected" : ""}`,
        attr: { role: "button", tabindex: "0" },
      });

      const preview = card.createDiv({ cls: "pg-swatch-preview" });
      const bgCss =
        preset.id === "custom"
          ? `linear-gradient(128deg, transparent 28%, rgba(255,255,255,0.22) 42%, transparent 56%), radial-gradient(circle at 22% 22%, ${settings.customGlowColor}, ${settings.customBaseColor} 78%)`
          : preset.id === "auto"
            ? "linear-gradient(135deg, #12151c 0%, #475874 48%, #c8d8f0 52%, #edf1f7 100%)"
            : `linear-gradient(128deg, transparent 26%, color-mix(in srgb, ${preset.swatch[2]} 32%, transparent) 42%, transparent 58%), radial-gradient(circle at 22% 20%, ${preset.swatch[1]}, ${preset.swatch[0]} 78%)`;
      preview.setCssProps({ "--pg-swatch-bg": bgCss });

      const accentDot = preview.createSpan({ cls: "pg-swatch-dot" });
      accentDot.setCssProps({
        "--pg-dot-bg": preset.id === "custom" ? settings.customGlowColor : preset.swatch[2],
      });

      const labelRow = card.createDiv({ cls: "pg-swatch-label-row" });
      labelRow.createSpan({
        text: t(preset.labelZh, preset.labelEn),
        cls: "pg-swatch-label",
      });
      if (preset.mode === "dark" || preset.mode === "light") {
        labelRow.createSpan({
          text: preset.mode === "dark" ? t("深", "D") : t("浅", "L"),
          cls: `pg-mode-pill is-${preset.mode}`,
        });
      }

      const selectPreset = async () => {
        settings.glassPreset = preset.id;
        if (preset.recommendedTypography) {
          settings.typographyPreset = preset.recommendedTypography;
        }
        await this.plugin.saveAndApply(true);
        this.refreshAllCustomViews();
        this.refreshDomState();
      };
      card.addEventListener("click", () => {
        void selectPreset();
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          void selectPreset();
        }
      });
    }
  }

  private refreshTypoGrid(): void {
    if (!this.typoGridEl) return;
    const typoGrid = this.typoGridEl;
    typoGrid.empty();
    const settings = this.plugin.settings;
    const isDark = this.plugin.styleEngine.isDarkMode();

    for (const preset of TYPOGRAPHY_PRESETS) {
      const colors = isDark ? preset.dark : preset.light;
      const card = typoGrid.createDiv({
        cls: `pg-typo-card ${settings.typographyPreset === preset.id ? "is-selected" : ""}`,
        attr: { role: "button", tabindex: "0" },
      });

      const topRow = card.createDiv({ cls: "pg-typo-card-top" });
      topRow.createSpan({
        text: t(preset.labelZh, preset.labelEn),
        cls: "pg-typo-card-title",
      });

      const dots = topRow.createDiv({ cls: "pg-typo-dots" });
      for (const hex of [colors.folder, colors.h1, colors.h2, colors.h3, colors.bold]) {
        const dot = dots.createSpan({ cls: "pg-typo-dot" });
        dot.setCssProps({ "--pg-dot-bg": hex });
      }

      card.createDiv({
        text: t(preset.descZh, preset.descEn),
        cls: "pg-typo-card-desc",
      });

      const chooseTypo = async () => {
        settings.typographyPreset = preset.id;
        await this.plugin.saveAndApply();
        this.refreshTypoGrid();
        this.refreshPreview();
        this.refreshDomState();
      };
      card.addEventListener("click", () => {
        void chooseTypo();
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          void chooseTypo();
        }
      });
    }

    // Custom typography card
    const customCard = typoGrid.createDiv({
      cls: `pg-typo-card ${settings.typographyPreset === "custom" ? "is-selected" : ""}`,
      attr: { role: "button", tabindex: "0" },
    });
    const customTop = customCard.createDiv({ cls: "pg-typo-card-top" });
    customTop.createSpan({
      text: t("自定义配色", "Custom colors"),
      cls: "pg-typo-card-title",
    });
    const customDots = customTop.createDiv({ cls: "pg-typo-dots" });
    for (const hex of [
      settings.customTypography.folder,
      settings.customTypography.h1,
      settings.customTypography.h2,
      settings.customTypography.h3,
      settings.customTypography.bold,
    ]) {
      const dot = customDots.createSpan({ cls: "pg-typo-dot" });
      dot.setCssProps({ "--pg-dot-bg": hex });
    }
    customCard.createDiv({
      text: t(
        "展开 13 项逐级颜色取色器，支持从预设一键复制微调",
        "Full 13-role color pickers with one-click clone from any preset"
      ),
      cls: "pg-typo-card-desc",
    });
    const selectCustomTypo = async () => {
      settings.typographyPreset = "custom";
      await this.plugin.saveAndApply();
      this.refreshTypoGrid();
      this.refreshPreview();
      this.refreshDomState();
    };
    customCard.addEventListener("click", () => {
      void selectCustomTypo();
    });
    customCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        void selectCustomTypo();
      }
    });
  }

  private refreshPreview(): void {
    if (!this.previewContainer) return;
    const container = this.previewContainer;
    container.empty();

    const isDark = this.plugin.styleEngine.isDarkMode();
    const colors = resolveTypographyColors(
      this.plugin.settings.typographyPreset,
      this.plugin.settings.customTypography,
      isDark
    );

    container.setCssProps({
      "--pg-pv-folder": colors.folder,
      "--pg-pv-file": colors.file,
      "--pg-pv-file-active": colors.fileActive,
      "--pg-pv-title": colors.noteTitle,
      "--pg-pv-h1": colors.h1,
      "--pg-pv-h2": colors.h2,
      "--pg-pv-h3": colors.h3,
      "--pg-pv-body": colors.body,
      "--pg-pv-bold": colors.bold,
      "--pg-pv-code": colors.code,
      "--pg-pv-link": colors.link,
    });

    const sidebar = container.createDiv({ cls: "pg-preview-sidebar" });
    sidebar.createDiv({
      cls: "pg-preview-folder",
      text: t("▸ 嵌入式与机器人", "▸ Engineering Notes"),
    });
    sidebar.createDiv({
      cls: "pg-preview-file is-active",
      text: t("  视觉架构设计.md", "  Architecture.md"),
    });
    sidebar.createDiv({
      cls: "pg-preview-file",
      text: t("  实验记录.md", "  Lab Journal.md"),
    });

    const doc = container.createDiv({ cls: "pg-preview-doc" });
    doc.createDiv({
      cls: "pg-preview-title",
      text: t("笔记大标题 · PrismGlass", "Note Title · PrismGlass"),
    });
    doc.createDiv({
      cls: "pg-preview-h1",
      text: t("H1 一级章节标题", "H1 Primary Section"),
    });
    doc.createDiv({
      cls: "pg-preview-h2",
      text: t("H2 二级子标题", "H2 Subsection Heading"),
    });
    doc.createDiv({
      cls: "pg-preview-h3",
      text: t("H3 三级要点标题", "H3 Detail Heading"),
    });

    const bodyLine = doc.createDiv({ cls: "pg-preview-body" });
    bodyLine.createSpan({ text: t("正文清晰柔和，", "Calm readable body with ") });
    bodyLine.createSpan({
      text: t("加粗重点", "bold focus"),
      cls: "pg-preview-bold",
    });
    bodyLine.createSpan({ text: " · " });
    bodyLine.createSpan({
      text: "inline_code()",
      cls: "pg-preview-code",
    });
    bodyLine.createSpan({ text: " · " });
    bodyLine.createSpan({
      text: t("双向链接", "[[Wiki Link]]"),
      cls: "pg-preview-link",
    });
  }
}
