import {
  GlassPaletteColors,
  GlassPresetId,
  TypographyColors,
  TypographyPresetId,
} from "./types";

export interface GlassPresetMeta {
  id: GlassPresetId;
  labelZh: string;
  labelEn: string;
  mode: "auto" | "dark" | "light" | "custom";
  swatch: [string, string, string]; // [base, glow1, accent]
  recommendedTypography?: TypographyPresetId;
  colors?: GlassPaletteColors;
}

export interface TypographyPresetMeta {
  id: TypographyPresetId;
  labelZh: string;
  labelEn: string;
  descZh: string;
  descEn: string;
  dark: TypographyColors;
  light: TypographyColors;
}

export const GLASS_PRESETS: readonly GlassPresetMeta[] = [
  {
    id: "auto",
    labelZh: "自动明暗",
    labelEn: "Auto",
    mode: "auto",
    swatch: ["#14161a", "#2f3644", "#f2f4f7"],
  },
  {
    id: "midnight-navy",
    labelZh: "深海午夜蓝",
    labelEn: "Midnight Navy",
    mode: "dark",
    swatch: ["#070f2e", "#245cd4", "#8ad0ff"],
    colors: {
      base: "#070f2e",
      glow1: "#245cd4",
      glow2: "#2d7ee6",
      glow3: "#183e91",
      glow4: "#3c9dff",
      sheen: "#8ad0ff",
      accent: "#7cc4ff",
      accentHover: "#a4d7ff",
    },
  },
  {
    id: "space-gray",
    labelZh: "深空灰银",
    labelEn: "Space Gray",
    mode: "dark",
    swatch: ["#12151c", "#4b5d7a", "#c8d8f0"],
    colors: {
      base: "#12151c",
      glow1: "#475874",
      glow2: "#5d7294",
      glow3: "#2c374b",
      glow4: "#768cb0",
      sheen: "#c8d8f0",
      accent: "#9fb7d3",
      accentHover: "#bad0e8",
    },
  },
  {
    id: "pure-obsidian",
    labelZh: "极简黑曜",
    labelEn: "Pure Obsidian",
    mode: "dark",
    swatch: ["#090a0e", "#343c4f", "#b9c7e0"],
    colors: {
      base: "#090a0e",
      glow1: "#31384a",
      glow2: "#424c64",
      glow3: "#1e2330",
      glow4: "#586682",
      sheen: "#b9c7e0",
      accent: "#b8c7dc",
      accentHover: "#d2ddeb",
    },
  },
  {
    id: "slate-blue",
    labelZh: "静谧钢蓝",
    labelEn: "Slate Blue",
    mode: "dark",
    swatch: ["#0e1726", "#2c5f99", "#9cd0ff"],
    colors: {
      base: "#0e1726",
      glow1: "#29578c",
      glow2: "#3b76b0",
      glow3: "#1c3c66",
      glow4: "#5292cf",
      sheen: "#9cd0ff",
      accent: "#7da6d8",
      accentHover: "#9bc0ec",
    },
  },
  {
    id: "velocity-gray",
    labelZh: "疾速钛灰",
    labelEn: "Velocity Gray",
    mode: "dark",
    recommendedTypography: "velocity-cobalt",
    swatch: ["#1e1e1f", "#2b5282", "#479aff"],
    colors: {
      base: "#1e1e1f",
      glow1: "#2a4e7c",
      glow2: "#3b6da8",
      glow3: "#252936",
      glow4: "#528dd1",
      sheen: "#a8d2ff",
      accent: "#479aff",
      accentHover: "#75b5ff",
    },
  },
  {
    id: "obsidian-gray",
    labelZh: "曜石中灰",
    labelEn: "Obsidian Gray",
    mode: "dark",
    recommendedTypography: "velocity-obsidian",
    swatch: ["#1e1e1e", "#4b3b78", "#a882ff"],
    colors: {
      base: "#1e1e1e",
      glow1: "#4b3b78",
      glow2: "#634e9c",
      glow3: "#2c2838",
      glow4: "#7f68bd",
      sheen: "#d2c2ff",
      accent: "#9f7bff",
      accentHover: "#baa0ff",
    },
  },
  {
    id: "jet-black-matte",
    labelZh: "哑光曜黑",
    labelEn: "Jet Black Matte",
    mode: "dark",
    recommendedTypography: "velocity-crimson",
    swatch: ["#0a0a0b", "#662620", "#e05a4d"],
    colors: {
      base: "#0a0a0b",
      glow1: "#59221d",
      glow2: "#7a2f28",
      glow3: "#2b1615",
      glow4: "#9c4037",
      sheen: "#f2a59d",
      accent: "#e05a4d",
      accentHover: "#f07c71",
    },
  },
  {
    id: "british-racing-green",
    labelZh: "英伦赛绿",
    labelEn: "British Racing Green",
    mode: "dark",
    recommendedTypography: "velocity-racing",
    swatch: ["#141f1e", "#26574f", "#95c325"],
    colors: {
      base: "#141f1e",
      glow1: "#214d46",
      glow2: "#2d6b61",
      glow3: "#183330",
      glow4: "#418c7e",
      sheen: "#9ce3cf",
      accent: "#95c325",
      accentHover: "#b0db44",
    },
  },
  {
    id: "nordblau-metallic",
    labelZh: "北欧金属蓝",
    labelEn: "Nordblau Metallic",
    mode: "dark",
    recommendedTypography: "velocity-nordblau",
    swatch: ["#1b1d21", "#246175", "#59b1e4"],
    colors: {
      base: "#1b1d21",
      glow1: "#215a6e",
      glow2: "#2d7891",
      glow3: "#1e3645",
      glow4: "#4196b0",
      sheen: "#9ee5f2",
      accent: "#4cc2de",
      accentHover: "#75d5eb",
    },
  },
  {
    id: "frosted-silver",
    labelZh: "冰雾银白",
    labelEn: "Frosted Silver",
    mode: "light",
    swatch: ["#edf1f7", "#9fbce8", "#ffffff"],
    colors: {
      base: "#edf1f7",
      glow1: "#9fbce8",
      glow2: "#b7cef2",
      glow3: "#c5d4eb",
      glow4: "#dae7fb",
      sheen: "#ffffff",
      accent: "#42638a",
      accentHover: "#334f72",
    },
  },
  {
    id: "mist-blue",
    labelZh: "清冷雾蓝",
    labelEn: "Mist Blue",
    mode: "light",
    swatch: ["#e8f1fb", "#78aef5", "#ffffff"],
    colors: {
      base: "#e8f1fb",
      glow1: "#78aef5",
      glow2: "#9ec7fb",
      glow3: "#b2d1f7",
      glow4: "#cce2fc",
      sheen: "#ffffff",
      accent: "#2e64a8",
      accentHover: "#22508a",
    },
  },
  {
    id: "warm-alabaster",
    labelZh: "暖白画册",
    labelEn: "Warm Alabaster",
    mode: "light",
    swatch: ["#f5f0e6", "#dec6a2", "#fffaf0"],
    colors: {
      base: "#f5f0e6",
      glow1: "#dec6a2",
      glow2: "#ebd6b7",
      glow3: "#e5d4bc",
      glow4: "#f2e5d0",
      sheen: "#fffaf0",
      accent: "#7c6244",
      accentHover: "#644d34",
    },
  },
  {
    id: "velocity-silver",
    labelZh: "疾速银辉",
    labelEn: "Velocity Silver",
    mode: "light",
    recommendedTypography: "velocity-cobalt",
    swatch: ["#f2f3f6", "#9cc0f7", "#0d70f2"],
    colors: {
      base: "#f2f3f6",
      glow1: "#9cc0f7",
      glow2: "#b8d3fa",
      glow3: "#d4dff0",
      glow4: "#dbe9fe",
      sheen: "#ffffff",
      accent: "#0d70f2",
      accentHover: "#095bc9",
    },
  },
  {
    id: "obsidian-white",
    labelZh: "曜石纯白",
    labelEn: "Obsidian White",
    mode: "light",
    recommendedTypography: "velocity-obsidian",
    swatch: ["#f5f4f7", "#c7b5fa", "#7852ee"],
    colors: {
      base: "#f5f4f7",
      glow1: "#c7b5fa",
      glow2: "#dad0fc",
      glow3: "#e5e0f0",
      glow4: "#ece6fe",
      sheen: "#ffffff",
      accent: "#7852ee",
      accentHover: "#613bd6",
    },
  },
  {
    id: "utopia-gray",
    labelZh: "乌托邦灰",
    labelEn: "Utopia Gray",
    mode: "light",
    recommendedTypography: "velocity-racing",
    swatch: ["#f0f1ed", "#9fd1db", "#0484ae"],
    colors: {
      base: "#f0f1ed",
      glow1: "#9fd1db",
      glow2: "#bce0e8",
      glow3: "#d6dedb",
      glow4: "#d6eef2",
      sheen: "#ffffff",
      accent: "#0484ae",
      accentHover: "#036c8f",
    },
  },
  {
    id: "touring-beige",
    labelZh: "旅途米杏",
    labelEn: "Touring Beige",
    mode: "light",
    recommendedTypography: "velocity-crimson",
    swatch: ["#f5f1ec", "#e8b4ae", "#c94c4c"],
    colors: {
      base: "#f5f1ec",
      glow1: "#e8b4ae",
      glow2: "#f2ccc7",
      glow3: "#e6dcd5",
      glow4: "#f7e1de",
      sheen: "#fffaf7",
      accent: "#c94c4c",
      accentHover: "#ad3b3b",
    },
  },
  {
    id: "jet-blue-metallic",
    labelZh: "金属捷蓝",
    labelEn: "Jet Blue Metallic",
    mode: "light",
    recommendedTypography: "velocity-nordblau",
    swatch: ["#ecf0f5", "#9ab9d9", "#3f6f9e"],
    colors: {
      base: "#ecf0f5",
      glow1: "#9ab9d9",
      glow2: "#b7cfe8",
      glow3: "#cfdbe8",
      glow4: "#d6e6f5",
      sheen: "#ffffff",
      accent: "#3f6f9e",
      accentHover: "#305880",
    },
  },
  {
    id: "custom",
    labelZh: "自定义单色",
    labelEn: "Custom Hue",
    mode: "custom",
    swatch: ["#081137", "#1a3566", "#7cc4ff"],
  },
];

export const TYPOGRAPHY_PRESETS: readonly TypographyPresetMeta[] = [
  {
    id: "starlight",
    labelZh: "星海冷玉",
    labelEn: "Starlight Azure",
    descZh: "香槟金目录 × 冰海蓝/青玉/星雾标题 × 柔雾白正文",
    descEn: "Champagne folders, azure/jade/indigo headings, soft mist body",
    dark: {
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
    },
    light: {
      folder: "#9a6318",
      file: "#4b586e",
      fileActive: "#1d5bbf",
      noteTitle: "#142033",
      h1: "#1d5bbf",
      h2: "#147a73",
      h3: "#4b59b5",
      h4: "#5a6c85",
      body: "#252e3d",
      bold: "#8a5210",
      italic: "#465872",
      link: "#2264c9",
      code: "#16756f",
    },
  },
  {
    id: "apple",
    labelZh: "苹果极简",
    labelEn: "macOS Native",
    descZh: "纯正单色系蓝白阶梯，极简克制零杂色",
    descEn: "Restrained monochrome Apple blue-silver hierarchy",
    dark: {
      folder: "#8ec5ff",
      file: "#aebbc9",
      fileActive: "#ffffff",
      noteTitle: "#ffffff",
      h1: "#6eb4ff",
      h2: "#96cbff",
      h3: "#b9dcff",
      h4: "#8da2ba",
      body: "#d3dce8",
      bold: "#f2f7ff",
      italic: "#b4c5db",
      link: "#5caeff",
      code: "#87ccff",
    },
    light: {
      folder: "#1b5ca8",
      file: "#525f72",
      fileActive: "#0c4a94",
      noteTitle: "#111a28",
      h1: "#1659a8",
      h2: "#2c6db8",
      h3: "#457ec2",
      h4: "#5e7491",
      body: "#222b38",
      bold: "#101826",
      italic: "#465870",
      link: "#1a66c2",
      code: "#2262a8",
    },
  },
  {
    id: "amber",
    labelZh: "琥珀书卷",
    labelEn: "Amber Scholar",
    descZh: "暖金琥珀标题 × 低蓝光米白正文，适合长文护眼",
    descEn: "Warm amber-gold headings with low-blue-light ivory ink",
    dark: {
      folder: "#ebb878",
      file: "#c0b9ae",
      fileActive: "#fae0b4",
      noteTitle: "#fbf0dc",
      h1: "#f0b86e",
      h2: "#e29f79",
      h3: "#cdb98c",
      h4: "#a89c88",
      body: "#ddd8ce",
      bold: "#f8d396",
      italic: "#cbc0ae",
      link: "#e8b26b",
      code: "#d9b785",
    },
    light: {
      folder: "#9b5c1c",
      file: "#5c5347",
      fileActive: "#7d4510",
      noteTitle: "#231b12",
      h1: "#965315",
      h2: "#a65a37",
      h3: "#7c6838",
      h4: "#6f6454",
      body: "#2c261f",
      bold: "#7f4310",
      italic: "#5d5142",
      link: "#9a5b1e",
      code: "#835628",
    },
  },
  {
    id: "forest",
    labelZh: "松林青岚",
    labelEn: "Nordic Forest",
    descZh: "松石青绿 × 冰川晴蓝 × 清爽理工笔记感",
    descEn: "Calm emerald, glacier blue, and sage green hierarchy",
    dark: {
      folder: "#7fd4b8",
      file: "#b3c4bf",
      fileActive: "#a3f0d4",
      noteTitle: "#ebf8f4",
      h1: "#6ed8b8",
      h2: "#78c8e8",
      h3: "#a7d49c",
      h4: "#88a9a0",
      body: "#d4dfdc",
      bold: "#a8edd5",
      italic: "#b2ccc5",
      link: "#6cc9d8",
      code: "#89dcc2",
    },
    light: {
      folder: "#187058",
      file: "#4b5e59",
      fileActive: "#105e4a",
      noteTitle: "#142420",
      h1: "#13735a",
      h2: "#1f6c8c",
      h3: "#45763c",
      h4: "#58736b",
      body: "#212e2b",
      bold: "#105e4a",
      italic: "#466059",
      link: "#1b6e7d",
      code: "#1a725c",
    },
  },
  {
    id: "morandi",
    labelZh: "莫兰迪暮紫",
    labelEn: "Morandi Dusk",
    descZh: "低饱和薰衣草紫 × 灰雾蓝 × 烟粉玫瑰，柔和高级",
    descEn: "Soft low-saturation lavender, mist blue, and dusty rose",
    dark: {
      folder: "#cbb3ff",
      file: "#b8bbce",
      fileActive: "#e2d4ff",
      noteTitle: "#f2edff",
      h1: "#bda8ff",
      h2: "#9ec5f8",
      h3: "#e3aec2",
      h4: "#9c9db8",
      body: "#d8d9e5",
      bold: "#e5d6ff",
      italic: "#c2c0d8",
      link: "#a6b6ff",
      code: "#dbb4c9",
    },
    light: {
      folder: "#674ea7",
      file: "#55586d",
      fileActive: "#563d94",
      noteTitle: "#1e1c2b",
      h1: "#624aa1",
      h2: "#3b699e",
      h3: "#9c516f",
      h4: "#676882",
      body: "#282736",
      bold: "#523b8f",
      italic: "#565470",
      link: "#4a5bb0",
      code: "#8c4a6b",
    },
  },
  {
    id: "tokyo",
    labelZh: "极客夜色",
    labelEn: "Tokyo Scholar",
    descZh: "经典 Tokyo Night 灵感，技术文档与代码扫读区分度最高",
    descEn: "High-clarity technical hierarchy inspired by Tokyo Night",
    dark: {
      folder: "#e0af68",
      file: "#a9b6d6",
      fileActive: "#7dcfff",
      noteTitle: "#e4ebff",
      h1: "#7aa2f7",
      h2: "#73daca",
      h3: "#bb9af7",
      h4: "#89a1c9",
      body: "#d2daf0",
      bold: "#ffad75",
      italic: "#b5c1e0",
      link: "#7dcfff",
      code: "#9ece6a",
    },
    light: {
      folder: "#8c5e16",
      file: "#4b5670",
      fileActive: "#166699",
      noteTitle: "#172038",
      h1: "#2e5cb8",
      h2: "#17786a",
      h3: "#6c4db8",
      h4: "#58698a",
      body: "#242c3e",
      bold: "#b0541a",
      italic: "#4d5975",
      link: "#1b6fa3",
      code: "#46751d",
    },
  },
  {
    id: "velocity-cobalt",
    labelZh: "疾速电蓝",
    labelEn: "Velocity Cobalt",
    descZh: "疾速钛灰 / 银辉专属：电光蓝标题 × 冰青/紫罗兰层级 × 绯红代码",
    descEn: "Paired with Velocity Gray & Silver: cobalt blue, cyan/violet headings, crimson code",
    dark: {
      folder: "#f8c96f",
      file: "#b5b5b8",
      fileActive: "#479aff",
      noteTitle: "#f0f4ff",
      h1: "#479aff",
      h2: "#55d3f4",
      h3: "#a882ff",
      h4: "#90a2bd",
      body: "#cdcdd0",
      bold: "#6dc2e8",
      italic: "#e09a8f",
      link: "#479aff",
      code: "#ff6b70",
    },
    light: {
      folder: "#1f64d6",
      file: "#474749",
      fileActive: "#0d70f2",
      noteTitle: "#181a1f",
      h1: "#0d70f2",
      h2: "#088cb0",
      h3: "#6c40de",
      h4: "#586375",
      body: "#2e2e2e",
      bold: "#256691",
      italic: "#a8444b",
      link: "#0d70f2",
      code: "#d62b34",
    },
  },
  {
    id: "velocity-obsidian",
    labelZh: "曜石紫韵",
    labelEn: "Obsidian Violet",
    descZh: "曜石中灰 / 纯白专属：紫罗兰标题 × 青碧/粉紫层级 × 暖红斜橙强调",
    descEn: "Paired with Obsidian Gray & White: violet headings, teal/pink hierarchy, rose-amber emphasis",
    dark: {
      folder: "#a882ff",
      file: "#b6b6b6",
      fileActive: "#c4a8ff",
      noteTitle: "#f2f2f2",
      h1: "#a882ff",
      h2: "#53dfdd",
      h3: "#fa99cd",
      h4: "#9e9e9e",
      body: "#cecece",
      bold: "#e0817d",
      italic: "#d49960",
      link: "#9d74ff",
      code: "#fb656a",
    },
    light: {
      folder: "#6f42e0",
      file: "#555555",
      fileActive: "#7852ee",
      noteTitle: "#1f1f1f",
      h1: "#7852ee",
      h2: "#008f8c",
      h3: "#c23077",
      h4: "#666666",
      body: "#313131",
      bold: "#c24248",
      italic: "#bf6628",
      link: "#7852ee",
      code: "#d62b40",
    },
  },
  {
    id: "velocity-crimson",
    labelZh: "哑光绯红",
    labelEn: "Matte Crimson",
    descZh: "哑光曜黑 / 旅途米杏专属：绯红/陶红标题 × 暖橙层级 × 碧绿斜体",
    descEn: "Paired with Jet Black Matte & Touring Beige: matte crimson, warm amber, jade italics",
    dark: {
      folder: "#e86a5e",
      file: "#b2b2b2",
      fileActive: "#ff7a6e",
      noteTitle: "#e8e8e8",
      h1: "#f06459",
      h2: "#e9973f",
      h3: "#d48ba3",
      h4: "#949494",
      body: "#c4c4c4",
      bold: "#e08fa8",
      italic: "#6ec4a0",
      link: "#f26b5e",
      code: "#fb5c62",
    },
    light: {
      folder: "#b84747",
      file: "#494745",
      fileActive: "#c94c4c",
      noteTitle: "#1f1d1b",
      h1: "#c94c4c",
      h2: "#bf6330",
      h3: "#3b7c8f",
      h4: "#6e6862",
      body: "#2e2c2a",
      bold: "#964e6c",
      italic: "#2f7852",
      link: "#c94c4c",
      code: "#d93e3e",
    },
  },
  {
    id: "velocity-racing",
    labelZh: "英伦松青",
    labelEn: "Racing Emerald",
    descZh: "英伦赛绿 / 乌托邦灰专属：赛车橄榄绿/深海青标题 × 薄荷松青层级",
    descEn: "Paired with British Racing Green & Utopia Gray: racing green/ocean teal & mint hierarchy",
    dark: {
      folder: "#a9d638",
      file: "#adb8b7",
      fileActive: "#65dab5",
      noteTitle: "#edf2f1",
      h1: "#a6d436",
      h2: "#65dab5",
      h3: "#fec95e",
      h4: "#8ca3a0",
      body: "#c8d3d2",
      bold: "#c7b162",
      italic: "#8ab0e3",
      link: "#4fc4e8",
      code: "#ff7261",
    },
    light: {
      folder: "#047a9e",
      file: "#484846",
      fileActive: "#037396",
      noteTitle: "#1f1f1e",
      h1: "#047a9e",
      h2: "#43803e",
      h3: "#4a6491",
      h4: "#696963",
      body: "#2e2e2d",
      bold: "#00767a",
      italic: "#944c5f",
      link: "#047a9e",
      code: "#d64727",
    },
  },
  {
    id: "velocity-nordblau",
    labelZh: "北欧冰蓝",
    labelEn: "Nordblau Cyan",
    descZh: "北欧金属蓝 / 金属捷蓝专属：冰川金属蓝 × 峡湾青 × 暖金层级",
    descEn: "Paired with Nordblau & Jet Blue Metallic: glacier blue, fjord cyan, warm gold hierarchy",
    dark: {
      folder: "#66d2cc",
      file: "#b2b6bd",
      fileActive: "#59b1e4",
      noteTitle: "#eceef2",
      h1: "#59b1e4",
      h2: "#66d2cc",
      h3: "#eacb73",
      h4: "#8d97ab",
      body: "#caced5",
      bold: "#5bc4bf",
      italic: "#d692aa",
      link: "#4cc2de",
      code: "#f27479",
    },
    light: {
      folder: "#3c6b99",
      file: "#46484a",
      fileActive: "#0077cc",
      noteTitle: "#1d2126",
      h1: "#386694",
      h2: "#04848c",
      h3: "#7f44cf",
      h4: "#606873",
      body: "#2d3033",
      bold: "#067087",
      italic: "#964e49",
      link: "#007acc",
      code: "#d92418",
    },
  },
];

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return [r, g, b];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
  );
}

export function mixHex(hexA: string, hexB: string, weightA: number): string {
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  const w = Math.max(0, Math.min(1, weightA));
  return toHex(r1 * w + r2 * (1 - w), g1 * w + g2 * (1 - w), b1 * w + b2 * (1 - w));
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return [h * 360, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(1, s));
  const ln = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return toHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function isLightHexColor(hex: string): boolean {
  const [r, g, b] = parseHex(hex);
  const perceived = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return perceived >= 145;
}

export function getPresetTargetScheme(
  presetId: GlassPresetId,
  customBase: string
): "obsidian" | "moonstone" | null {
  if (presetId === "auto") return null;
  if (presetId === "custom") {
    return isLightHexColor(customBase) ? "moonstone" : "obsidian";
  }
  const meta = GLASS_PRESETS.find((p) => p.id === presetId);
  if (meta?.mode === "dark") return "obsidian";
  if (meta?.mode === "light") return "moonstone";
  return null;
}

export function deriveCustomGlassPalette(
  baseHex: string,
  glowHex: string,
  isDark: boolean
): GlassPaletteColors {
  const [gr, gg, gb] = parseHex(glowHex);
  const [h, s, l] = rgbToHsl(gr, gg, gb);

  if (isDark) {
    // Ensure luminous depth even when user selects a very dark glow color
    const glow1L = Math.max(0.42, Math.min(0.62, l + 0.22));
    const glow2L = Math.max(0.48, Math.min(0.68, l + 0.28));
    const glow3L = Math.max(0.28, Math.min(0.46, l + 0.12));
    const glow4L = Math.max(0.54, Math.min(0.74, l + 0.34));
    const sat = Math.max(0.28, Math.min(0.78, s + 0.08));

    const glow1 = hslToHex(h, sat, glow1L);
    const glow2 = hslToHex(h + 10, sat * 0.95, glow2L);
    const glow3 = hslToHex(h - 8, sat * 0.85, glow3L);
    const glow4 = hslToHex(h + 14, sat * 0.9, glow4L);
    const sheen = hslToHex(h + 10, Math.min(0.85, sat), 0.78);
    const accent = hslToHex(h + 6, Math.min(0.82, sat), 0.72);
    const accentHover = hslToHex(h + 6, Math.min(0.86, sat), 0.82);

    return { base: baseHex, glow1, glow2, glow3, glow4, sheen, accent, accentHover };
  }

  // Light mode single-hue luminous wash
  const glow1L = Math.max(0.68, Math.min(0.82, l));
  const glow2L = Math.max(0.76, Math.min(0.88, l + 0.07));
  const glow3L = Math.max(0.78, Math.min(0.90, l + 0.09));
  const glow4L = Math.max(0.85, Math.min(0.95, l + 0.14));
  const sat = Math.max(0.22, Math.min(0.65, s));

  const glow1 = hslToHex(h, sat, glow1L);
  const glow2 = hslToHex(h + 8, sat * 0.9, glow2L);
  const glow3 = hslToHex(h - 8, sat * 0.8, glow3L);
  const glow4 = hslToHex(h + 10, sat * 0.75, glow4L);
  const sheen = "#ffffff";
  const accent = hslToHex(h, Math.max(0.32, Math.min(0.68, sat)), 0.42);
  const accentHover = hslToHex(h, Math.max(0.36, Math.min(0.72, sat)), 0.34);

  return { base: baseHex, glow1, glow2, glow3, glow4, sheen, accent, accentHover };
}

export function resolveGlassPalette(
  presetId: GlassPresetId,
  customBase: string,
  customGlow: string,
  isDark: boolean
): GlassPaletteColors {
  if (presetId === "custom") {
    return deriveCustomGlassPalette(customBase, customGlow, isDark);
  }
  const effectiveId: GlassPresetId =
    presetId === "auto" ? (isDark ? "space-gray" : "frosted-silver") : presetId;
  const found = GLASS_PRESETS.find((p) => p.id === effectiveId && p.colors);
  if (found?.colors) {
    return found.colors;
  }
  return isDark
    ? GLASS_PRESETS.find((p) => p.id === "space-gray")!.colors!
    : GLASS_PRESETS.find((p) => p.id === "frosted-silver")!.colors!;
}

export function resolveTypographyColors(
  presetId: TypographyPresetId,
  customColors: TypographyColors,
  isDark: boolean
): TypographyColors {
  if (presetId === "custom") {
    return customColors;
  }
  const preset = TYPOGRAPHY_PRESETS.find((p) => p.id === presetId) ?? TYPOGRAPHY_PRESETS[0];
  return isDark ? preset.dark : preset.light;
}
