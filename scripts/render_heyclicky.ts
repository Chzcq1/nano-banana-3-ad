#!/usr/bin/env bun
/**
 * Deterministic Playwright frame renderer for src/heyclicky_clone.html
 * Supports both 10fps PNG verification against reanimate and 30fps MP4 export with audio.
 */
import fs from "fs";
import path from "path";
import http from "http";
import { spawnSync } from "child_process";
import { chromium } from "/home/antigravity/reanimate/skills/reanimate/scripts/node_modules/playwright/index.mjs";

const ROOT = "/home/antigravity/Chzcq1/nano-banana-3-ad";
const FFMPEG = "/home/antigravity/reanimate/skills/reanimate/scripts/node_modules/ffmpeg-static/ffmpeg";

const args = process.argv.slice(2);
const getArg = (flag: string, def: string) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const HTML_PATH = getArg("--html", "src/heyclicky_clone.html");
const OUT_DIR = path.resolve(ROOT, getArg("--out", ".reanimate/drive-clone/clone-1/frames"));
const FPS = parseFloat(getArg("--fps", "10"));
const COUNT = parseInt(getArg("--count", "351"), 10);
const MP4_OUT = getArg("--mp4", "");

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};

function startServer(): Promise<{ server: http.Server; port: number }> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      const filePath = path.join(ROOT, decodeURIComponent(cleanUrl));
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address() as any;
      resolve({ server, port: addr.port });
    });
  });
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const { server, port } = await startServer();
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage({
      viewport: { width: 1276, height: 718 },
      deviceScaleFactor: 1,
    });
    await page.goto(`http://127.0.0.1:${port}/${HTML_PATH}?render=1`, {
      waitUntil: "networkidle",
    });
    await page.waitForFunction(() => (window as any).__READY__ === true, { timeout: 20000 });

    const t0 = Date.now();
    for (let i = 0; i < COUNT; i++) {
      const tSec = FPS === 10 ? (i + 0.5) / FPS : i / FPS;
      await page.evaluate(async (t: number) => {
        (window as any).renderFrame(t);
        // Ensure any swapped <img> has finished decoding before screenshot
        const imgs = Array.from(document.querySelectorAll(".scene.active img")) as HTMLImageElement[];
        await Promise.all(
          imgs.map((img) =>
            img.complete && img.naturalWidth > 0
              ? img.decode().catch(() => {})
              : new Promise((res) => {
                  img.onload = () => img.decode().catch(() => {}).finally(() => res(null));
                  img.onerror = () => res(null);
                })
          )
        );
      }, tSec);

      const fname = `${String(i + 1).padStart(4, "0")}.png`;
      await page.screenshot({ path: path.join(OUT_DIR, fname), type: "png" });
      if ((i + 1) % 50 === 0 || i === COUNT - 1) {
        console.log(`Rendered ${i + 1}/${COUNT} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      }
    }

    // Write frames.json so reanimate compare.ts / sheet.ts know the fps
    fs.writeFileSync(
      path.join(OUT_DIR, "frames.json"),
      JSON.stringify({ fps: FPS, width: 1276, height: 718, count: COUNT }, null, 2)
    );

    if (MP4_OUT) {
      const mp4Path = path.resolve(ROOT, MP4_OUT);
      fs.mkdirSync(path.dirname(mp4Path), { recursive: true });
      const audioPath = path.join(ROOT, "assets/heyclicky/audio.m4a");
      const ffArgs = [
        "-y",
        "-framerate", String(FPS),
        "-i", path.join(OUT_DIR, "%04d.png"),
        "-i", audioPath,
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "16",
        "-preset", "medium",
        "-c:a", "copy",
        "-shortest",
        mp4Path,
      ];
      const r = spawnSync(FFMPEG, ffArgs, { stdio: "inherit" });
      if (r.status !== 0) throw new Error(`ffmpeg failed with status ${r.status}`);
      console.log(`Exported MP4 -> ${mp4Path}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
