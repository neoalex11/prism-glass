import { App, Modal, Notice, Platform, PluginSettingTab, Setting } from "obsidian";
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
    contentEl.createEl("h3", {
      text: t("导入 PrismGlass 配置 (JSON)", "Import PrismGlass configuration (JSON)"),
    });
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
    importBtn.addEventListener("click", async () => {
      await this.onImport(this.value);
      this.close();
    });
  }

  onClose(): void {
    this.contentEl.empty();
  }
}

export class PrismGlassSettingTab extends PluginSettingTab {
  private previewContainer: HTMLElement | null = null;

  constructor(app: App, private readonly plugin: PrismGlassPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass("pg-settings-root");

    const settings = this.plugin.settings;
    const isDark = this.plugin.styleEngine.isDarkMode();
    const matStatus = this.plugin.windowMaterial.getStatus();

    // Header banner
    const header = containerEl.createDiv({ cls: "pg-settings-header" });
    const titleWrap = header.createDiv({ cls: "pg-settings-title-wrap" });
    titleWrap.createEl("h2", { text: "PrismGlass" });
    titleWrap.createEl("span", {
      text: `v${this.plugin.manifest.version}`,
      cls: "pg-version-tag",
    });

    const badgeText = !settings.enabled
      ? t("已暂停", "Paused")
      : matStatus.supported && matStatus.activeMaterial !== "none"
        ? t(
            `系统窗口材质: ${matStatus.activeMaterial}`,
            `Window material: ${matStatus.activeMaterial}`
          )
        : t("纯应用内毛玻璃模式", "In-app frosted glass mode");

    header.createEl("span", {
      text: badgeText,
      cls: `pg-status-badge ${
        settings.enabled && matStatus.activeMaterial !== "none" ? "is-active" : ""
      }`,
    });

    // Master switch
    new Setting(containerEl)
      .setName(t("启用 PrismGlass", "Enable PrismGlass"))
      .setDesc(
        t(
          "总开关：关闭后立即还原 Obsidian 默认界面与窗口材质，不留任何样式残留。",
          "Master toggle. Disabling immediately restores Obsidian's default appearance and window material."
        )
      )
      .addToggle((toggle) =>
        toggle.setValue(settings.enabled).onChange(async (val) => {
          settings.enabled = val;
          await this.plugin.saveAndApply();
          this.display();
        })
      );

    new Setting(containerEl)
      .setName(t("自动同步 Obsidian 深浅模式", "Auto-sync Obsidian dark/light mode"))
      .setDesc(
        t(
          "选择深色或浅色背景预设（或更改自定义底色明暗）时，自动把 Obsidian 系统外观同步切到深色或浅色模式。",
          "Automatically switches Obsidian's base theme between Dark and Light whenever you select a dark or light glass preset."
        )
      )
      .addToggle((toggle) =>
        toggle.setValue(settings.syncObsidianTheme).onChange(async (val) => {
          settings.syncObsidianTheme = val;
          await this.plugin.saveAndApply(val);
          this.display();
        })
      );

    // =========================================================================
    // Section 1: Frosted Glass Backdrop & Ambient Glow
    // =========================================================================
    new Setting(containerEl)
      .setName(t("背景毛玻璃配色", "Frosted glass backdrop"))
      .setHeading();

    const glassGrid = containerEl.createDiv({ cls: "pg-swatch-grid" });
    for (const preset of GLASS_PRESETS) {
      const card = glassGrid.createDiv({
        cls: `pg-swatch-card ${settings.glassPreset === preset.id ? "is-selected" : ""}`,
        attr: { role: "button", tabindex: "0" },
      });

      const preview = card.createDiv({ cls: "pg-swatch-preview" });
      if (preset.id === "custom") {
        preview.style.background = `linear-gradient(128deg, transparent 28%, rgba(255,255,255,0.22) 42%, transparent 56%), radial-gradient(circle at 22% 22%, ${settings.customGlowColor}, ${settings.customBaseColor} 78%)`;
      } else if (preset.id === "auto") {
        preview.style.background = `linear-gradient(135deg, #12151c 0%, #475874 48%, #c8d8f0 52%, #edf1f7 100%)`;
      } else {
        preview.style.background = `linear-gradient(128deg, transparent 26%, color-mix(in srgb, ${preset.swatch[2]} 32%, transparent) 42%, transparent 58%), radial-gradient(circle at 22% 20%, ${preset.swatch[1]}, ${preset.swatch[0]} 78%)`;
      }

      const accentDot = preview.createSpan({ cls: "pg-swatch-dot" });
      accentDot.style.backgroundColor =
        preset.id === "custom" ? settings.customGlowColor : preset.swatch[2];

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
        await this.plugin.saveAndApply(true);
        this.display();
      };
      card.addEventListener("click", selectPreset);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          void selectPreset();
        }
      });
    }

    if (settings.glassPreset === "custom") {
      new Setting(containerEl)
        .setName(t("自定义底色", "Custom base color"))
        .setDesc(
          t(
            "背景玻璃的主基底色调（开启明暗同步后，选浅色/深色底会自动切换 Obsidian 外观）。",
            "Primary backdrop base color. Automatically syncs Obsidian Light/Dark mode when enabled."
          )
        )
        .addColorPicker((cp) =>
          cp.setValue(settings.customBaseColor).onChange(async (val) => {
            settings.customBaseColor = val;
            await this.plugin.saveAndApply(true);
            this.refreshPreview();
          })
        );

      new Setting(containerEl)
        .setName(t("自定义氛围光色", "Custom ambient glow color"))
        .setDesc(
          t(
            "HSL 光学算法会自动按你选的色相派生明暗有致的 4 层同色系柔光与棱镜炫光。",
            "HSL optical derivation generates 4 luminous single-hue ambient pools plus a matching prism sheen."
          )
        )
        .addColorPicker((cp) =>
          cp.setValue(settings.customGlowColor).onChange(async (val) => {
            settings.customGlowColor = val;
            await this.plugin.saveAndApply();
            this.refreshPreview();
          })
        );
    }

    new Setting(containerEl)
      .setName(t("柔光氛围浓度", "Ambient glow intensity"))
      .setDesc(
        t(
          "控制背景四周同色系漫射光晕的明暗层次（0 = 关闭光晕，推荐 0.60 ~ 0.85）。",
          "Controls luminous single-hue ambient light pools (0 = off, 0.60–0.85 recommended)."
        )
      )
      .addSlider((slider) =>
        slider
          .setLimits(0, 1, 0.05)
          .setValue(settings.glowStrength)
          .setDynamicTooltip()
          .onChange(async (val) => {
            settings.glowStrength = val;
            await this.plugin.saveAndApply();
          })
      );

    new Setting(containerEl)
      .setName(t("棱镜炫光光泽度", "Prism optical sheen"))
      .setDesc(
        t(
          "控制斜向玻璃折光光带与顶部天光高光的强弱，让毛玻璃更有立体光感（0 = 关闭，推荐 0.45 ~ 0.75）。",
          "Controls diagonal glass prism reflection bands and top skylight caustic sheen (0 = off, 0.45–0.75 recommended)."
        )
      )
      .addSlider((slider) =>
        slider
          .setLimits(0, 1, 0.05)
          .setValue(settings.sheenStrength)
          .setDynamicTooltip()
          .onChange(async (val) => {
            settings.sheenStrength = val;
            await this.plugin.saveAndApply();
          })
      );

    new Setting(containerEl)
      .setName(t("缓慢呼吸流光动画", "Subtle breathing shimmer"))
      .setDesc(
        t(
          "让背景柔光以 24 秒极慢节奏微微漂移，像真实光线穿过玻璃（纯 GPU 合成，低占用）。",
          "Ultra-gentle 24s optical drift of the ambient glass glow (GPU-composited, respects reduced motion)."
        )
      )
      .addToggle((toggle) =>
        toggle.setValue(settings.ambientShimmer).onChange(async (val) => {
          settings.ambientShimmer = val;
          await this.plugin.saveAndApply();
        })
      );

    new Setting(containerEl)
      .setName(t("柔光模糊半径 (px)", "Ambient blur radius (px)"))
      .setDesc(t("数值越大，背景光晕过渡越柔和细腻。", "Larger values produce softer gradient diffusion."))
      .addSlider((slider) =>
        slider
          .setLimits(0, 120, 4)
          .setValue(settings.glowBlur)
          .setDynamicTooltip()
          .onChange(async (val) => {
            settings.glowBlur = val;
            await this.plugin.saveAndApply();
          })
      );

    new Setting(containerEl)
      .setName(t("背景层不透明度（配合窗口透视）", "Backdrop tint opacity (desktop see-through)"))
      .setDesc(
        t(
          "开启系统窗口材质（Acrylic / Vibrancy）后生效：0 为完全透出模糊桌面，0.30 ~ 0.75 为半透叠加当前色调，1 为完全不透。",
          "Active with OS window material: 0 shows pure frosted desktop, 0.30–0.75 blends your glass tint, 1 is fully opaque."
        )
      )
      .addSlider((slider) =>
        slider
          .setLimits(0, 1, 0.02)
          .setValue(settings.backdropOpacity)
          .setDynamicTooltip()
          .onChange(async (val) => {
            settings.backdropOpacity = val;
            await this.plugin.saveAndApply();
          })
      );

    new Setting(containerEl)
      .setName(t("浮层玻璃模糊度 (px)", "Frosted overlay blur (px)"))
      .setDesc(
        t(
          "控制弹窗、命令面板、右键菜单与激活标签页的毛玻璃模糊半径。",
          "Blur radius for modals, command palette, menus, and active glass tabs."
        )
      )
      .addSlider((slider) =>
        slider
          .setLimits(6, 48, 2)
          .setValue(settings.surfaceBlur)
          .setDynamicTooltip()
          .onChange(async (val) => {
            settings.surfaceBlur = val;
            await this.plugin.saveAndApply();
          })
      );

    new Setting(containerEl)
      .setName(t("浮层玻璃不透明度", "Frosted overlay opacity"))
      .setDesc(
        t(
          "控制弹窗、菜单和悬浮预览层的磨砂底色浓淡（推荐 0.70 ~ 0.85）。",
          "Controls frosted backdrop density on modals, menus, and popovers (0.70–0.85 recommended)."
        )
      )
      .addSlider((slider) =>
        slider
          .setLimits(0.2, 0.96, 0.02)
          .setValue(settings.surfaceOpacity)
          .setDynamicTooltip()
          .onChange(async (val) => {
            settings.surfaceOpacity = val;
            await this.plugin.saveAndApply();
          })
      );

    new Setting(containerEl)
      .setName(t("细腻磨砂颗粒感", "Fine frosted grain"))
      .setDesc(t("模拟 macOS 玻璃微纹理（0 为关闭）。", "Subtle tactile frosted glass texture (0 to disable)."))
      .addSlider((slider) =>
        slider
          .setLimits(0, 0.08, 0.005)
          .setValue(settings.grainOpacity)
          .setDynamicTooltip()
          .onChange(async (val) => {
            settings.grainOpacity = val;
            await this.plugin.saveAndApply();
          })
      );

    // =========================================================================
    // Section 2: Native OS Window Material
    // =========================================================================
    new Setting(containerEl)
      .setName(t("系统原生窗口材质（桌面端）", "Native OS window material (Desktop)"))
      .setHeading();

    if (Platform.isWin) {
      new Setting(containerEl)
        .setName(t("Windows 11 窗口材质", "Windows 11 backdrop material"))
        .setDesc(
          t(
            "Acrylic（亚克力）可实时透出模糊桌面与背后窗口；Mica（云母）仅采样壁纸色调更克制。需开启 Windows 系统「透明效果」并使用隐藏/Obsidian 窗口边框。",
            "Acrylic blurs live content behind Obsidian; Mica samples wallpaper subtly. Requires Windows Transparency effects enabled and Hidden/Obsidian frame."
          )
        )
        .addDropdown((dd) =>
          dd
            .addOption("acrylic", t("Acrylic（亚克力毛玻璃 · 推荐）", "Acrylic (Frosted glass · recommended)"))
            .addOption("mica", t("Mica（云母柔和质感）", "Mica (Subtle wallpaper tint)"))
            .addOption("tabbed", t("Mica Alt（深层云母）", "Mica Alt (Tabbed)"))
            .addOption("none", t("关闭系统透明", "None (Disable)"))
            .setValue(settings.windowsMaterial)
            .onChange(async (val) => {
              settings.windowsMaterial = val as WindowsMaterial;
              await this.plugin.saveAndApply();
              this.display();
            })
        );
    } else if (Platform.isMacOS) {
      new Setting(containerEl)
        .setName(t("macOS 窗口 Vibrancy 材质", "macOS window vibrancy"))
        .setDesc(
          t(
            "调用 macOS 原生窗口毛玻璃，推荐 Under Window 或 Sidebar。",
            "Applies native macOS window vibrancy (Under Window or Sidebar recommended)."
          )
        )
        .addDropdown((dd) =>
          dd
            .addOption("under-window", "Under Window (Recommended)")
            .addOption("sidebar", "Sidebar")
            .addOption("window", "Window")
            .addOption("hud", "HUD")
            .addOption("popover", "Popover")
            .addOption("menu", "Menu")
            .addOption("header", "Header")
            .addOption("content", "Content")
            .addOption("none", t("关闭", "None"))
            .setValue(settings.macVibrancy)
            .onChange(async (val) => {
              settings.macVibrancy = val as MacVibrancy;
              await this.plugin.saveAndApply();
              this.display();
            })
        );
    } else {
      containerEl.createEl("p", {
        text: t(
          "当前平台不支持 Electron 原生窗口透明，应用内磨砂玻璃与字体层级配色仍完整可用。",
          "Native OS window translucency is available on Windows 11 and macOS desktop. In-app frosted glass and typography hierarchy remain fully active."
        ),
        cls: "setting-item-description",
      });
    }

    // =========================================================================
    // Section 3: Typography Color Hierarchy
    // =========================================================================
    new Setting(containerEl)
      .setName(t("字体层级配色系统", "Typography color hierarchy"))
      .setHeading();

    new Setting(containerEl)
      .setName(t("启用字体层级分色", "Enable typography hierarchy colors"))
      .setDesc(
        t(
          "清晰区分文件夹标题、侧栏笔记标题、当前笔记大标题、H1~H6 标题、正文、加粗、链接与行内代码。",
          "Visually distinguishes folders, sidebar notes, inline note titles, H1–H6 headings, body text, bold, links, and inline code."
        )
      )
      .addToggle((toggle) =>
        toggle.setValue(settings.typographyEnabled).onChange(async (val) => {
          settings.typographyEnabled = val;
          await this.plugin.saveAndApply();
          this.display();
        })
      );

    if (settings.typographyEnabled) {
      // Live typography preview box
      this.previewContainer = containerEl.createDiv({ cls: "pg-typo-preview" });
      this.refreshPreview();

      // Visual preset cards for typography
      const typoGrid = containerEl.createDiv({ cls: "pg-typo-grid" });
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
          dot.style.backgroundColor = hex;
        }

        card.createDiv({
          text: t(preset.descZh, preset.descEn),
          cls: "pg-typo-card-desc",
        });

        const chooseTypo = async () => {
          settings.typographyPreset = preset.id;
          await this.plugin.saveAndApply();
          this.display();
        };
        card.addEventListener("click", chooseTypo);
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
        text: t("自定义配色", "Custom Colors"),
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
        dot.style.backgroundColor = hex;
      }
      customCard.createDiv({
        text: t("展开 13 项逐级颜色取色器，支持从预设一键复制微调", "Full 13-role color pickers with one-click clone from any preset"),
        cls: "pg-typo-card-desc",
      });
      const selectCustomTypo = async () => {
        settings.typographyPreset = "custom";
        await this.plugin.saveAndApply();
        this.display();
      };
      customCard.addEventListener("click", selectCustomTypo);
      customCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          void selectCustomTypo();
        }
      });

      // Custom typography pickers
      if (settings.typographyPreset === "custom") {
        let cloneSource: TypographyPresetId = "starlight";
        new Setting(containerEl)
          .setName(t("从预设复制颜色作为起点", "Clone from a preset"))
          .setDesc(
            t(
              "先复制一套精选主题到自定义颜色，再只修改你关心的 1~2 项。",
              "Copy any built-in theme into your custom colors so you only tweak what you want."
            )
          )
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
              const src =
                TYPOGRAPHY_PRESETS.find((p) => p.id === cloneSource) ?? TYPOGRAPHY_PRESETS[0];
              settings.customTypography = { ...(isDark ? src.dark : src.light) };
              await this.plugin.saveAndApply();
              this.display();
              new Notice(t("已复制到自定义配色", "Cloned preset into custom colors"));
            })
          );

        const colorFields: Array<{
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

        for (const field of colorFields) {
          new Setting(containerEl)
            .setName(t(field.nameZh, field.nameEn))
            .addColorPicker((cp) =>
              cp.setValue(settings.customTypography[field.key]).onChange(async (val) => {
                settings.customTypography[field.key] = val;
                await this.plugin.saveAndApply();
                this.refreshPreview();
              })
            );
        }
      }
    }

    // =========================================================================
    // Section 4: Visual & Chrome Polish
    // =========================================================================
    new Setting(containerEl)
      .setName(t("界面与排版细节", "UI & typography polish"))
      .setHeading();

    new Setting(containerEl)
      .setName(t("文件夹标题加粗醒目", "Bold folder titles"))
      .setDesc(t("侧边栏文件夹标题略粗于普通笔记，目录层级一目了然。", "Slightly bolder font weight for folders in file explorer."))
      .addToggle((toggle) =>
        toggle.setValue(settings.folderBold).onChange(async (val) => {
          settings.folderBold = val;
          await this.plugin.saveAndApply();
        })
      );

    new Setting(containerEl)
      .setName(t("弱化编辑模式下的标题 # 号", "Dim markdown # heading hashes"))
      .setDesc(t("降低实时预览与源码模式中 ### 符号透明度，标题文字更干净。", "Softens ### symbols in live preview and source mode."))
      .addToggle((toggle) =>
        toggle.setValue(settings.dimHeadingHash).onChange(async (val) => {
          settings.dimHeadingHash = val;
          await this.plugin.saveAndApply();
        })
      );

    new Setting(containerEl)
      .setName(t("行内代码柔和微胶囊", "Tinted inline code pill"))
      .setDesc(t("为正文中的行内代码增加圆角微底色，提高技术笔记扫读效率。", "Adds a subtle rounded tinted backdrop to inline code spans."))
      .addToggle((toggle) =>
        toggle.setValue(settings.codePill).onChange(async (val) => {
          settings.codePill = val;
          await this.plugin.saveAndApply();
        })
      );

    new Setting(containerEl)
      .setName(t("macOS 玻璃浮层与高光边线", "macOS frosted overlays & specular rims"))
      .setDesc(
        t(
          "为弹窗、命令面板、右键菜单、激活标签页和侧栏悬停项添加磨砂玻璃与 0.5px 顶部高光。",
          "Applies frosted backdrop blur and subtle top specular rims to modals, menus, popovers, and active tabs."
        )
      )
      .addToggle((toggle) =>
        toggle.setValue(settings.floatingGlassChrome).onChange(async (val) => {
          settings.floatingGlassChrome = val;
          await this.plugin.saveAndApply();
        })
      );

    new Setting(containerEl)
      .setName(t("自动隐藏最左侧工具栏", "Auto-hide left ribbon"))
      .setDesc(
        t(
          "平时收起最左侧窄图标栏，鼠标靠近窗口左边缘时丝滑展开。",
          "Collapses the left ribbon until your pointer approaches the left edge."
        )
      )
      .addToggle((toggle) =>
        toggle.setValue(settings.autoHideRibbon).onChange(async (val) => {
          settings.autoHideRibbon = val;
          await this.plugin.saveAndApply();
        })
      );

    new Setting(containerEl)
      .setName(t("在左侧栏显示 PrismGlass 快捷图标", "Show ribbon shortcut icon"))
      .setDesc(t("点击图标即可一键直达 PrismGlass 设置面板。", "Adds a ribbon button to open PrismGlass settings quickly."))
      .addToggle((toggle) =>
        toggle.setValue(settings.showRibbonButton).onChange(async (val) => {
          settings.showRibbonButton = val;
          await this.plugin.saveAndApply();
          this.plugin.refreshRibbonIcon();
        })
      );

    // =========================================================================
    // Section 5: Share / Backup & Reset
    // =========================================================================
    new Setting(containerEl)
      .setName(t("配置导出 / 导入与重置", "Export, import & reset"))
      .setHeading();

    new Setting(containerEl)
      .setName(t("导出 / 导入配色方案 (JSON)", "Share configuration (JSON)"))
      .setDesc(
        t(
          "复制当前玻璃与字体配置用于备份或分享给他人，或导入他人的 JSON 方案。",
          "Copy your current glass & typography setup as JSON, or import a shared preset."
        )
      )
      .addButton((btn) =>
        btn.setButtonText(t("复制配置 JSON", "Copy JSON")).onClick(async () => {
          const text = JSON.stringify(this.plugin.settings, null, 2);
          try {
            await navigator.clipboard.writeText(text);
            new Notice(t("已复制 PrismGlass 配置到剪贴板", "PrismGlass configuration copied to clipboard"));
          } catch {
            new Notice(t("剪贴板写入失败，请手动查看 data.json", "Could not access clipboard"));
          }
        })
      )
      .addButton((btn) =>
        btn.setButtonText(t("导入 JSON", "Import JSON")).onClick(() => {
          new ImportConfigModal(this.app, async (raw) => {
            try {
              const parsed = JSON.parse(raw);
              this.plugin.settings = sanitizeSettings(parsed);
              await this.plugin.saveAndApply(true);
              this.plugin.refreshRibbonIcon();
              this.display();
              new Notice(t("已成功导入并应用配置", "Configuration imported and applied"));
            } catch {
              new Notice(t("JSON 格式无效，请检查后重试", "Invalid JSON format"));
            }
          }).open();
        })
      );

    new Setting(containerEl)
      .setName(t("恢复默认设置", "Reset to defaults"))
      .setDesc(t("将所有毛玻璃与字体配色参数恢复为初始默认值。", "Restores all PrismGlass settings to factory defaults."))
      .addButton((btn) =>
        btn
          .setButtonText(t("恢复默认", "Reset"))
          .setWarning()
          .onClick(async () => {
            this.plugin.settings = sanitizeSettings(DEFAULT_SETTINGS);
            await this.plugin.saveAndApply();
            this.plugin.refreshRibbonIcon();
            this.display();
            new Notice(t("PrismGlass 已恢复默认设置", "PrismGlass settings reset to defaults"));
          })
      );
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

    // Sidebar preview
    const sidebar = container.createDiv({ cls: "pg-preview-sidebar" });
    const folderEl = sidebar.createDiv({ cls: "pg-preview-folder" });
    folderEl.setText(t("▸ 嵌入式与机器人", "▸ Engineering Notes"));
    folderEl.style.color = colors.folder;

    const file1 = sidebar.createDiv({ cls: "pg-preview-file is-active" });
    file1.setText(t("  视觉架构设计.md", "  Architecture.md"));
    file1.style.color = colors.fileActive;

    const file2 = sidebar.createDiv({ cls: "pg-preview-file" });
    file2.setText(t("  实验记录.md", "  Lab Journal.md"));
    file2.style.color = colors.file;

    // Document preview
    const doc = container.createDiv({ cls: "pg-preview-doc" });
    const titleEl = doc.createDiv({ cls: "pg-preview-title" });
    titleEl.setText(t("笔记大标题 · PrismGlass", "Note Title · PrismGlass"));
    titleEl.style.color = colors.noteTitle;

    const h1 = doc.createDiv({ cls: "pg-preview-h1" });
    h1.setText(t("H1 一级章节标题", "H1 Primary Section"));
    h1.style.color = colors.h1;

    const h2 = doc.createDiv({ cls: "pg-preview-h2" });
    h2.setText(t("H2 二级子标题", "H2 Subsection Heading"));
    h2.style.color = colors.h2;

    const h3 = doc.createDiv({ cls: "pg-preview-h3" });
    h3.setText(t("H3 三级要点标题", "H3 Detail Heading"));
    h3.style.color = colors.h3;

    const bodyLine = doc.createDiv({ cls: "pg-preview-body" });
    bodyLine.style.color = colors.body;
    bodyLine.createSpan({ text: t("正文清晰柔和，", "Calm readable body with ") });
    const boldSpan = bodyLine.createSpan({ text: t("加粗重点", "bold focus") });
    boldSpan.style.color = colors.bold;
    boldSpan.style.fontWeight = "650";
    bodyLine.createSpan({ text: " · " });
    const codeSpan = bodyLine.createSpan({
      text: "inline_code()",
      cls: "pg-preview-code",
    });
    codeSpan.style.color = colors.code;
    bodyLine.createSpan({ text: " · " });
    const linkSpan = bodyLine.createSpan({ text: t("双向链接", "[[Wiki Link]]") });
    linkSpan.style.color = colors.link;
  }
}
