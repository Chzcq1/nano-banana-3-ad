#!/usr/bin/env node
/**
 * Playwright HTML/CSS/SVG Renderer v2 (Google Keynote Reference Rebuild)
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

const STILL_SHOTS = [
  { id: 'S01a_hook_slam',   frame: 16 },
  { id: 'S01b_hook_final',  frame: 48 },
  { id: 'S02_gemini_rev',   frame: 98 },
  { id: 'S03_3d_nb3_drop',  frame: 129 },
  { id: 'S04_phone_home',   frame: 190 },
  { id: 'S05_magenta_ui',   frame: 266 },
  { id: 'S06_kinetic_type', frame: 328 },
  { id: 'S07_prompt_chips', frame: 344 },
  { id: 'S08_send_orb',     frame: 369 },
  { id: 'S09_white_cards',  frame: 445 },
  { id: 'S10a_blue_typing',  frame: 490 },
  { id: 'S10_blue_grid',    frame: 530 },
  { id: 'S11_experience',   frame: 595 },
  { id: 'S12_google_g',     frame: 680 },
  { id: 'S13_end_card',     frame: 750 },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.woff2':'font/woff2',
  '.ttf':  'font/ttf',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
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
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  const { server, port } = await startServer();
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage({ viewport: { width: DIMS.w, height: DIMS.h }, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${port}/src/keynote_v2.html?w=${DIMS.w}&h=${DIMS.h}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__READY__ === true, { timeout: 20000 });

    if (MODE === 'stills') {
      const outDir = path.join(ROOT, 'out', 'stills_v2', `${ASPECT}${SAFE_ZONE ? '_safe' : ''}`);
      fs.mkdirSync(outDir, { recursive: true });
      const t0 = Date.now();
      for (const s of STILL_SHOTS) {
        await page.evaluate(({ frame, safeZone }) => window.renderFrame(frame, { safeZone }), { frame: s.frame, safeZone: SAFE_ZONE });
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        const outPath = path.join(outDir, `${s.id}_f${String(s.frame).padStart(3, '0')}.png`);
        await page.screenshot({ path: outPath, type: 'png' });
        console.log(`Rendered v2 still ${s.id} -> ${path.basename(outPath)}`);
      }
      console.log(`Done ${STILL_SHOTS.length} v2 stills (${ASPECT}, safe=${SAFE_ZONE}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    } else {
      const outDir = path.join(ROOT, 'out', `frames_v2_${ASPECT}`);
      fs.mkdirSync(outDir, { recursive: true });
      const t0 = Date.now();
      let rendered = 0;
      for (let f = START_F; f <= END_F; f++) {
        const outPath = path.join(outDir, `frame_${String(f).padStart(4, '0')}.jpg`);
        if (fs.existsSync(outPath) && fs.statSync(outPath).size > 2000) continue;
        await page.evaluate((frame) => window.renderFrame(frame, { safeZone: false }), f);
        await page.screenshot({ path: outPath, type: 'jpeg', quality: 94 });
        rendered++;
        if (rendered % 60 === 0 || f === END_F) {
          const el = (Date.now() - t0) / 1000;
          console.log(`[v2 ${ASPECT}] f${f}/${END_F} (${rendered} new, ${el.toFixed(1)}s, ${(el / Math.max(1, rendered)).toFixed(2)}s/f)`);
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
