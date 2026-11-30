import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import puppeteer from "puppeteer-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(__dirname, "..", "assets");
fs.mkdirSync(assetsDir, { recursive: true });

const chromePath = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
].find((p) => fs.existsSync(p));

if (!chromePath) throw new Error("Chrome/Edge executable not found.");

const browser = await puppeteer.launch({
  executablePath: chromePath,
  headless: "new",
  args: ["--no-sandbox", "--window-size=1280,640", "--enable-gpu-rasterization", "--hide-scrollbars"],
  defaultViewport: { width: 1280, height: 640, deviceScaleFactor: 2 },
});

try {
  const page = await browser.newPage();
  const url = pathToFileURL(path.join(__dirname, "github-cover.html")).href;
  await page.goto(url, { waitUntil: "networkidle0" });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

  const out2x = path.join(assetsDir, "github-cover.png");
  const out1x = path.join(assetsDir, "social-preview.png");
  await page.screenshot({ path: out2x, type: "png" });
  console.log("Saved 2560x1280 Retina GitHub cover:", out2x);

  const pyCode = [
    "from PIL import Image",
    "import sys",
    "im = Image.open(sys.argv[1])",
    "print('Verified 2x size:', im.size)",
    "im1x = im.resize((1280, 640), Image.Resampling.LANCZOS)",
    "im1x.save(sys.argv[2], optimize=True)",
    "print('Saved 1x social preview:', sys.argv[2], im1x.size)",
  ].join("\n");
  spawnSync("python", ["-c", pyCode, out2x, out1x], { stdio: "inherit" });
} finally {
  await browser.close();
}
