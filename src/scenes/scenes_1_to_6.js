// Scenes S1 to S6 (0.00s – 11.00s)
import {
  COLORS,
  FONT_LATIN,
  FONT_THAI,
  FONT_MIX,
  FONT_MONO,
  clamp,
  lerp,
  remap,
  easeOutCubic,
  easeInCubic,
  easeInOutCubic,
  easeOutQuart,
  easeOutExpo,
  easeOutBack,
  hash1,
  roundRectPath,
  drawDarkNavyGrid,
  drawWhitePastelStage,
  makeGeminiGradient,
  drawOfficialLogo,
  drawGeminiPhone,
} from '../kit/core.js';

// S1 (0.00 – 2.50s): Hook — Word SLAM
// Cues locked 1 frame before timing.json words:
//   วันนี้ (0.133s), ภาพนิ่ง (0.400s), แยกเลเยอร์ (0.800s), ได้เอง. (1.267s)
export function renderS1(ctx, L, t, assets) {
  const { W, H, cx, cy, u, isVertical } = L;
  const beats = [
    { text: 'วันนี้',       t0: 0.133, t1: 0.400, size: isVertical ? 148 : 168, color: '#FFFFFF',     accent: COLORS.blue },
    { text: 'ภาพนิ่ง',      t0: 0.400, t1: 0.800, size: isVertical ? 156 : 176, color: '#FFFFFF',     accent: COLORS.purple },
    { text: 'แยกเลเยอร์',   t0: 0.800, t1: 1.267, size: isVertical ? 142 : 172, color: '#E0F2FE',     accent: COLORS.blue },
    { text: 'ได้เอง.',      t0: 1.267, t1: 2.500, size: isVertical ? 196 : 228, color: COLORS.gold,   accent: COLORS.gold, final: true },
  ];

  // Determine active beat
  let active = null;
  for (const b of beats) {
    if (t >= b.t0) active = b;
  }

  // Decaying impact shake right after each slam
  let shakeX = 0, shakeY = 0;
  if (active) {
    const dt = t - active.t0;
    const decay = Math.exp(-dt * 14);
    const amp = (active.final ? 22 : 13) * u * decay;
    shakeX = Math.sin(dt * 95) * amp;
    shakeY = Math.cos(dt * 112) * amp;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Dark Navy dot grid with subtle zoom punch
  drawDarkNavyGrid(ctx, L, t, { driftX: t * 38, driftY: t * 22 });

  // Pre-beat tension pulse (0.00 – 0.133s) so frame 0 is alive & compelling
  if (!active) {
    const p = clamp(t / 0.133);
    const r = lerp(240 * u, 42 * u, easeInCubic(p));
    ctx.strokeStyle = `rgba(250, 204, 21, ${(0.35 + 0.5 * p).toFixed(3)})`;
    ctx.lineWidth = 4 * u;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    drawOfficialLogo(ctx, assets.geminiSparkle, cx, cy, lerp(110 * u, 36 * u, p), 0.9);
    ctx.restore();
    return;
  }

  const dt = t - active.t0;
  const slamP = clamp(dt / 0.16);
  const scale = lerp(2.85, 1.0, easeOutExpo(slamP)) * (1 + (dt * 0.04)); // Continuous slow push after impact
  const alpha = clamp(dt / 0.05);

  // Radial star streaks bursting outward on impact
  const streakFade = clamp(1 - dt / (active.final ? 0.95 : 0.42));
  if (streakFade > 0.01) {
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2 + hash1(i + active.t0 * 10) * 0.18;
      const dist0 = (90 + hash1(i * 3.1) * 120) * u + dt * 920 * u;
      const len = (90 + hash1(i * 7.3) * 170) * u * streakFade;
      ctx.strokeStyle = i % 3 === 0
        ? `rgba(250, 204, 21, ${(0.75 * streakFade).toFixed(3)})`
        : `rgba(147, 197, 253, ${(0.55 * streakFade).toFixed(3)})`;
      ctx.lineWidth = (2.5 + (i % 3) * 1.2) * u;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * dist0, Math.sin(ang) * dist0);
      ctx.lineTo(Math.cos(ang) * (dist0 + len), Math.sin(ang) * (dist0 + len));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Expanding shockwave ring
  const ringP = clamp(dt / (active.final ? 0.72 : 0.36));
  if (ringP < 1) {
    const ringR = lerp(50 * u, (isVertical ? 540 : 720) * u, easeOutCubic(ringP));
    ctx.save();
    ctx.strokeStyle = active.accent;
    ctx.globalAlpha = (1 - ringP) * 0.75;
    ctx.lineWidth = lerp(18 * u, 2 * u, ringP);
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle eyebrow indicator inside Safe Zone
  if (active.final) {
    const eyAlpha = easeOutCubic(clamp((dt - 0.12) / 0.25));
    ctx.save();
    ctx.globalAlpha = eyAlpha;
    const pillY = cy - (isVertical ? 210 : 195) * u;
    roundRectPath(ctx, cx - 220 * u, pillY - 26 * u, 440 * u, 52 * u, 26 * u);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 1.8 * u;
    ctx.stroke();
    ctx.font = `700 ${21 * u}px ${FONT_MONO}`;
    ctx.fillStyle = '#FEF08A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TODAY, PIXELS BECOME LAYERS', cx, pillY + 1 * u);
    ctx.restore();
  }

  // Main Word SLAM typography
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.font = `800 ${active.size * u}px ${FONT_THAI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Luminous bloom behind word
  ctx.shadowColor = active.final ? 'rgba(250, 204, 21, 0.55)' : 'rgba(66, 133, 244, 0.45)';
  ctx.shadowBlur = 42 * u;
  ctx.fillStyle = active.color;
  ctx.fillText(active.text, 0, 0);
  ctx.restore();

  // Subtle bottom progress dots inside Safe Zone (shows 4-beat cadence)
  const dotY = cy + (isVertical ? 215 : 195) * u;
  beats.forEach((b, idx) => {
    const isHit = t >= b.t0;
    const dx = cx + (idx - 1.5) * 28 * u;
    ctx.beginPath();
    ctx.arc(dx, dotY, (isHit ? 6.5 : 4.5) * u, 0, Math.PI * 2);
    ctx.fillStyle = isHit ? COLORS.gold : 'rgba(255,255,255,0.22)';
    ctx.fill();
  });

  ctx.restore();
}

// S2 (2.50 – 3.50s): Dark frame collapses into Gemini Sparkle window on white -> "Gemini" sharpens
export function renderS2(ctx, L, t, assets) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 2.50;
  const p = clamp(localT / 1.00);

  // Underlying clean white pastel stage
  drawWhitePastelStage(ctx, L, t, { intensity: 0.9 });

  // Phase A (0..0.46): Dark Navy frame contracts into a shrinking rounded diamond/sparkle iris
  const collapseP = easeInOutCubic(clamp(localT / 0.48));
  if (collapseP < 0.99) {
    ctx.save();
    const maxR = Math.hypot(W, H) * 0.65;
    const curR = lerp(maxR, 34 * u, collapseP);
    // Draw dark navy outside the expanding white window OR collapsing dark window into sparkle
    ctx.beginPath();
    // 4-point star / sparkle silhouette shrinking toward center
    const pts = 8;
    for (let i = 0; i < pts; i++) {
      const ang = (i / pts) * Math.PI * 2 - Math.PI * 0.5 + collapseP * 0.6;
      const rad = i % 2 === 0 ? curR : curR * lerp(1.0, 0.32, collapseP);
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = COLORS.navy;
    ctx.fill();
    ctx.restore();
  }

  // Phase B (0.35..1.0): "Gemini" gradient wordmark sharpens from blur + official Sparkle flies onto it
  const wordP = easeOutCubic(clamp((localT - 0.34) / 0.44));
  const wordScale = lerp(0.86, 1.03, wordP);
  const wordSize = (isVertical ? 142 : 178) * u;

  if (wordP > 0.01) {
    ctx.save();
    const blurPx = lerp(18, 0, easeOutQuart(clamp((localT - 0.34) / 0.38)));
    if (blurPx > 0.3) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.globalAlpha = wordP;
    ctx.translate(cx - 24 * u, cy);
    ctx.scale(wordScale, wordScale);
    ctx.font = `700 ${wordSize}px ${FONT_LATIN}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = makeGeminiGradient(ctx, -260 * u, 0, 260 * u, 0);
    ctx.fillText('Gemini', 0, 0);
    ctx.restore();
  }

  // Official Gemini Sparkle flies from center arc to upper-right of "Gemini"
  const flyP = easeInOutCubic(clamp((localT - 0.28) / 0.46));
  const targetX = cx + (isVertical ? 235 : 295) * u;
  const targetY = cy - (isVertical ? 54 : 66) * u;
  const spX = lerp(cx, targetX, flyP);
  const spY = lerp(cy, targetY, flyP) - Math.sin(flyP * Math.PI) * 95 * u;
  const spSize = lerp(150 * u, (isVertical ? 88 : 104) * u, flyP) * (1 + Math.sin(localT * 6) * 0.04);
  const spRot = lerp(-0.35, 0, flyP);

  // Luminous sparkle trail
  if (flyP > 0.05 && flyP < 0.92) {
    const tr = ctx.createRadialGradient(spX, spY, 4, spX, spY, 120 * u);
    tr.addColorStop(0, 'rgba(66, 133, 244, 0.38)');
    tr.addColorStop(0.5, 'rgba(250, 204, 21, 0.20)');
    tr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = tr;
    ctx.beginPath();
    ctx.arc(spX, spY, 120 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  drawOfficialLogo(ctx, assets.geminiSparkle, spX, spY, spSize, clamp(localT / 0.18), spRot);
}

// S3 (3.50 – 5.50s): Drop 1 — Glossy 3D "NANO BANANA 3" bursts through bokeh -> passes camera to white
export function renderS3(ctx, L, t, assets, threeStage) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 3.50;
  const dur = 2.00;
  const p = clamp(localT / dur);

  // Dark Navy studio backdrop that smoothly hands off to clean White in final 0.35s
  drawDarkNavyGrid(ctx, L, t, { gridAlpha: 0.75 });

  // Soft cinematic 2D bokeh glow behind 3D slab
  const g = ctx.createRadialGradient(cx, cy, 40 * u, cx, cy, 560 * u);
  g.addColorStop(0, 'rgba(250, 204, 21, 0.24)');
  g.addColorStop(0.45, 'rgba(66, 133, 244, 0.18)');
  g.addColorStop(1, 'rgba(11, 16, 32, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Composite Three.js 3D glossy NANO BANANA 3 + 3D bokeh orbs
  const webglCanvas = threeStage.renderS3(localT, dur);
  ctx.drawImage(webglCanvas, 0, 0, W, H);

  // Crisp subtle caption below 3D slab inside Safe Zone
  const capAlpha = easeOutCubic(clamp((localT - 0.28) / 0.28)) * (1 - easeInCubic(clamp((localT - 1.50) / 0.30)));
  if (capAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = capAlpha;
    const capY = cy + (isVertical ? 320 : 285) * u;
    ctx.font = `600 ${28 * u}px ${FONT_THAI}`;
    ctx.fillStyle = '#E2E8F0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('โมเดลสร้างภาพรุ่นใหม่ล่าสุดบน Gemini', cx, capY);
    ctx.restore();
  }

  // Smooth hand-off to White Stage at end of S3 (no harsh 1-frame flash!)
  const exitWipe = easeInOutCubic(clamp((localT - 1.62) / 0.38));
  if (exitWipe > 0.005) {
    ctx.save();
    ctx.globalAlpha = exitWipe;
    drawWhitePastelStage(ctx, L, t, { intensity: 0.85 });
    ctx.restore();
  }
}

// S4 (5.50 – 7.50s): Mobile phone floats up with Nano Banana 3 picker -> camera dives into chat
export function renderS4(ctx, L, t, assets) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 5.50;
  const p = clamp(localT / 2.00);

  drawWhitePastelStage(ctx, L, t, { intensity: 1.0, dots: true });

  // Float up (0..0.45), hover & glow sparkle (0.45..0.72), camera dive into screen (0.72..1.0)
  const riseP = easeOutQuart(clamp(localT / 0.72));
  const diveP = easeInCubic(clamp((localT - 1.42) / 0.58));

  const phoneW = (isVertical ? 540 : 440) * u;
  const phoneH = (isVertical ? 1020 : 830) * u;
  const startY = H + phoneH * 0.42;
  const restY = cy + (isVertical ? 30 : 20) * u;
  const curY = lerp(startY, restY, riseP) + Math.sin(localT * 2.6) * 8 * u;

  // Camera zoom dive into center of phone
  const camScale = lerp(0.94, 1.0, riseP) * lerp(1.0, 4.4, diveP);
  const sparkleGlow = easeOutCubic(clamp((localT - 0.65) / 0.55));

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(camScale, camScale);
  ctx.translate(-cx, -cy);

  // Subtle side callout on 16:9 (native landscape layout!)
  if (!isVertical && diveP < 0.5) {
    const sideA = riseP * (1 - diveP * 2);
    ctx.save();
    ctx.globalAlpha = sideA;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${24 * u}px ${FONT_MONO}`;
    ctx.fillStyle = COLORS.blue;
    ctx.fillText('GEMINI APP · MODEL PICKER', cx + 290 * u, cy - 110 * u);
    ctx.font = `800 ${58 * u}px ${FONT_MIX}`;
    ctx.fillStyle = COLORS.ink;
    ctx.fillText('Nano Banana 3', cx + 290 * u, cy - 42 * u);
    ctx.font = `500 ${28 * u}px ${FONT_THAI}`;
    ctx.fillStyle = COLORS.inkMuted;
    ctx.fillText('เลือกโมเดล แตะสร้างภาพ', cx + 290 * u, cy + 32 * u);
    ctx.fillText('พร้อมแยกเลเยอร์ทันที', cx + 290 * u, cy + 74 * u);
    ctx.restore();
  }

  const phoneX = isVertical ? cx : cx - 190 * u;
  drawGeminiPhone(ctx, phoneX, curY, phoneW, phoneH, u, assets, {
    dark: false,
    greeting: 'สวัสดี, @shz_axen',
    modelName: 'Nano Banana 3',
    sparkleGlow,
    showPicker: true,
  });

  ctx.restore();

  // Smooth dark transition as camera enters the chat workspace (seam to S5)
  if (diveP > 0.35) {
    const fade = easeInOutCubic((diveP - 0.35) / 0.65);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = COLORS.navy;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

// S5 (7.50 – 9.50s): Image Creation UI — Sparkle brightens, "อยากแก้อะไรในภาพนี้?" appears word-by-word
export function renderS5(ctx, L, t, assets) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 7.50;

  drawDarkNavyGrid(ctx, L, t, { gridAlpha: 0.65 });

  // Warm yellow-purple ambient glow behind prompt box
  const glowR = (isVertical ? 480 : 620) * u * (0.9 + 0.12 * Math.sin(localT * 3));
  const aura = ctx.createRadialGradient(cx, cy - 40 * u, 20, cx, cy - 40 * u, glowR);
  aura.addColorStop(0, 'rgba(250, 204, 21, 0.24)');
  aura.addColorStop(0.45, 'rgba(155, 114, 203, 0.20)');
  aura.addColorStop(1, 'rgba(11, 16, 32, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // Subtle camera push-in (never static)
  const camS = lerp(0.96, 1.04, clamp(localT / 2.0));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(camS, camS);
  ctx.translate(-cx, -cy);

  // Brightening official Gemini Sparkle
  const spP = easeOutBack(clamp(localT / 0.45), 1.2);
  const spY = cy - (isVertical ? 220 : 180) * u;
  drawOfficialLogo(ctx, assets.geminiSparkle, cx, spY, 84 * u * spP, clamp(localT / 0.2));

  // Word-by-word question locked to timing.json (fixed positions — ZERO recentering!)
  // อยาก (7.63s), แก้ (7.83s), อะไร (8.00s), ใน (8.23s), ภาพ (8.37s), นี้? (8.53s)
  const words = [
    { text: 'อยาก',  t0: 7.62 },
    { text: 'แก้',   t0: 7.83 },
    { text: 'อะไร',  t0: 7.98 },
    { text: 'ใน',    t0: 8.23 },
    { text: 'ภาพ',   t0: 8.36 },
    { text: 'นี้?',  t0: 8.53, gold: true },
  ];

  const qSize = (isVertical ? 70 : 88) * u;
  const qY = cy - (isVertical ? 72 : 48) * u;
  ctx.font = `700 ${qSize}px ${FONT_THAI}`;
  const widths = words.map((w) => ctx.measureText(w.text).width);
  const totalW = widths.reduce((a, b) => a + b, 0);
  let curX = cx - totalW * 0.5;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (t >= w.t0) {
      const wp = easeOutCubic(clamp((t - w.t0) / 0.18));
      const yOff = lerp(22 * u, 0, wp);
      ctx.save();
      ctx.globalAlpha = wp;
      ctx.fillStyle = w.gold ? COLORS.gold : '#FFFFFF';
      ctx.fillText(w.text, curX, qY + yOff);
      ctx.restore();
    }
    curX += widths[i];
  }

  // Sleek Gemini Prompt Input Box below the question
  const boxW = (isVertical ? 880 : 1080) * u;
  const boxH = (isVertical ? 148 : 136) * u;
  const boxY = cy + (isVertical ? 82 : 76) * u;
  const boxP = easeOutCubic(clamp((localT - 0.15) / 0.45));

  ctx.save();
  ctx.globalAlpha = boxP;
  roundRectPath(ctx, cx - boxW * 0.5, boxY, boxW, boxH, 34 * u);
  ctx.fillStyle = 'rgba(18, 25, 48, 0.92)';
  ctx.fill();
  ctx.lineWidth = 2.5 * u;
  ctx.strokeStyle = makeGeminiGradient(ctx, cx - boxW * 0.5, boxY, cx + boxW * 0.5, boxY + boxH);
  ctx.stroke();

  // Blinking caret inside empty prompt box
  const caretOn = Math.sin(localT * 10) > -0.2;
  if (caretOn) {
    ctx.fillStyle = COLORS.gold;
    ctx.fillRect(cx - boxW * 0.5 + 42 * u, boxY + 46 * u, 4 * u, 44 * u);
  }
  ctx.font = `500 ${28 * u}px ${FONT_THAI}`;
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('พิมพ์คำสั่งสร้างหรือแก้ไขภาพ...', cx - boxW * 0.5 + 58 * u, boxY + boxH * 0.5);

  // Right-side pill badge inside prompt box
  roundRectPath(ctx, cx + boxW * 0.5 - 230 * u, boxY + boxH * 0.5 - 24 * u, 204 * u, 48 * u, 24 * u);
  ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
  ctx.fill();
  ctx.font = `700 ${19 * u}px ${FONT_LATIN}`;
  ctx.fillStyle = COLORS.gold;
  ctx.textAlign = 'center';
  ctx.fillText('✦ Nano Banana 3', cx + boxW * 0.5 - 128 * u, boxY + boxH * 0.5 + 1 * u);
  ctx.restore();

  ctx.restore();
}

// S6 (9.50 – 11.00s): Macro Kinetic Typing — "แยกวัตถุเป็นเลเยอร์ พร้อมพื้นโปร่งใส"
export function renderS6(ctx, L, t, assets) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 9.50;

  drawDarkNavyGrid(ctx, L, t, { driftX: -localT * 120, driftY: localT * 18 });

  // Soft gold-blue kinetic backlight
  const bgGlow = ctx.createRadialGradient(cx, cy, 40 * u, cx, cy, 560 * u);
  bgGlow.addColorStop(0, 'rgba(66, 133, 244, 0.22)');
  bgGlow.addColorStop(0.6, 'rgba(250, 204, 21, 0.08)');
  bgGlow.addColorStop(1, 'rgba(11, 16, 32, 0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, W, H);

  // Word chunks locked directly to timing.json L4_typing:
  // แยก(9.50), วัตถุ(9.67), เป็น(9.93), เลเยอร์(10.00), พร้อม(10.40), พื้น(10.63), โปร่งใส(10.83)
  const chunks = [
    { text: 'แยก',       t0: 9.50,  gold: false },
    { text: 'วัตถุ',     t0: 9.67,  gold: true },
    { text: 'เป็น',      t0: 9.93,  gold: false },
    { text: 'เลเยอร์ ',   t0: 10.00, gold: true },
    { text: 'พร้อม',     t0: 10.40, gold: false },
    { text: 'พื้น',      t0: 10.63, gold: false },
    { text: 'โปร่งใส',   t0: 10.83, gold: true },
  ];

  const fontSize = (isVertical ? 112 : 132) * u;
  ctx.font = `800 ${fontSize}px ${FONT_THAI}`;

  // Pre-measure every chunk width so text never jumps
  const widths = chunks.map((c) => ctx.measureText(c.text).width);
  let cursorWorldX = 0;
  for (let i = 0; i < chunks.length; i++) {
    const dt = t - chunks[i].t0;
    if (dt >= 0) {
      const charP = easeOutCubic(clamp(dt / 0.14));
      cursorWorldX += widths[i] * charP;
    }
  }

  // Smooth camera pan following typing cursor
  const camTargetX = Math.max(0, cursorWorldX - (isVertical ? 280 : 520) * u);
  const baseLeftX = isVertical ? L.safeLeft + 40 * u : L.safeLeft + 110 * u;

  // Top live prompt indicator inside Safe Zone
  ctx.save();
  const topY = cy - (isVertical ? 210 : 190) * u;
  drawOfficialLogo(ctx, assets.geminiSparkle, cx - 180 * u, topY, 38 * u, 0.95);
  ctx.font = `700 ${24 * u}px ${FONT_MONO}`;
  ctx.fillStyle = '#93C5FD';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PROMPT INPUT · LIVE TYPING', cx - 150 * u, topY + 1 * u);
  ctx.restore();

  // Render macro kinetic text track
  ctx.save();
  ctx.translate(baseLeftX - camTargetX, cy);
  ctx.font = `800 ${fontSize}px ${FONT_THAI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  let xAcc = 0;
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const dt = t - c.t0;
    if (dt >= 0) {
      const p = clamp(dt / 0.16);
      const bounceY = -Math.sin(p * Math.PI) * 20 * u * (1 - p * 0.5);
      const sc = lerp(1.16, 1.0, easeOutCubic(p));
      ctx.save();
      ctx.translate(xAcc, bounceY);
      ctx.scale(sc, sc);
      ctx.globalAlpha = clamp(dt / 0.06);
      ctx.fillStyle = c.gold ? COLORS.gold : '#FFFFFF';
      if (c.gold) {
        ctx.shadowColor = 'rgba(250, 204, 21, 0.35)';
        ctx.shadowBlur = 24 * u;
      }
      ctx.fillText(c.text, 0, 0);
      ctx.restore();
    }
    xAcc += widths[i];
  }

  // Crisp luminous typing caret right at cursorWorldX
  ctx.fillStyle = COLORS.gold;
  ctx.shadowColor = 'rgba(250, 204, 21, 0.8)';
  ctx.shadowBlur = 18 * u;
  roundRectPath(ctx, cursorWorldX + 10 * u, -fontSize * 0.48, 8 * u, fontSize * 0.96, 4 * u);
  ctx.fill();
  ctx.restore();

  // Bottom keystroke rhythm bar inside Safe Zone
  const barY = cy + (isVertical ? 195 : 175) * u;
  const barW = (isVertical ? 760 : 960) * u;
  roundRectPath(ctx, cx - barW * 0.5, barY, barW, 8 * u, 4 * u);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  const prog = clamp(localT / 1.50);
  roundRectPath(ctx, cx - barW * 0.5, barY, barW * prog, 8 * u, 4 * u);
  ctx.fillStyle = makeGeminiGradient(ctx, cx - barW * 0.5, barY, cx + barW * 0.5, barY);
  ctx.fill();
}
