import { execSync, spawn, spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import puppeteer from "puppeteer-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "output");
fs.mkdirSync(OUT_DIR, { recursive: true });

const MODE = process.argv[2] || "keyframes"; // "keyframes" | "video"
const FPS = Number(process.env.PROMO_FPS || 60);
const WORKERS = Number(process.env.PROMO_WORKERS || 3);
const DURATION = 52.0;
const TOTAL_FRAMES = Math.round(DURATION * FPS);

function findChrome() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Could not find Chrome or Edge browser executable.");
}

function findFfmpeg() {
  const fromPy = execSync(
    'python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"',
    { encoding: "utf8" }
  ).trim();
  if (fromPy && fs.existsSync(fromPy)) return fromPy;
  throw new Error("Could not locate ffmpeg binary via imageio_ffmpeg.");
}

async function waitPaint(page) {
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      )
  );
}

function launchBrowser(chromePath) {
  return puppeteer.launch({
    executablePath: chromePath,
    headless: "new",
    protocolTimeout: 300000,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--window-size=1920,1080",
      "--force-device-scale-factor=1",
      "--enable-gpu-rasterization",
      "--hide-scrollbars",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows",
    ],
    defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 },
  });
}

async function renderSegment({ chromePath, stageUrl, ffmpegPath, workerIdx, startFrame, endFrame, segPath }) {
  const browser = await launchBrowser(chromePath);
  try {
    const page = await browser.newPage();
    await page.goto(stageUrl, { waitUntil: "networkidle0" });
    const cdp = await page.createCDPSession();

    const ff = spawn(
      ffmpegPath,
      [
        "-y",
        "-f",
        "image2pipe",
        "-vcodec",
        "mjpeg",
        "-framerate",
        String(FPS),
        "-i",
        "pipe:0",
        "-r",
        String(FPS),
        "-video_track_timescale",
        String(FPS * 1000),
        "-g",
        String(FPS),
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "16",
        "-pix_fmt",
        "yuv420p",
        segPath,
      ],
      { stdio: ["pipe", "ignore", "pipe"] }
    );

    let ffErr = "";
    ff.stderr.on("data", (d) => {
      ffErr += d.toString();
    });

    const count = endFrame - startFrame;
    const t0 = Date.now();
    for (let f = startFrame; f < endFrame; f++) {
      const sec = f / FPS;
      await page.evaluate((s) => window.__renderFrame(s), sec);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
      const { data } = await cdp.send("Page.captureScreenshot", {
        format: "jpeg",
        quality: 96,
      });
      const buf = Buffer.from(data, "base64");
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once("drain", r));
      }
      const done = f - startFrame + 1;
      if (done % 180 === 0 || done === count) {
        const dt = (Date.now() - t0) / 1000;
        console.log(
          `[Worker ${workerIdx}] ${done}/${count} (${((done / count) * 100).toFixed(0)}%) — ${(done / dt).toFixed(1)} fps`
        );
      }
    }

    ff.stdin.end();
    await new Promise((resolve, reject) => {
      ff.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`Worker ${workerIdx} FFmpeg failed (${code}): ${ffErr.slice(-600)}`));
      });
    });
  } finally {
    await browser.close();
  }
}

function runFfmpeg(ffmpegPath, args, label) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => {
      err += d.toString();
    });
    p.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${label} failed (${code}): ${err.slice(-800)}`));
    });
  });
}

async function main() {
  const chromePath = findChrome();
  const stageUrl = pathToFileURL(path.join(__dirname, "stage.html")).href + "?manual=1";
  console.log(`Browser executable: ${chromePath}`);

  if (MODE === "keyframes") {
    const browser = await launchBrowser(chromePath);
    try {
      const page = await browser.newPage();
      await page.goto(stageUrl, { waitUntil: "networkidle0" });

      await page.evaluate(() => window.__renderCover());
      await waitPaint(page);
      const coverPath = path.join(OUT_DIR, "PrismGlass-Cover-1080p.png");
      await page.screenshot({ path: coverPath, type: "png" });
      console.log(`Saved cover: ${coverPath}`);

      const sampleTimes = [
        { t: 2.1, name: "01_hook_midnight_refract" },
        { t: 9.5, name: "02_cascade_6themes" },
        { t: 12.6, name: "03_midnight_solo_zoom" },
        { t: 16.4, name: "04_hero_brand" },
        { t: 22.2, name: "05_sweep_typo" },
        { t: 25.4, name: "06_typo_forest" },
        { t: 26.7, name: "07_typo_morandi" },
        { t: 29.5, name: "08_theme_spacegray" },
        { t: 31.4, name: "09_theme_obsidian" },
        { t: 33.3, name: "10_theme_slateblue" },
        { t: 35.2, name: "11_theme_frosted" },
        { t: 37.2, name: "12_theme_mistblue" },
      ];

      const framesDir = path.join(OUT_DIR, "keyframes");
      fs.rmSync(framesDir, { recursive: true, force: true });
      fs.mkdirSync(framesDir, { recursive: true });
      const t0 = Date.now();
      for (const s of sampleTimes) {
        await page.evaluate((sec) => window.__renderFrame(sec), s.t);
        await waitPaint(page);
        await page.screenshot({ path: path.join(framesDir, `${s.name}.png`), type: "png" });
      }
      console.log(`Captured ${sampleTimes.length} keyframes in ${((Date.now() - t0) / 1000).toFixed(2)}s`);

      const pyCode = [
        "from PIL import Image",
        "import glob, sys",
        "files = sorted(glob.glob(sys.argv[1] + '/*.png'))",
        "tw, th = 640, 360",
        "cols, rows = 2, (len(files)+1)//2",
        "sheet = Image.new('RGB', (tw*cols, th*rows), (6, 9, 18))",
        "for i, f in enumerate(files):",
        "    im = Image.open(f).resize((tw, th), Image.Resampling.LANCZOS)",
        "    sheet.paste(im, ((i%cols)*tw, (i//cols)*th))",
        "sheet.save(sys.argv[2])",
        "print('Saved contact sheet:', sys.argv[2])",
      ].join("\n");
      spawnSync("python", ["-c", pyCode, framesDir, path.join(OUT_DIR, "PrismGlass-Keyframes.png")], {
        stdio: "inherit",
      });
    } finally {
      await browser.close();
    }
    return;
  }

  if (MODE === "video") {
    const ffmpegPath = findFfmpeg();
    const wavPath = path.join(OUT_DIR, "soundtrack.wav");
    const silentMp4 = path.join(OUT_DIR, "PrismGlass-Promo-1080p60-Silent.mp4");
    const finalMp4 = path.join(OUT_DIR, "PrismGlass-Promo-1080p60.mp4");
    const segDir = path.join(OUT_DIR, "_segments");
    fs.mkdirSync(segDir, { recursive: true });

    console.log(`Synthesizing soundtrack -> ${wavPath}`);
    spawnSync("python", [path.join(__dirname, "audio_synth.py"), wavPath], { stdio: "inherit" });

    const tStart = Date.now();
    console.log(`Rendering ${TOTAL_FRAMES} frames (${DURATION}s @ ${FPS}fps) with ${WORKERS} dedicated Chrome instances...`);

    const chunkSize = Math.ceil(TOTAL_FRAMES / WORKERS);
    const jobs = [];
    const segPaths = [];
    for (let w = 0; w < WORKERS; w++) {
      const startFrame = w * chunkSize;
      const endFrame = Math.min(TOTAL_FRAMES, startFrame + chunkSize);
      if (startFrame >= endFrame) break;
      const segPath = path.join(segDir, `seg_${w}.mp4`);
      segPaths.push(segPath);
      jobs.push(
        renderSegment({
          chromePath,
          stageUrl,
          ffmpegPath,
          workerIdx: w,
          startFrame,
          endFrame,
          segPath,
        })
      );
    }

    await Promise.all(jobs);
    console.log(`All ${segPaths.length} segments rendered in ${((Date.now() - tStart) / 1000).toFixed(1)}s. Concatenating...`);

    const concatListPath = path.join(segDir, "concat.txt");
    fs.writeFileSync(
      concatListPath,
      segPaths.map((p) => `file '${p.replace(/\\/g, "/")}'`).join("\n") + "\n",
      "utf8"
    );

    await runFfmpeg(
      ffmpegPath,
      [
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        concatListPath,
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        silentMp4,
      ],
      "Concat silent video"
    );

    await runFfmpeg(
      ffmpegPath,
      [
        "-y",
        "-i",
        silentMp4,
        "-i",
        wavPath,
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "256k",
        "-shortest",
        "-movflags",
        "+faststart",
        finalMp4,
      ],
      "Mux audio soundtrack"
    );

    fs.rmSync(segDir, { recursive: true, force: true });

    const statFinal = fs.statSync(finalMp4);
    const statSilent = fs.statSync(silentMp4);
    console.log(`TOTAL TIME: ${((Date.now() - tStart) / 1000).toFixed(1)}s`);
    console.log(`FINAL VIDEO: ${finalMp4} (${(statFinal.size / 1024 / 1024).toFixed(2)} MB)`);
    console.log(`SILENT MASTER: ${silentMp4} (${(statSilent.size / 1024 / 1024).toFixed(2)} MB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
