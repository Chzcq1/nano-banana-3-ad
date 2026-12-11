// Shared Toolkit: Colors, Layout/IG Safe Zone, Easing, Official Logos, UI Mockups, Alpha PNG Stickers

export const COLORS = {
  navy: '#0B1020',
  navyDeep: '#060913',
  navyCard: '#121930',
  white: '#FFFFFF',
  offWhite: '#F8FAFC',
  ink: '#0F172A',
  inkMuted: '#475569',
  gold: '#FACC15',
  goldDeep: '#EAB308',
  blue: '#4285F4',
  purple: '#9B72CB',
  pink: '#D96570',
  red: '#EA4335',
  green: '#34A853',
  dotBlue: 'rgba(96, 165, 250, 0.24)',
};

export const FONT_LATIN = '"Google Sans Flex", "Inter", system-ui, sans-serif';
export const FONT_THAI = '"Noto Sans Thai", "Google Sans Flex", sans-serif';
export const FONT_MIX = '"Google Sans Flex", "Noto Sans Thai", sans-serif';
export const FONT_MONO = '"IBM Plex Mono", ui-monospace, monospace';

// Math & C1-continuous easing utilities
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const remap = (v, a, b, c = 0, d = 1) => lerp(c, d, clamp((v - a) / (b - a || 1e-6), 0, 1));
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOutQuart = (t) => 1 - Math.pow(1 - clamp(t), 4);
export const easeOutQuint = (t) => 1 - Math.pow(1 - clamp(t), 5);
export const easeOutExpo = (t) => (clamp(t) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
export const easeInOutQuint = (t) => {
  t = clamp(t);
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
};
export const easeOutBack = (t, s = 1.35) => {
  t = clamp(t);
  return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
};
export const smoothstep = (t) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};

// C1 Catmull-Rom 1D spline over keyframes [{t, v}]
export function evalSpline(keys, t) {
  if (t <= keys[0].t) return keys[0].v;
  if (t >= keys[keys.length - 1].t) return keys[keys.length - 1].v;
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const p0 = keys[Math.max(0, i - 1)].v;
  const p1 = keys[i].v;
  const p2 = keys[i + 1].v;
  const p3 = keys[Math.min(keys.length - 1, i + 2)].v;
  const u = (t - keys[i].t) / (keys[i + 1].t - keys[i].t || 1e-6);
  const u2 = u * u;
  const u3 = u2 * u;
  return 0.5 * (
    (2 * p1) +
    (-p0 + p2) * u +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * u3
  );
}

// Deterministic hash for stars/bokeh
export function hash1(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Compute native layout metrics (9:16 vs 16:9 — zero cropping)
export function getLayout(W, H) {
  const isVertical = H > W;
  const safeTop = isVertical ? Math.round(H * 0.20) : Math.round(H * 0.08);       // 384px on 9:16
  const safeBottom = isVertical ? Math.round(H * 0.22) : Math.round(H * 0.09);    // 422px on 9:16
  const safeLeft = isVertical ? Math.round(W * 0.07) : Math.round(W * 0.06);      // 76px on 9:16
  const safeRight = isVertical ? Math.round(W * 0.07) : Math.round(W * 0.06);
  const safeW = W - safeLeft - safeRight;
  const safeH = H - safeTop - safeBottom;
  const cx = W * 0.5;
  const cy = safeTop + safeH * 0.5; // True optical center inside safe zone!
  const u = Math.min(W, H) / 1080;  // Reference scale unit (1.0 on both 1080x1920 & 1920x1080)
  return { W, H, isVertical, safeTop, safeBottom, safeLeft, safeRight, safeW, safeH, cx, cy, u };
}

// Rounded rectangle path helper
export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// Offscreen cached dot-grid canvas (eliminates ~1,000 arc() calls per frame/sub-frame!)
let _dotGridCache = null;
function getDotGridTile(W, H, u) {
  const step = Math.round(44 * u);
  const key = `${W}x${H}_${step}`;
  if (_dotGridCache && _dotGridCache.key === key) return _dotGridCache;
  const c = document.createElement('canvas');
  c.width = W + step * 2;
  c.height = H + step * 2;
  const gctx = c.getContext('2d');
  gctx.fillStyle = 'rgba(96, 165, 250, 0.22)';
  const r = 1.8 * u;
  for (let x = 0; x < c.width; x += step) {
    for (let y = 0; y < c.height; y += step) {
      gctx.beginPath();
      gctx.arc(x, y, r, 0, Math.PI * 2);
      gctx.fill();
    }
  }
  _dotGridCache = { key, canvas: c, step };
  return _dotGridCache;
}

// Dark Navy background with light-blue animated dot grid
export function drawDarkNavyGrid(ctx, L, t, opts = {}) {
  const { W, H, u } = L;
  const tile = getDotGridTile(W, H, u);
  const step = tile.step;
  const driftX = (((opts.driftX ?? t * 14) % step) + step) % step;
  const driftY = (((opts.driftY ?? t * 9) % step) + step) % step;
  const gridAlpha = opts.gridAlpha ?? 1.0;

  // Base deep gradient
  const bg = ctx.createRadialGradient(L.cx, L.cy, 40 * u, L.cx, L.cy, Math.max(W, H) * 0.78);
  bg.addColorStop(0, '#131C38');
  bg.addColorStop(0.55, COLORS.navy);
  bg.addColorStop(1, COLORS.navyDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient blue/purple keynote glow
  if (opts.ambientGlow !== false) {
    const g1 = ctx.createRadialGradient(
      L.cx - 180 * u * Math.sin(t * 0.6),
      L.cy - 140 * u * Math.cos(t * 0.5),
      10,
      L.cx,
      L.cy,
      560 * u
    );
    g1.addColorStop(0, 'rgba(66, 133, 244, 0.14)');
    g1.addColorStop(0.55, 'rgba(155, 114, 203, 0.06)');
    g1.addColorStop(1, 'rgba(11, 16, 32, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);
  }

  // Light-blue dot grid (1 fast GPU/CPU blit from cached tile)
  if (gridAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = gridAlpha;
    ctx.drawImage(tile.canvas, -step + driftX, -step + driftY);
    ctx.restore();
  }
}

// Clean White Keynote Stage with soft Pastel Rainbow ambient aura
export function drawWhitePastelStage(ctx, L, t, opts = {}) {
  const { W, H, u } = L;
  const intensity = opts.intensity ?? 1.0;

  ctx.fillStyle = COLORS.white;
  ctx.fillRect(0, 0, W, H);

  // Subtle pastel rainbow blobs drifting smoothly (never static)
  const blobs = [
    { x: W * 0.22 + Math.sin(t * 0.7) * 60 * u, y: H * 0.26 + Math.cos(t * 0.5) * 40 * u, r: 420 * u, c: `rgba(66, 133, 244, ${(0.11 * intensity).toFixed(3)})` },
    { x: W * 0.78 + Math.cos(t * 0.6) * 55 * u, y: H * 0.30 + Math.sin(t * 0.8) * 45 * u, r: 400 * u, c: `rgba(217, 101, 112, ${(0.10 * intensity).toFixed(3)})` },
    { x: W * 0.52 + Math.sin(t * 0.9) * 50 * u, y: H * 0.74 + Math.cos(t * 0.6) * 40 * u, r: 450 * u, c: `rgba(250, 204, 21, ${(0.12 * intensity).toFixed(3)})` },
    { x: W * 0.26 + Math.cos(t * 0.8) * 45 * u, y: H * 0.68 + Math.sin(t * 0.7) * 45 * u, r: 380 * u, c: `rgba(155, 114, 203, ${(0.10 * intensity).toFixed(3)})` },
  ];
  for (const b of blobs) {
    const g = ctx.createRadialGradient(b.x, b.y, 10, b.x, b.y, b.r);
    g.addColorStop(0, b.c);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // Ultra-subtle studio dot grid on white
  if (opts.dots) {
    const step = 48 * u;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.045)';
    const dx = (t * 8) % step;
    for (let x = dx; x < W; x += step) {
      for (let y = 0; y < H; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.4 * u, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// Gemini Gradient (Blue -> Purple -> Pink -> Red)
export function makeGeminiGradient(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0.0, '#4285F4');
  g.addColorStop(0.38, '#9B72CB');
  g.addColorStop(0.72, '#D96570');
  g.addColorStop(1.0, '#EA4335');
  return g;
}

// Draw official Wikimedia Commons SVG logo (NEVER redrawn — move, scale, fade, mask only)
export function drawOfficialLogo(ctx, img, cx, cy, size, alpha = 1, rot = 0) {
  if (!img || !img.complete || alpha <= 0.001 || size <= 0.5) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(cx, cy);
  if (rot) ctx.rotate(rot);
  ctx.drawImage(img, -size * 0.5, -size * 0.5, size, size);
  ctx.restore();
}

// Draw Alpha PNG transparency checkerboard inside current clip or rect
export function drawCheckerboard(ctx, x, y, w, h, cell = 16) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#E2E8F0';
  for (let yy = y; yy < y + h; yy += cell) {
    const row = Math.floor((yy - y) / cell);
    for (let xx = x; xx < x + w; xx += cell) {
      const col = Math.floor((xx - x) / cell);
      if ((row + col) % 2 === 1) {
        ctx.fillRect(xx, yy, cell, cell);
      }
    }
  }
  ctx.restore();
}

// Draw Hex Color Swatch Chip (e.g. #FACC15, #4285F4)
export function drawHexChip(ctx, x, y, hex, label, u, opts = {}) {
  const dark = opts.dark ?? true;
  const scale = opts.scale ?? 1;
  const alpha = opts.alpha ?? 1;
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const fontSize = 26 * u;
  ctx.font = `700 ${fontSize}px ${FONT_MONO}`;
  const hexW = ctx.measureText(hex).width;
  const subW = label ? (ctx.font = `600 ${20 * u}px ${FONT_MIX}`, ctx.measureText(label).width + 16 * u) : 0;
  const padX = 22 * u;
  const swatchR = 15 * u;
  const h = 58 * u;
  const w = padX * 2 + swatchR * 2 + 16 * u + hexW + subW;

  // Shadow
  ctx.shadowColor = dark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.12)';
  ctx.shadowBlur = 24 * u;
  ctx.shadowOffsetY = 8 * u;

  roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, h * 0.5);
  ctx.fillStyle = dark ? 'rgba(18, 25, 48, 0.92)' : 'rgba(255, 255, 255, 0.96)';
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.lineWidth = 2 * u;
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)';
  ctx.stroke();

  // Swatch dot
  const sx = -w * 0.5 + padX + swatchR;
  ctx.beginPath();
  ctx.arc(sx, 0, swatchR, 0, Math.PI * 2);
  ctx.fillStyle = hex;
  ctx.fill();
  ctx.lineWidth = 2 * u;
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.stroke();

  // Hex text
  ctx.font = `700 ${fontSize}px ${FONT_MONO}`;
  ctx.fillStyle = dark ? '#FFFFFF' : COLORS.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(hex, sx + swatchR + 14 * u, 1 * u);

  if (label) {
    ctx.font = `600 ${20 * u}px ${FONT_MIX}`;
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.65)' : COLORS.inkMuted;
    ctx.fillText(label, sx + swatchR + 14 * u + hexW + 14 * u, 1 * u);
  }

  ctx.restore();
}

// Draw @Style Preset Chip (e.g. @Art Toy, @Macro Shot)
export function drawStyleChip(ctx, x, y, text, u, opts = {}) {
  const active = opts.active ?? false;
  const dark = opts.dark ?? true;
  const alpha = opts.alpha ?? 1;
  const scale = opts.scale ?? 1;
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const fontSize = (opts.fontSize ?? 24) * u;
  ctx.font = `600 ${fontSize}px ${FONT_MIX}`;
  const tw = ctx.measureText(text).width;
  const padX = 24 * u;
  const h = (opts.height ?? 54) * u;
  const w = tw + padX * 2;

  roundRectPath(ctx, -w * 0.5, -h * 0.5, w, h, h * 0.5);
  if (active) {
    ctx.fillStyle = COLORS.navy;
    ctx.fill();
    ctx.lineWidth = 2.5 * u;
    ctx.strokeStyle = COLORS.gold;
    ctx.stroke();
  } else {
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.06)';
    ctx.fill();
    ctx.lineWidth = 1.5 * u;
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.12)';
    ctx.stroke();
  }

  ctx.fillStyle = active ? COLORS.gold : (dark ? '#FFFFFF' : COLORS.ink);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 1 * u);
  ctx.restore();
}

// Code-drawn 3D-shaded Banana Art Toy Character (used in S9 layers & S11 Alpha PNG stickers)
export function drawBananaArtToy(ctx, cx, cy, size, t = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 240;
  ctx.scale(s, s);

  // Soft drop shadow
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 96, 62, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Main glossy crescent banana vinyl toy body
  ctx.save();
  ctx.rotate(Math.sin(t * 2.2) * 0.04);
  ctx.beginPath();
  ctx.moveTo(-42, -88);
  ctx.bezierCurveTo(38, -96, 86, -24, 62, 56);
  ctx.bezierCurveTo(44, 102, -32, 106, -58, 62);
  ctx.bezierCurveTo(-76, 30, -48, -14, -30, -44);
  ctx.bezierCurveTo(-20, -62, -62, -78, -42, -88);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(-50, -90, 70, 95);
  bodyGrad.addColorStop(0, '#FEF08A');
  bodyGrad.addColorStop(0.42, '#FACC15');
  bodyGrad.addColorStop(0.85, '#EAB308');
  bodyGrad.addColorStop(1, '#CA8A04');
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#A16207';
  ctx.stroke();

  // Specular vinyl highlight
  ctx.beginPath();
  ctx.ellipse(22, -26, 16, 42, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fill();

  // Stem cap
  roundRectPath(ctx, -46, -104, 24, 20, 6);
  ctx.fillStyle = '#422006';
  ctx.fill();

  // Cute designer-toy visor glasses (Google Blue tint)
  roundRectPath(ctx, -28, -18, 72, 30, 15);
  const visorGrad = ctx.createLinearGradient(-28, -18, 44, 12);
  visorGrad.addColorStop(0, '#1E3A8A');
  visorGrad.addColorStop(0.5, '#4285F4');
  visorGrad.addColorStop(1, '#93C5FD');
  ctx.fillStyle = visorGrad;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // Visor gleam
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(4, -12);
  ctx.lineTo(-6, 6);
  ctx.lineTo(-22, 6);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();

  // Tiny cheerful smile
  ctx.beginPath();
  ctx.arc(8, 28, 12, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#422006';
  ctx.stroke();

  // Little sneakers
  roundRectPath(ctx, -32, 78, 26, 16, 8);
  ctx.fillStyle = '#4285F4';
  ctx.fill();
  roundRectPath(ctx, 10, 78, 26, 16, 8);
  ctx.fillStyle = '#EA4335';
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

// Code-drawn Alpha PNG Sticker Badge (floating around S11)
export function drawAlphaSticker(ctx, x, y, size, kind, t, u) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 1.8 + x * 0.01) * 0.08);

  // White die-cut sticker border + drop shadow
  ctx.shadowColor = 'rgba(15, 23, 42, 0.18)';
  ctx.shadowBlur = 22 * u;
  ctx.shadowOffsetY = 10 * u;

  const r = size * 0.5;
  if (kind === 'banana') {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 6 * u, 0, Math.PI * 2);
    ctx.clip();
    drawCheckerboard(ctx, -r, -r, r * 2, r * 2, 12 * u);
    ctx.restore();
    drawBananaArtToy(ctx, 0, 2 * u, size * 0.72, t);
  } else if (kind === 'hex') {
    roundRectPath(ctx, -r, -r * 0.62, r * 2, r * 1.24, 22 * u);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    roundRectPath(ctx, -r + 8 * u, -r * 0.62 + 8 * u, r * 2 - 16 * u, r * 0.72, 14 * u);
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
    ctx.font = `700 ${19 * u}px ${FONT_MONO}`;
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('#FACC15', 0, r * 0.34);
  } else if (kind === 'svg') {
    roundRectPath(ctx, -r * 0.9, -r * 0.65, r * 1.8, r * 1.3, 22 * u);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    roundRectPath(ctx, -r * 0.9 + 7 * u, -r * 0.65 + 7 * u, r * 1.8 - 14 * u, r * 1.3 - 14 * u, 16 * u);
    ctx.fillStyle = COLORS.navy;
    ctx.fill();
    // Vector handles
    ctx.strokeStyle = COLORS.blue;
    ctx.lineWidth = 2.5 * u;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, r * 0.2);
    ctx.bezierCurveTo(-r * 0.2, -r * 0.4, r * 0.2, -r * 0.4, r * 0.5, r * 0.2);
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    for (const [px, py] of [[-r * 0.5, r * 0.2], [0, -r * 0.25], [r * 0.5, r * 0.2]]) {
      ctx.fillRect(px - 4 * u, py - 4 * u, 8 * u, 8 * u);
    }
    ctx.font = `700 ${18 * u}px ${FONT_MONO}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SVG 8K', 0, r * 0.36);
  } else {
    // Alpha PNG checker pill
    roundRectPath(ctx, -r * 0.95, -r * 0.55, r * 1.9, r * 1.1, 22 * u);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save();
    roundRectPath(ctx, -r * 0.95 + 7 * u, -r * 0.55 + 7 * u, r * 1.9 - 14 * u, r * 1.1 - 14 * u, 16 * u);
    ctx.clip();
    drawCheckerboard(ctx, -r, -r, r * 2, r * 2, 11 * u);
    ctx.restore();
    ctx.font = `800 ${19 * u}px ${FONT_LATIN}`;
    ctx.fillStyle = COLORS.navy;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ALPHA PNG', 0, 1 * u);
  }

  ctx.restore();
}

// Realistic Gemini Mobile Phone Mockup (used in S4 and S11)
export function drawGeminiPhone(ctx, cx, cy, phoneW, phoneH, u, assets, opts = {}) {
  const {
    dark = false,
    greeting = 'สวัสดี, @shz_axen',
    modelName = 'Nano Banana 3',
    sparkleGlow = 0,
    neonRim = false,
    promptText = '',
    showPicker = true,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);

  const radius = 52 * u;

  // Optional neon rainbow outer rim (S11)
  if (neonRim) {
    ctx.save();
    ctx.shadowColor = 'rgba(66, 133, 244, 0.45)';
    ctx.shadowBlur = 38 * u;
    roundRectPath(ctx, -phoneW * 0.5 - 4 * u, -phoneH * 0.5 - 4 * u, phoneW + 8 * u, phoneH + 8 * u, radius + 4 * u);
    ctx.strokeStyle = makeGeminiGradient(ctx, -phoneW * 0.5, -phoneH * 0.5, phoneW * 0.5, phoneH * 0.5);
    ctx.lineWidth = 6 * u;
    ctx.stroke();
    ctx.restore();
  }

  // Phone chassis drop shadow
  ctx.shadowColor = 'rgba(15, 23, 42, 0.26)';
  ctx.shadowBlur = 46 * u;
  ctx.shadowOffsetY = 22 * u;

  // Metallic bezel
  roundRectPath(ctx, -phoneW * 0.5, -phoneH * 0.5, phoneW, phoneH, radius);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3 * u;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.stroke();

  // Inner screen
  const pad = 12 * u;
  const sw = phoneW - pad * 2;
  const sh = phoneH - pad * 2;
  ctx.save();
  roundRectPath(ctx, -sw * 0.5, -sh * 0.5, sw, sh, radius - 10 * u);
  ctx.clip();

  ctx.fillStyle = dark ? '#0F1424' : '#FFFFFF';
  ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);

  // Subtle top pastel wash inside screen
  const sg = ctx.createRadialGradient(0, -sh * 0.25, 10, 0, -sh * 0.15, sw * 0.85);
  sg.addColorStop(0, dark ? 'rgba(66,133,244,0.18)' : 'rgba(66,133,244,0.08)');
  sg.addColorStop(0.6, dark ? 'rgba(250,204,21,0.06)' : 'rgba(250,204,21,0.06)');
  sg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);

  // Dynamic Island / camera pill
  roundRectPath(ctx, -46 * u, -sh * 0.5 + 14 * u, 92 * u, 22 * u, 11 * u);
  ctx.fillStyle = '#020617';
  ctx.fill();

  // Top app bar: Gemini + Model Picker Pill
  const topY = -sh * 0.5 + 64 * u;
  ctx.font = `700 ${21 * u}px ${FONT_LATIN}`;
  ctx.fillStyle = dark ? '#FFFFFF' : COLORS.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Gemini', -sw * 0.5 + 26 * u, topY);

  if (showPicker) {
    const pillW = 205 * u;
    const pillH = 36 * u;
    const pillX = sw * 0.5 - pillW - 22 * u;
    roundRectPath(ctx, pillX, topY - pillH * 0.5, pillW, pillH, pillH * 0.5);
    ctx.fillStyle = dark ? 'rgba(250, 204, 21, 0.16)' : '#FEF9C3';
    ctx.fill();
    ctx.lineWidth = 1.8 * u;
    ctx.strokeStyle = COLORS.gold;
    ctx.stroke();

    ctx.font = `700 ${15.5 * u}px ${FONT_LATIN}`;
    ctx.fillStyle = dark ? COLORS.gold : '#854D0E';
    ctx.textAlign = 'center';
    ctx.fillText(`✦ ${modelName} ▾`, pillX + pillW * 0.5, topY + 1 * u);
  }

  // Center official Gemini Sparkle + glow
  const spY = -sh * 0.12;
  if (sparkleGlow > 0.01) {
    const gg = ctx.createRadialGradient(0, spY, 4, 0, spY, 130 * u * (0.7 + sparkleGlow * 0.7));
    gg.addColorStop(0, `rgba(250, 204, 21, ${(0.55 * sparkleGlow).toFixed(3)})`);
    gg.addColorStop(0.45, `rgba(66, 133, 244, ${(0.35 * sparkleGlow).toFixed(3)})`);
    gg.addColorStop(1, 'rgba(66, 133, 244, 0)');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(0, spY, 140 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  drawOfficialLogo(ctx, assets.geminiSparkle, 0, spY, 72 * u * (1 + sparkleGlow * 0.22), 1);

  // Greeting text
  ctx.font = `700 ${28 * u}px ${FONT_MIX}`;
  ctx.fillStyle = makeGeminiGradient(ctx, -140 * u, spY + 60 * u, 140 * u, spY + 60 * u);
  ctx.textAlign = 'center';
  ctx.fillText(greeting, 0, spY + 72 * u);

  ctx.font = `500 ${18 * u}px ${FONT_THAI}`;
  ctx.fillStyle = dark ? 'rgba(255,255,255,0.65)' : COLORS.inkMuted;
  ctx.fillText('สร้างภาพ แยกเลเยอร์ 4K–8K', 0, spY + 108 * u);

  // Feature quick chips inside phone
  const chipY = spY + 162 * u;
  drawStyleChip(ctx, -78 * u, chipY, 'Layers', u * 0.72, { dark, active: false });
  drawStyleChip(ctx, 20 * u, chipY, 'Alpha PNG', u * 0.72, { dark, active: true });
  drawStyleChip(ctx, 118 * u, chipY, 'SVG', u * 0.72, { dark, active: false });

  // Bottom prompt bar
  const barW = sw - 36 * u;
  const barH = 56 * u;
  const barY = sh * 0.5 - barH - 26 * u;
  roundRectPath(ctx, -barW * 0.5, barY, barW, barH, barH * 0.5);
  ctx.fillStyle = dark ? 'rgba(255,255,255,0.08)' : '#F1F5F9';
  ctx.fill();
  ctx.lineWidth = 1.5 * u;
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.16)' : '#E2E8F0';
  ctx.stroke();

  ctx.font = `500 ${17 * u}px ${FONT_MIX}`;
  ctx.fillStyle = dark ? 'rgba(255,255,255,0.55)' : '#64748B';
  ctx.textAlign = 'left';
  ctx.fillText(promptText || 'ถาม Gemini หรือสร้างภาพ...', -barW * 0.5 + 22 * u, barY + barH * 0.5 + 1 * u);

  // Send dot
  ctx.beginPath();
  ctx.arc(barW * 0.5 - 28 * u, barY + barH * 0.5, 18 * u, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.blue;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${16 * u}px ${FONT_LATIN}`;
  ctx.textAlign = 'center';
  ctx.fillText('↑', barW * 0.5 - 28 * u, barY + barH * 0.5 + 1 * u);

  ctx.restore();
  ctx.restore();
}

// Realistic Desktop Browser Mockup (used in S11)
export function drawGeminiBrowser(ctx, cx, cy, bw, bh, u, assets, opts = {}) {
  const { greeting = 'สวัสดี, @shz_axen', neonRim = true } = opts;
  ctx.save();
  ctx.translate(cx, cy);

  const r = 24 * u;
  if (neonRim) {
    ctx.save();
    ctx.shadowColor = 'rgba(155, 114, 203, 0.35)';
    ctx.shadowBlur = 32 * u;
    roundRectPath(ctx, -bw * 0.5 - 3 * u, -bh * 0.5 - 3 * u, bw + 6 * u, bh + 6 * u, r + 3 * u);
    ctx.strokeStyle = makeGeminiGradient(ctx, -bw * 0.5, -bh * 0.5, bw * 0.5, bh * 0.5);
    ctx.lineWidth = 4 * u;
    ctx.stroke();
    ctx.restore();
  }

  ctx.shadowColor = 'rgba(15, 23, 42, 0.18)';
  ctx.shadowBlur = 36 * u;
  ctx.shadowOffsetY = 16 * u;
  roundRectPath(ctx, -bw * 0.5, -bh * 0.5, bw, bh, r);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.save();
  roundRectPath(ctx, -bw * 0.5, -bh * 0.5, bw, bh, r);
  ctx.clip();

  // Browser chrome top bar
  const topH = 44 * u;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, topH);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-bw * 0.5, -bh * 0.5 + topH, bw, 1.5 * u);

  // Traffic lights
  const dots = ['#EF4444', '#F59E0B', '#22C55E'];
  dots.forEach((c, idx) => {
    ctx.beginPath();
    ctx.arc(-bw * 0.5 + (24 + idx * 20) * u, -bh * 0.5 + topH * 0.5, 6 * u, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  // URL bar
  const urlW = bw * 0.48;
  roundRectPath(ctx, -urlW * 0.5, -bh * 0.5 + 9 * u, urlW, 26 * u, 13 * u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.2 * u;
  ctx.stroke();
  ctx.font = `600 ${14 * u}px ${FONT_LATIN}`;
  ctx.fillStyle = COLORS.inkMuted;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('gemini.google.com', 0, -bh * 0.5 + 22.5 * u);

  // Content area
  drawOfficialLogo(ctx, assets.geminiSparkle, -155 * u, -bh * 0.08, 42 * u, 1);
  ctx.font = `700 ${32 * u}px ${FONT_MIX}`;
  ctx.fillStyle = makeGeminiGradient(ctx, -120 * u, 0, 180 * u, 0);
  ctx.textAlign = 'left';
  ctx.fillText(greeting, -122 * u, -bh * 0.08 + 2 * u);

  // Model pill
  roundRectPath(ctx, -122 * u, bh * 0.06, 236 * u, 36 * u, 18 * u);
  ctx.fillStyle = '#FEF9C3';
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.5 * u;
  ctx.stroke();
  ctx.font = `700 ${15 * u}px ${FONT_LATIN}`;
  ctx.fillStyle = '#854D0E';
  ctx.textAlign = 'center';
  ctx.fillText('Nano Banana 3 · 4K–8K', -4 * u, bh * 0.06 + 19 * u);

  // Bottom prompt bar
  const pw = bw * 0.82;
  roundRectPath(ctx, -pw * 0.5, bh * 0.26, pw, 48 * u, 24 * u);
  ctx.fillStyle = '#F1F5F9';
  ctx.fill();
  ctx.font = `500 ${16 * u}px ${FONT_MIX}`;
  ctx.fillStyle = '#64748B';
  ctx.textAlign = 'left';
  ctx.fillText('แยกวัตถุเป็นเลเยอร์ พร้อมพื้นโปร่งใส @Art Toy #FACC15', -pw * 0.5 + 22 * u, bh * 0.26 + 25 * u);

  ctx.restore();
  ctx.restore();
}

// Optional IG Reels Safe Zone verification overlay (--safe-zone flag)
export function drawSafeZoneOverlay(ctx, L) {
  const { W, H, safeTop, safeBottom, safeLeft, safeRight, isVertical, u } = L;
  ctx.save();
  // Shaded unsafe top & bottom zones
  ctx.fillStyle = 'rgba(239, 68, 68, 0.20)';
  ctx.fillRect(0, 0, W, safeTop);
  ctx.fillRect(0, H - safeBottom, W, safeBottom);

  // Dashed green safe box
  ctx.strokeStyle = '#22C55E';
  ctx.lineWidth = 3 * u;
  ctx.setLineDash([12 * u, 8 * u]);
  ctx.strokeRect(safeLeft, safeTop, W - safeLeft - safeRight, H - safeTop - safeBottom);
  ctx.setLineDash([]);

  // Labels
  ctx.font = `700 ${22 * u}px ${FONT_MONO}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const topPct = Math.round((safeTop / H) * 100);
  const botPct = Math.round((safeBottom / H) * 100);
  ctx.fillText(
    isVertical ? `TOP UNSAFE (${topPct}% — IG REELS UI)` : `TOP MARGIN (${topPct}%)`,
    W * 0.5,
    safeTop * 0.5
  );
  ctx.fillText(
    isVertical ? `BOTTOM UNSAFE (${botPct}% — CAPTION / CTA UI)` : `BOTTOM MARGIN (${botPct}%)`,
    W * 0.5,
    H - safeBottom * 0.5
  );
  ctx.restore();
}
