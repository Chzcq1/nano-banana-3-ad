#!/usr/bin/env node
/**
 * Deterministic Playwright-Core renderer for Nano Banana 3 ("Today, pixels become layers.")
 * Supports:
 *   --mode stills | full
 *   --aspect 9x16 | 16x9
 *   --safe-zone (adds IG Safe Zone guide overlay on stills)
 *   --start <frame> --end <frame> (resumable chunked rendering)
 */
import fs from 'fs';
import path from 'path';
import http from 'http';
import { chromium } from 'playwright-core';

const ROOT = '/home/antigravity/nano-banana-3';
const args = process.argv.slice(2);
const getArg = (flag, def = null) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const hasFlag = (flag) => args.includes(flag);

const MODE = getArg('--mode', 'stills');
const ASPECT = getArg('--aspect', '9x16');
const SAFE_ZONE = hasFlag('--safe-zone');
const START_F = parseInt(getArg('--start', '0'), 10);
const END_F = parseInt(getArg('--end', '779'), 10);

const DIMS = ASPECT === '16x9' ? { w: 1920, h: 1080 } : { w: 1080, h: 1920 };

// Key representative frames for all 13 scenes (S1..S13)
const STILL_SHOTS = [
  { id: 'S01a_hook_slam',   frame: 16 },   // 0.53s — ภาพนิ่ง
  { id: 'S01b_hook_final',  frame: 48 },   // 1.60s — ได้เอง.
  { id: 'S02_sparkle_gem',  frame: 98 },   // 3.27s — Gemini + Sparkle
  { id: 'S03_drop1_3d',     frame: 129 },  // 4.30s — Glossy 3D NANO BANANA 3
  { id: 'S04_phone_picker', frame: 192 },  // 6.40s — Phone + Nano Banana 3 picker
  { id: 'S05_image_ui_q',   frame: 266 },  // 8.87s — อยากแก้อะไรในภาพนี้?
  { id: 'S06_kinetic_type', frame: 328 },  // 10.93s — แยกวัตถุเป็นเลเยอร์ พร้อมพื้นโปร่งใส
  { id: 'S07_prompt_chips', frame: 344 },  // 11.47s — Prompt + @Art Toy + #FACC15
  { id: 'S08_send_bloom',   frame: 372 },  // 12.40s — Send button click & bloom
  { id: 'S09_3d_layers',    frame: 445 },  // 14.83s — White Stage 3D Isometric 3 layers
  { id: 'S10_drop2_hex',    frame: 530 },  // 17.67s — คุมได้ทุกพิกเซล. เป๊ะทุกโค้ดสี.
  { id: 'S11_try_mockups',  frame: 595 },  // 19.83s — Browser + Phone + Alpha PNG stickers
  { id: 'S12_google_g',     frame: 680 },  // 22.67s — Official Google G + Sparkle blink
  { id: 'S13_end_card',     frame: 750 },  // 25.00s — @shz_axen + CTA
];

// Simple static file server for ROOT
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.woff2':'font/woff2',
  '.ttf':  'font/ttf',
  '.png':  'image/png',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const filePath = path.join(ROOT, decodeURIComponent(cleanUrl));
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function main() {
  const { server, port } = await startServer();
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--disable-dev-shm-usage',
    ],
  });

  try {
    const page = await browser.newPage({
      viewport: { width: DIMS.w, height: DIMS.h },
      deviceScaleFactor: 1,
    });
    page.on('console', (m) => {
      if (m.type() === 'error') console.error('[PAGE ERR]', m.text());
    });
    page.on('pageerror', (e) => console.error('[PAGE EXC]', e));

    const url = `http://127.0.0.1:${port}/src/index.html?w=${DIMS.w}&h=${DIMS.h}`;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__READY__ === true || window.__INIT_ERROR__, { timeout: 25000 });
    const initErr = await page.evaluate(() => window.__INIT_ERROR__ || null);
    if (initErr) throw new Error(`Page init failed: ${initErr}`);

    if (MODE === 'stills') {
      const outDir = path.join(ROOT, 'out', 'stills', `${ASPECT}${SAFE_ZONE ? '_safe' : ''}`);
      fs.mkdirSync(outDir, { recursive: true });
      const t0 = Date.now();
      for (const s of STILL_SHOTS) {
        await page.evaluate(
          ({ frame, safeZone }) => window.renderFrame(frame, { quality: 'still', safeZone }),
          { frame: s.frame, safeZone: SAFE_ZONE }
        );
        const outPath = path.join(outDir, `${s.id}_f${String(s.frame).padStart(3, '0')}.png`);
        await page.screenshot({ path: outPath, type: 'png' });
        console.log(`Rendered still ${s.id} (f${s.frame}) -> ${path.basename(outPath)}`);
      }
      console.log(`Done ${STILL_SHOTS.length} stills (${ASPECT}, safeZone=${SAFE_ZONE}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    } else {
      const outDir = path.join(ROOT, 'out', `frames_${ASPECT}`);
      fs.mkdirSync(outDir, { recursive: true });
      const t0 = Date.now();
      let rendered = 0;
      for (let f = START_F; f <= END_F; f++) {
        const outPath = path.join(outDir, `frame_${String(f).padStart(4, '0')}.jpg`);
        if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) continue;
        await page.evaluate((frame) => window.renderFrame(frame, { quality: 'full', safeZone: false }), f);
        await page.screenshot({ path: outPath, type: 'jpeg', quality: 94 });
        rendered++;
        if (rendered % 30 === 0 || f === END_F) {
          const el = (Date.now() - t0) / 1000;
          console.log(`[${ASPECT}] f${f}/${END_F} (${rendered} new frames, ${el.toFixed(1)}s, ${(el / Math.max(1, rendered)).toFixed(2)}s/f)`);
        }
      }
      console.log(`Finished chunk ${START_F}..${END_F} (${ASPECT}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
