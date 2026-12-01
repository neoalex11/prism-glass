<div align="center">

<img src="./assets/github-cover.png" alt="PrismGlass — Unified Frosted Glass & Typography Plugin for Obsidian" width="100%" />

# PrismGlass

**All-in-one macOS frosted glass UI, native Windows/macOS window translucency, and multi-tier typography color hierarchy for Obsidian**

Single-Hue Prism Sheen · Windows Acrylic/Mica & macOS Vibrancy · Auto Light/Dark Theme Sync · 4-Tier Typography Hierarchy · Built-in Visual Settings · **Zero External Dependencies**

[**English**](./README.md) · [**简体中文**](./README.zh-CN.md) · [**Releases**](https://github.com/neoalex11/prism-glass/releases) · [**Issues**](https://github.com/neoalex11/prism-glass/issues)

<p>
  <a href="https://github.com/neoalex11/prism-glass/releases"><img src="https://img.shields.io/github/v/release/neoalex11/prism-glass?style=flat-square&color=3b82f6&label=Release" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Obsidian-%3E%3D%201.13.0-7c3aed?style=flat-square" alt="Obsidian 1.13.0+" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Mobile-1e293b?style=flat-square" alt="Platform" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-10b981?style=flat-square" alt="License: MIT" /></a>
</p>

</div>

---

## Why PrismGlass?

Achieving a clean, restrained macOS frosted-glass look in Obsidian usually requires chaining together a third-party theme, *Style Settings*, a window-translucency plugin, and manual CSS snippets—often resulting in clashing rainbow glows and flat, unreadable all-white text.

**PrismGlass brings the complete optical UI and readability system into one self-contained plugin:**
- **Zero external dependencies**: Works standalone on top of Obsidian's default theme—no extra theme, no *Style Settings*, no companion translucency plugin required.
- **Clean teardown**: Every style rule is strictly scoped under `body.prism-glass-enabled` and completely cleared when disabled or unloaded.
- **Automatic bilingual UI**: Settings and commands automatically adapt to English or Chinese based on Obsidian's language.

---

## Features & Visual Preview

### 1. Curated Single-Hue & Velocity Glass Themes with Auto Light/Dark Sync

Built on an **HSL single-hue luminance ladder + diagonal prism optical sheen + skylight caustic top highlight**, decoupling base backdrop opacity from ambient glow. Picking any dark or light preset automatically syncs Obsidian's native Dark/Light appearance mode.

<p align="center">
  <img src="./assets/preview-themes.png" alt="Signature Glass Palettes Layered Showcase" width="100%" />
</p>

- **Dark Presets (9)**: `Midnight Navy`, `Space Gray`, `Pure Obsidian`, `Slate Blue`, `Velocity Gray`, `Obsidian Gray`, `Jet Black Matte`, `British Racing Green`, `Nordblau Metallic`
- **Light Presets (8)**: `Frosted Silver`, `Mist Blue`, `Warm Alabaster`, `Velocity Silver`, `Obsidian White`, `Utopia Gray`, `Touring Beige`, `Jet Blue Metallic`
- **Smart Modes**: `Auto` (follows Obsidian Light/Dark) & `Custom Single-Hue` (HSL optical derivation from any base + glow color)

<p align="center">
  <img src="./assets/preview-light-mode.png" alt="Frosted Silver Light Mode with Auto Light Sync" width="100%" />
</p>

---

### 2. Four-Tier Typography Color Hierarchy

Works seamlessly across **Reading View**, **Live Preview**, and **Source Mode** so folder trees, notes, headings, body text, and inline code stand apart effortlessly:

<p align="center">
  <img src="./assets/preview-typography.png" alt="Before All-White vs After PrismGlass Four-Tier Typography" width="100%" />
</p>

- **11 Curated Dual-Mode Themes**: `Starlight Azure`, `macOS Native`, `Amber Scholar`, `Nordic Forest`, `Morandi Dusk`, `Tokyo Scholar`, plus 5 Velocity paired themes (`Velocity Cobalt`, `Obsidian Violet`, `Matte Crimson`, `Racing Emerald`, `Nordblau Cyan`) that auto-link when selecting Velocity glass presets and remain freely overridable.
- **13 Independent Custom Color Pickers**: Folders, Sidebar Notes, Active Note, Inline Title, `H1`, `H2`, `H3`, `H4–H6`, Body, Bold, Italic, Links, and Inline Code — with one-click preset cloning.

---

### 3. Built-in Visual Settings & Live Preview

Click the **✨ ribbon icon** (or run `PrismGlass: Open settings`) for visual swatch cards, a live miniature sidebar + document preview, real-time optical sliders, and one-click JSON configuration export/import.

<p align="center">
  <img src="./assets/preview-settings.png" alt="Built-in PrismGlass Visual Settings Panel" width="100%" />
</p>

---

### 4. Native OS Window Translucency (Windows 11 & macOS)

- **Windows 11**: Native `Acrylic` (recommended), `Mica`, and `Mica Alt (Tabbed)` via Electron's `setBackgroundMaterial` with multi-path renderer fallback and automatic fullscreen protection.
- **macOS**: Native `Vibrancy` (`under-window`, `sidebar`, `window`, `hud`, etc.).

<p align="center">
  <img src="./assets/preview-acrylic.png" alt="Native Windows Acrylic & macOS Vibrancy Window Translucency" width="100%" />
</p>

---

## Installation

### Via BRAT (Recommended)
1. Install and enable **[BRAT](https://github.com/TfTHacker/obsidian42-brat)** from Community Plugins.
2. Open **BRAT Settings → Add Beta plugin** and enter `https://github.com/neoalex11/prism-glass`.
3. Enable **PrismGlass** under **Settings → Community plugins**.

### Manual Installation
1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/neoalex11/prism-glass/releases/latest).
2. Place them in `<vault>/.obsidian/plugins/prism-glass/`.
3. Restart Obsidian and enable **PrismGlass** in **Settings → Community plugins**.

> **Desktop Translucency Requirements**
> - **Windows 11**: Enable *Windows Settings → Personalization → Colors → Transparency effects*, and set Obsidian's *Window frame style* to *Hidden* or *Obsidian frame*. Adjust *Backdrop tint opacity* to `0.35–0.72`.
> - **macOS**: Enable *Obsidian Settings → Appearance → Translucent window*.

---

## Development

```bash
git clone https://github.com/neoalex11/prism-glass.git
cd prism-glass
npm install
npm run build
```

## License

[MIT](./LICENSE)
