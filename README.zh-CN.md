<div align="center">

<img src="./assets/github-cover.png" alt="PrismGlass — 棱镜磨砂 · Obsidian 一站式光学美化插件" width="100%" />

# PrismGlass · 棱镜磨砂

**为 Obsidian 打造的一站式 macOS 统一磨砂玻璃与多层级字体配色插件**

单色系棱镜流光 · Windows / macOS 原生窗口透视 · 深浅主题自动同步 · 四层字体可读性配色 · 内置可视化设置中心 · **零外部依赖**

[**English**](./README.md) · [**简体中文**](./README.zh-CN.md) · [**下载发布包 (Releases)**](https://github.com/neoalex11/prism-glass/releases) · [**问题反馈 (Issues)**](https://github.com/neoalex11/prism-glass/issues)

<p>
  <a href="https://github.com/neoalex11/prism-glass/releases"><img src="https://img.shields.io/github/v/release/neoalex11/prism-glass?style=flat-square&color=3b82f6&label=Release" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Obsidian-%3E%3D%201.13.0-7c3aed?style=flat-square" alt="Obsidian 1.13.0+" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Mobile-1e293b?style=flat-square" alt="Platform" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="License: MIT" /></a>
</p>

</div>

---

## 为什么选择 PrismGlass？

过去想在 Obsidian 里实现克制好看的 macOS 毛玻璃质感，往往需要拼装 **主题 + Style Settings + 窗口透明插件 + 多份 CSS 片段**，还经常遇到背景霓虹光斑过花、全部文字同为纯白导致层级不清、深浅模式不同步等问题。

**PrismGlass 将整套光学美学与可读性体系整合进单个轻量插件**：
- **零外部依赖**：无需安装额外主题、无需 `Style Settings`、无需第三方透明插件，装完即用；
- **关闭即零残留**：所有样式严格作用域隔离在 `body.prism-glass-enabled` 下，禁用或卸载插件后 100% 干净还原 Obsidian 原貌；
- **自带中英文双语设置界面**：自动跟随 Obsidian 语言设置切换。

---

## 核心特性与视觉预览

### 1. 多套单色系棱镜磨砂主题 × Velocity 车漆系 × 深浅自动同步

摒弃刺眼的多色霓虹光斑，采用 **HSL 同色系动态亮度阶梯 + 斜向棱镜流光（Prism Sheen）+ 顶部天光高光**，并将底层透视透明度与柔光氛围解耦；切换深色或浅色预设时，**自动同步切换 Obsidian 原生深色/浅色外观**。

<p align="center">
  <img src="./assets/preview-themes.png" alt="单色系光学磨砂主题层叠预览" width="100%" />
</p>

| 预设主题 | 模式 | 视觉风格 |
| :--- | :---: | :--- |
| **自动明暗 · Auto** | 自适应 | 自动跟随当前 Obsidian 明暗（深空灰银 / 冰雾银白） |
| **深海午夜蓝 · Midnight Navy** | 深色 | 深邃午夜蓝底 × 冰海蓝柔光 × 清冷棱镜流光 |
| **深空灰银 · Space Gray** | 深色 | macOS 原生深空灰钛金属质感，最克制耐看 |
| **极简黑曜 · Pure Obsidian** | 深色 | 高对比深黑曜石底 × 极淡冷银高光 |
| **静谧钢蓝 · Slate Blue** | 深色 | 低饱和峡湾钢蓝 × 冰川柔和渐变 |
| **疾速钛灰 · Velocity Gray** | 深色 | Velocity 灵感钛灰底 × 电光蓝棱镜流光（自动联动疾速电蓝字体） |
| **曜石中灰 · Obsidian Gray** | 深色 | 纯正中性深灰 × Obsidian 紫罗兰微光（自动联动曜石紫韵字体） |
| **哑光曜黑 · Jet Black Matte** | 深色 | 极深哑光黑底 × 绯红赛道棱镜流光（自动联动哑光绯红字体） |
| **英伦赛绿 · British Racing Green** | 深色 | 复古英伦松绿底 × 薄荷松青柔光（自动联动英伦松青字体） |
| **北欧金属蓝 · Nordblau Metallic** | 深色 | 金属冷钢深蓝 × 冰川峡湾青流光（自动联动北欧冰蓝字体） |
| **冰雾银白 · Frosted Silver** | 浅色 | 纯净日间银白磨砂 + 结晶白色折射光泽 |
| **清冷雾蓝 · Mist Blue** | 浅色 | 澄澈雾蓝天光磨砂，清爽通透 |
| **暖白画册 · Warm Alabaster** | 浅色 | 柔和羊皮纸暖白磨砂，护眼低刺眼 |
| **疾速银辉 · Velocity Silver** | 浅色 | Velocity 浅银金属漆 × 电光蓝柔光（自动联动疾速电蓝字体） |
| **曜石纯白 · Obsidian White** | 浅色 | 纯净中性白底 × 柔雾紫罗兰高光（自动联动曜石紫韵字体） |
| **乌托邦灰 · Utopia Gray** | 浅色 | 低饱和灰绿底 × 深海松青流光（自动联动英伦松青字体） |
| **旅途米杏 · Touring Beige** | 浅色 | 柔和暖米杏底 × 陶红柔光点缀（自动联动哑光绯红字体） |
| **金属捷蓝 · Jet Blue Metallic** | 浅色 | 航空金属浅蓝灰 × 冰川雾蓝柔光（自动联动北欧冰蓝字体） |
| **自定义单色 · Custom Hue** | 智能判定 | 任选底色与氛围光色，HSL 算法自动派生和谐 4 层柔光与炫光 |

<p align="center">
  <img src="./assets/preview-light-mode.png" alt="浅色模式自动同步与冰雾银白棱镜流光" width="100%" />
</p>

---

### 2. 四层字体可读性配色体系（告别“全白一片”）

同时兼容 **阅读视图（Reading View）** 与 **实时预览 / 源码模式（Live Preview / Source）**，让目录、笔记标题、各级章节、正文与技术代码一目了然：

<p align="center">
  <img src="./assets/preview-typography.png" alt="Before 默认全白 vs After PrismGlass 四层字体配色对比" width="100%" />
</p>

| 文字层级 | 涵盖元素 | 视觉区分策略 |
| :--- | :--- | :--- |
| **第一层 · 文件夹目录** | 文件树文件夹标题、顶部面包屑路径 | 独立结构强调色 + 可选加粗，快速锚定目录结构 |
| **第二层 · 侧栏笔记** | 文件树笔记项、标签页标题 | 柔和次一级冷灰/雾银色；**当前激活笔记**单独高亮 |
| **第三层 · 笔记大标题** | 笔记顶部 `Inline Title`、视图标题 | 最高对比度亮色，确立文档视觉重心 |
| **第四层 · 正文与元素** | `H1`–`H6`、正文、加粗、斜体、链接、`行内代码` | `H1`→`H4` 阶梯分色；护眼柔和正文；加粗高亮与圆角代码微胶囊 |

内置 **11 套深浅双模精选字体主题**（均自动适配深/浅外观，Velocity 主题支持自动联动，也可随时手动更改）：
- **星海冷玉 · Starlight Azure**：香槟金目录 × 冰海蓝/青玉/星雾标题 × 柔雾白正文（极搭深海午夜蓝）
- **苹果极简 · macOS Native**：纯正单色系蓝白阶梯，极简零杂色
- **琥珀书卷 · Amber Scholar**：暖金琥珀标题 × 低蓝光米白正文，适合长时间学术阅读
- **松林青岚 · Nordic Forest**：翡翠薄荷 × 冰川晴蓝 × 嫩叶绿，清爽理工笔记风
- **莫兰迪暮紫 · Morandi Dusk**：低饱和薰衣草紫 × 灰雾蓝 × 烟粉玫瑰
- **极客夜色 · Tokyo Scholar**：Tokyo Night 灵感高区分度技术配色
- **疾速电蓝 · Velocity Cobalt** / **曜石紫韵 · Obsidian Violet** / **哑光绯红 · Matte Crimson** / **英伦松青 · Racing Emerald** / **北欧冰蓝 · Nordblau Cyan**：5 套 Velocity 车漆系双模配套字体配色
- **自定义配色（13 项独立取色器）**：支持一键从任意内置主题「克隆为起点」，只微调你在意的 1~2 项颜色

---

### 3. 内置可视化设置中心与实时预览

无需安装 `Style Settings`，点击左侧工具栏新增的 **✨ 图标** 即可打开专属设置面板：
- **可视化色卡切换**：所见即所得的磨砂色卡与字体配色预览盒（含侧栏 + 正文实时微缩预览）；
- **全参数实时滑块**：柔光氛围浓度、棱镜炫光光泽度、柔光模糊半径、背景不透明度、浮层模糊度、浮层不透明度、细腻磨砂颗粒感、缓慢呼吸流光开关；
- **配置一键分享**：支持将整套玻璃与字体配置导出为 JSON 备份或分享给他人，支持一键导入与恢复默认；
- **PDF 打印保护**：内置 `@media print` 规则，导出论文/PDF 自动清除玻璃层并还原纯净深色墨水。

<p align="center">
  <img src="./assets/preview-settings.png" alt="内置可视化设置中心与实时预览" width="100%" />
</p>

---

### 4. 跨平台原生窗口透视（Windows Acrylic & macOS Vibrancy）

内置多路兼容的 Electron 窗口材质控制器，支持全屏自动保护，不再需要额外安装 `Pseudo Mica` 或 `Translucent BG`：
- **Windows 11**：原生支持 **Acrylic（亚克力毛玻璃，推荐）**、**Mica（云母）**、**Mica Alt（Tabbed）**；
- **macOS**：原生支持系统 **Vibrancy**（`under-window`、`sidebar`、`window`、`hud` 等）；
- **底色透视与柔光解耦**：调低「背景层不透明度」即可柔和透出桌面壁纸与背后窗口，同时保留通透的氛围柔光与棱镜炫光。

<p align="center">
  <img src="./assets/preview-acrylic.png" alt="Windows Acrylic 与 macOS Vibrancy 原生窗口透视效果" width="100%" />
</p>

---

## 安装方式

### 方式一：通过 BRAT 一键安装（推荐）
1. 在 Obsidian 社区插件市场安装并启用 **[BRAT](https://github.com/TfTHacker/obsidian42-brat)**。
2. 打开 **BRAT 设置 → Add Beta plugin**。
3. 输入仓库地址：`https://github.com/neoalex11/prism-glass` 并点击添加。
4. 在 **设置 → 第三方插件** 中启用 **PrismGlass**。

### 方式二：手动从 Releases 安装
1. 前往 [Releases 页面](https://github.com/neoalex11/prism-glass/releases/latest) 下载 `main.js`、`manifest.json`、`styles.css`。
2. 在你的笔记库目录下创建文件夹：`<你的仓库>/.obsidian/plugins/prism-glass/`，将上述 3 个文件放进去。
3. 重启 Obsidian，在 **设置 → 第三方插件** 中启用 **PrismGlass**。

> **桌面端原生透视前置检查**：
> - **Windows 11**：确认 Windows 设置 → 个性化 → 颜色 → **透明效果** 已开启，且 Obsidian 窗口边框样式为 **隐藏边框** 或 **Obsidian 边框**（非系统原生边框）；在 PrismGlass 设置中将「背景层不透明度」调至 `0.35 ~ 0.72` 效果最佳。
> - **macOS**：确认 Obsidian 设置 → 外观 → **半透明窗口（Translucent window）** 已开启。

---

## 命令面板快捷操作

按 `Ctrl + P`（macOS 为 `Cmd + P`）搜索 `PrismGlass` 可直接调用：
- `PrismGlass: 打开设置面板`
- `PrismGlass: 开关毛玻璃效果`
- `PrismGlass: 切换背景毛玻璃配色`
- `PrismGlass: 切换字体层级配色`
- `PrismGlass: 切换 Windows 窗口材质` / `切换 macOS 窗口 Vibrancy 材质`

---

## 本地开发与构建

```bash
git clone https://github.com/neoalex11/prism-glass.git
cd prism-glass
npm install
npm run build
```

构建后会在根目录生成 `main.js`，配合 `manifest.json` 与 `styles.css` 即可直接放入 `.obsidian/plugins/prism-glass/` 调试。

### 项目结构
```text
prism-glass/
├── src/
│   ├── main.ts            # 插件生命周期、深浅模式监听与命令注册
│   ├── types.ts           # 配置模型、默认值与 JSON 导入清洗校验
│   ├── i18n.ts            # 中英文自动检测与本地化
│   ├── palettes.ts        # 9 套磨砂背景预设、HSL 光学派生算法与 6 套双模字体配色
│   ├── window-material.ts # Windows Acrylic/Mica 与 macOS Vibrancy 原生窗口引擎
│   ├── style-engine.ts    # CSS 变量与状态类动态注入/无残留卸载
│   └── settings-tab.ts    # 可视化色卡、字体实时预览与导入导出设置面板
├── styles.css             # 独立作用域玻璃与四层字体样式
├── manifest.json          # Obsidian 插件清单
├── versions.json          # 版本兼容映射
└── assets/                # 封面图与文档截图
```

---

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源，欢迎提交 Issue 与 Pull Request！
