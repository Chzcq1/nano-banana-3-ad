// Scenes S7 to S13 (11.00s – 26.00s)
import {
  COLORS,
  FONT_LATIN,
  FONT_THAI,
  FONT_MIX,
  FONT_MONO,
  clamp,
  lerp,
  easeOutCubic,
  easeInCubic,
  easeInOutCubic,
  easeOutQuart,
  easeOutExpo,
  easeOutBack,
  roundRectPath,
  drawDarkNavyGrid,
  drawWhitePastelStage,
  makeGeminiGradient,
  drawOfficialLogo,
  drawHexChip,
  drawStyleChip,
  drawAlphaSticker,
  drawGeminiPhone,
  drawGeminiBrowser,
} from '../kit/core.js';

// S7 (11.00 – 12.00s): Text flies into prompt box + @Art Toy & #FACC15 chips -> camera pushes to Send
export function renderS7(ctx, L, t, assets) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 11.00;
  const p = clamp(localT / 1.00);

  drawDarkNavyGrid(ctx, L, t, { gridAlpha: 0.72 });

  // Camera smoothly pushes toward the Send button in the last 0.4s
  const pushP = easeInOutCubic(clamp((localT - 0.45) / 0.55));
  const boxW = (isVertical ? 900 : 1120) * u;
  const boxH = (isVertical ? 230 : 200) * u;
  const sendX = cx + boxW * 0.5 - 58 * u;
  const sendY = cy + boxH * 0.5 - 56 * u;

  const camScale = lerp(1.0, 2.35, pushP);
  const camFocusX = lerp(cx, sendX, pushP);
  const camFocusY = lerp(cy, sendY, pushP);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(camScale, camScale);
  ctx.translate(-camFocusX, -camFocusY);

  // Prompt Composer Card
  const cardP = easeOutCubic(clamp(localT / 0.30));
  ctx.save();
  ctx.globalAlpha = cardP;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 40 * u;
  roundRectPath(ctx, cx - boxW * 0.5, cy - boxH * 0.5, boxW, boxH, 36 * u);
  ctx.fillStyle = 'rgba(18, 25, 48, 0.96)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2.5 * u;
  ctx.strokeStyle = makeGeminiGradient(ctx, cx - boxW * 0.5, cy - boxH * 0.5, cx + boxW * 0.5, cy + boxH * 0.5);
  ctx.stroke();
  ctx.restore();

  // Prompt text flying from macro S6 scale down into the composer box
  const flyP = easeOutQuart(clamp(localT / 0.42));
  const txtSize = lerp((isVertical ? 64 : 74) * u, (isVertical ? 36 : 40) * u, flyP);
  const txtX = lerp(cx, cx - boxW * 0.5 + 38 * u, flyP);
  const txtY = lerp(cy - 180 * u, cy - boxH * 0.5 + 62 * u, flyP);

  ctx.save();
  ctx.font = `700 ${txtSize}px ${FONT_THAI}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = flyP < 0.2 ? 'center' : 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('แยกวัตถุเป็นเลเยอร์ พร้อมพื้นโปร่งใส', txtX, txtY);
  ctx.restore();

  // Chips sliding smoothly in below the prompt text (@Art Toy + #FACC15)
  const chip1P = easeOutBack(clamp((localT - 0.16) / 0.34), 1.15);
  const chip2P = easeOutBack(clamp((localT - 0.26) / 0.34), 1.15);
  const chipRowY = cy + boxH * 0.5 - 56 * u;

  if (chip1P > 0.01) {
    drawStyleChip(ctx, cx - boxW * 0.5 + 145 * u, chipRowY, '@Art Toy', u * 0.92, {
      dark: true,
      active: true,
      scale: chip1P,
      alpha: clamp(chip1P),
    });
  }
  if (chip2P > 0.01) {
    drawHexChip(ctx, cx - boxW * 0.5 + (isVertical ? 415 : 430) * u, chipRowY, '#FACC15', 'Gold', u * 0.88, {
      dark: true,
      scale: chip2P,
      alpha: clamp(chip2P),
    });
  }

  // Send button glowing on bottom-right of prompt card
  const sendGlow = 0.5 + 0.5 * Math.sin(localT * 10);
  const sg = ctx.createRadialGradient(sendX, sendY, 8, sendX, sendY, 72 * u);
  sg.addColorStop(0, `rgba(250, 204, 21, ${(0.35 + 0.3 * pushP).toFixed(3)})`);
  sg.addColorStop(0.6, `rgba(66, 133, 244, ${(0.25 + 0.25 * sendGlow).toFixed(3)})`);
  sg.addColorStop(1, 'rgba(66, 133, 244, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(sendX, sendY, 72 * u, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(sendX, sendY, 36 * u, 0, Math.PI * 2);
  ctx.fillStyle = makeGeminiGradient(ctx, sendX - 36 * u, sendY - 36 * u, sendX + 36 * u, sendY + 36 * u);
  ctx.fill();

  ctx.font = `800 ${34 * u}px ${FONT_LATIN}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('↑', sendX, sendY + 1 * u);

  ctx.restore();
}

// S8 (12.00 – 12.75s): Glowing ring morphs into Send button -> 1 click -> smooth radial luminous bloom to White Stage
export function renderS8(ctx, L, t, assets) {
  const { W, H, cx, cy, u } = L;
  const localT = t - 12.00;
  const dur = 0.75;

  drawDarkNavyGrid(ctx, L, t, { gridAlpha: 0.45 });

  // Phase 1 (0..0.28): Glowing energy ring contracts into Send button
  const morphP = easeOutCubic(clamp(localT / 0.28));
  // Phase 2 (0.28..0.44): Crisp button press (scale dips to 0.82 then rebounds)
  const clickT = clamp((localT - 0.28) / 0.18);
  const pressScale = localT < 0.28 ? 1.0 : 1.0 - Math.sin(clickT * Math.PI) * 0.20;

  // Outer morphing luminous ring
  const ringR = lerp(280 * u, 112 * u, morphP);
  ctx.save();
  ctx.strokeStyle = makeGeminiGradient(ctx, cx - ringR, cy - ringR, cx + ringR, cy + ringR);
  ctx.lineWidth = lerp(6 * u, 16 * u, morphP);
  ctx.shadowColor = 'rgba(250, 204, 21, 0.6)';
  ctx.shadowBlur = 32 * u;
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Central Send button
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pressScale, pressScale);
  const btnR = 92 * u;
  ctx.beginPath();
  ctx.arc(0, 0, btnR, 0, Math.PI * 2);
  ctx.fillStyle = makeGeminiGradient(ctx, -btnR, -btnR, btnR, btnR);
  ctx.fill();

  ctx.font = `900 ${78 * u}px ${FONT_LATIN}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('↑', 0, 2 * u);
  ctx.restore();

  // Phase 3 (0.38..0.75): Smooth radial luminous bloom (NOT a 1-frame flash!) revealing White Stage
  if (localT > 0.36) {
    const bloomP = easeInOutCubic(clamp((localT - 0.36) / 0.39));
    const maxR = Math.hypot(W, H) * 0.72;
    const rad = lerp(40 * u, maxR, bloomP);

    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, rad * 0.55, cx, cy, rad * 1.15);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.65, 'rgba(254, 249, 195, 0.92)');
    g.addColorStop(0.88, 'rgba(147, 197, 253, 0.55)');
    g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// S9 (12.75 – 16.00s): White Stage Showcase — 1 image splits into 3 floating 3D Isometric layers + @Style / 4K–8K tabs
export function renderS9(ctx, L, t, assets, threeStage) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 12.75;
  const dur = 3.25;
  const p = clamp(localT / dur);

  drawWhitePastelStage(ctx, L, t, { intensity: 1.0, dots: true });

  // Top header inside Safe Zone
  const hdrAlpha = easeOutCubic(clamp(localT / 0.32));
  const hdrY = isVertical ? L.safeTop + 72 * u : L.safeTop + 56 * u;
  ctx.save();
  ctx.globalAlpha = hdrAlpha;
  ctx.font = `700 ${21 * u}px ${FONT_MONO}`;
  ctx.fillStyle = COLORS.blue;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MULTI-LAYER DECOMPOSITION · 3D ISOMETRIC', cx, hdrY - 26 * u);

  ctx.font = `800 ${(isVertical ? 46 : 50) * u}px ${FONT_THAI}`;
  ctx.fillStyle = COLORS.ink;
  ctx.fillText('แยก 3 เลเยอร์อัตโนมัติในคลิกเดียว', cx, hdrY + 22 * u);
  ctx.restore();

  // Render Three.js 3D Isometric 3-slab split right into canvas
  const webglCanvas = threeStage.renderS9(localT, dur);
  ctx.drawImage(webglCanvas, 0, 0, W, H);

  // Layer Callout Labels appearing smoothly as layers separate
  const callP = easeOutCubic(clamp((localT - 0.65) / 0.45));
  if (callP > 0.01) {
    ctx.save();
    ctx.globalAlpha = callP;
    const callouts = [
      { title: '03 · Vector SVG',   sub: 'ข้อความแก้ไขได้',         color: COLORS.blue,  yOff: isVertical ? -215 : -195 },
      { title: '02 · Alpha PNG',    sub: 'พื้นหลังโปร่งใส',        color: COLORS.goldDeep, yOff: 0 },
      { title: '01 · Auto-Fill BG', sub: 'เติมพื้นหลังอัตโนมัติ',   color: COLORS.purple, yOff: isVertical ? 215 : 195 },
    ];

    if (isVertical) {
      // Compact sleek pills on right margin inside Safe Zone
      for (const c of callouts) {
        const px = W - L.safeRight - 145 * u;
        const py = cy + c.yOff * u;
        roundRectPath(ctx, px - 135 * u, py - 34 * u, 270 * u, 68 * u, 18 * u);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fill();
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 2.5 * u;
        ctx.stroke();

        ctx.font = `700 ${19 * u}px ${FONT_MONO}`;
        ctx.fillStyle = c.color;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.title, px - 118 * u, py - 11 * u);

        ctx.font = `600 ${19 * u}px ${FONT_THAI}`;
        ctx.fillStyle = COLORS.ink;
        ctx.fillText(c.sub, px - 118 * u, py + 15 * u);
      }
    } else {
      // Generous side callout cards on 16:9 landscape
      for (const c of callouts) {
        const px = cx + 465 * u;
        const py = cy + c.yOff * u;
        roundRectPath(ctx, px - 185 * u, py - 38 * u, 370 * u, 76 * u, 20 * u);
        ctx.fillStyle = 'rgba(255,255,255,0.94)';
        ctx.fill();
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 2.5 * u;
        ctx.stroke();

        ctx.font = `700 ${21 * u}px ${FONT_MONO}`;
        ctx.fillStyle = c.color;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.title, px - 160 * u, py - 12 * u);

        ctx.font = `600 ${22 * u}px ${FONT_THAI}`;
        ctx.fillStyle = COLORS.ink;
        ctx.fillText(c.sub, px - 160 * u, py + 16 * u);
      }
    }
    ctx.restore();
  }

  // Bottom Interactive Preset & Resolution Bar inside Safe Zone (@Macro Shot · @Beaded Stickers · 4K–8K)
  const tabY = isVertical ? H - L.safeBottom - 54 * u : H - L.safeBottom - 46 * u;
  const activeIdx = Math.floor(clamp(localT / 1.05, 0, 2.99));
  const tabs = ['@Macro Shot', '@Beaded Stickers', '4K–8K'];
  const spacing = isVertical ? 286 * u : 310 * u;

  tabs.forEach((label, idx) => {
    const tx = cx + (idx - 1) * spacing;
    drawStyleChip(ctx, tx, tabY, label, u * (isVertical ? 0.86 : 0.96), {
      dark: false,
      active: idx === activeIdx,
      alpha: hdrAlpha,
    });
  });
}

// S10 (16.00 – 18.50s): Drop 2 — "คุมได้ทุกพิกเซล." pulls back to "คุมได้ทุกพิกเซล. เป๊ะทุกโค้ดสี." + Hex chips
export function renderS10(ctx, L, t, assets) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 16.00;

  drawDarkNavyGrid(ctx, L, t, { driftX: localT * 32, driftY: -localT * 18 });

  // Line 2 cue locked 1 frame before "เป๊ะ" (16.867s = f506)
  const line2T0 = 16.867;
  const pullP = easeOutQuart(clamp((t - line2T0) / 0.42));

  // Camera starts close on Line 1 then pulls back smoothly to reveal Line 2 + Hex chips
  // IMPORTANT: Line 1 stays at fixed world Y so there is NO post-appearance recentering jump!
  const camScale = lerp(1.18, 0.98, pullP) * (1 + clamp(localT / 2.5) * 0.04);
  const camY = lerp(cy - 64 * u, cy, pullP);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(camScale, camScale);
  ctx.translate(-cx, -camY);

  // Subtle precision pixel crosshair lines in background
  ctx.save();
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.16)';
  ctx.lineWidth = 1.5 * u;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 360 * u);
  ctx.lineTo(cx, cy + 360 * u);
  ctx.moveTo(cx - 480 * u, cy);
  ctx.lineTo(cx + 480 * u, cy);
  ctx.stroke();
  ctx.restore();

  // Line 1: "คุมได้ทุกพิกเซล." (slams in at 16.00s)
  const l1P = easeOutExpo(clamp(localT / 0.18));
  const l1Scale = lerp(1.45, 1.0, l1P);
  const titleSize = (isVertical ? 104 : 126) * u;
  const line1Y = cy - (isVertical ? 78 : 82) * u;

  ctx.save();
  ctx.translate(cx, line1Y);
  ctx.scale(l1Scale, l1Scale);
  ctx.globalAlpha = clamp(localT / 0.06);
  ctx.font = `800 ${titleSize}px ${FONT_THAI}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(66, 133, 244, 0.45)';
  ctx.shadowBlur = 32 * u;
  ctx.fillText('คุมได้ทุกพิกเซล.', 0, 0);
  ctx.restore();

  // Line 2: "เป๊ะทุกโค้ดสี." (appears right on cue at 16.867s)
  if (t >= line2T0) {
    const dt2 = t - line2T0;
    const l2P = easeOutExpo(clamp(dt2 / 0.22));
    const line2Y = cy + (isVertical ? 68 : 74) * u;
    ctx.save();
    ctx.translate(cx, line2Y + lerp(36 * u, 0, l2P));
    ctx.globalAlpha = clamp(dt2 / 0.08);
    ctx.font = `800 ${titleSize}px ${FONT_THAI}`;
    ctx.fillStyle = COLORS.gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(250, 204, 21, 0.48)';
    ctx.shadowBlur = 36 * u;
    ctx.fillText('เป๊ะทุกโค้ดสี.', 0, 0);
    ctx.restore();
  }

  // Floating Hex Color Swatch Chips (#4285F4 and #FACC15)
  const chipP = easeOutBack(clamp((t - (line2T0 + 0.10)) / 0.38), 1.2);
  if (chipP > 0.01) {
    const chipY = cy + (isVertical ? 235 : 225) * u;
    const gap = (isVertical ? 215 : 250) * u;
    drawHexChip(ctx, cx - gap, chipY + Math.sin(t * 2.8) * 6 * u, '#4285F4', 'Google Blue', u * (isVertical ? 0.92 : 1.04), {
      dark: true,
      scale: chipP,
      alpha: clamp(chipP),
    });
    drawHexChip(ctx, cx + gap, chipY + Math.cos(t * 2.8) * 6 * u, '#FACC15', 'Banana Gold', u * (isVertical ? 0.92 : 1.04), {
      dark: true,
      scale: chipP,
      alpha: clamp(chipP),
    });
  }

  ctx.restore();
}

// S11 (18.50 – 21.00s): "ลองใช้ Nano Banana 3" + gemini.google.com + Phone & Browser Mockups + Alpha PNG Stickers
export function renderS11(ctx, L, t, assets) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 18.50;

  drawWhitePastelStage(ctx, L, t, { intensity: 1.0, dots: true });

  const enterP = easeOutQuart(clamp(localT / 0.48));
  const floatY = Math.sin(localT * 2.2) * 7 * u;

  // Headline + URL Pill inside top of Safe Zone
  const topY = isVertical ? L.safeTop + 78 * u : L.safeTop + 62 * u;
  ctx.save();
  ctx.globalAlpha = enterP;
  ctx.font = `800 ${(isVertical ? 58 : 64) * u}px ${FONT_MIX}`;
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ลองใช้ Nano Banana 3', cx, topY);

  // URL Pill
  const pillW = 310 * u;
  const pillH = 46 * u;
  const pillY = topY + (isVertical ? 58 : 54) * u;
  roundRectPath(ctx, cx - pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, pillH * 0.5);
  ctx.fillStyle = COLORS.navy;
  ctx.fill();
  ctx.font = `700 ${21 * u}px ${FONT_MONO}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('gemini.google.com', cx, pillY + 1 * u);
  ctx.restore();

  // Browser + Mobile Phone Mockups (genuinely tailored 9:16 vs 16:9 composition!)
  const devRise = easeOutCubic(clamp((localT - 0.12) / 0.55));
  const ySlide = lerp(160 * u, 0, devRise);

  if (isVertical) {
    // 9:16: Sleek desktop browser upper-mid + mobile phone overlapping lower-right, all inside Safe Zone
    drawGeminiBrowser(ctx, cx - 22 * u, cy + 12 * u + ySlide + floatY * 0.6, 820 * u, 420 * u, u * 0.95, assets, {
      greeting: 'สวัสดี, @shz_axen',
      neonRim: true,
    });
    drawGeminiPhone(ctx, cx + 195 * u, cy + 225 * u + ySlide * 1.15 - floatY, 340 * u, 600 * u, u * 0.66, assets, {
      dark: false,
      greeting: 'สวัสดี, @shz_axen',
      modelName: 'Nano Banana 3',
      neonRim: true,
      sparkleGlow: 0.45,
    });

    // Floating Alpha PNG code-drawn stickers inside Safe Zone
    drawAlphaSticker(ctx, cx - 275 * u, cy + 310 * u + floatY * 1.4, 152 * u, 'banana', t, u);
    drawAlphaSticker(ctx, cx - 320 * u, cy - 170 * u - floatY, 128 * u, 'hex', t, u);
    drawAlphaSticker(ctx, cx + 315 * u, cy - 165 * u + floatY * 1.2, 128 * u, 'svg', t, u);
    drawAlphaSticker(ctx, cx - 80 * u,  cy + 405 * u - floatY * 0.8, 134 * u, 'alpha', t, u);
  } else {
    // 16:9: Wide desktop browser left-center + mobile phone right-center
    drawGeminiBrowser(ctx, cx - 175 * u, cy + 88 * u + ySlide + floatY * 0.6, 860 * u, 470 * u, u * 1.0, assets, {
      greeting: 'สวัสดี, @shz_axen',
      neonRim: true,
    });
    drawGeminiPhone(ctx, cx + 375 * u, cy + 88 * u + ySlide * 1.1 - floatY, 360 * u, 630 * u, u * 0.70, assets, {
      dark: false,
      greeting: 'สวัสดี, @shz_axen',
      modelName: 'Nano Banana 3',
      neonRim: true,
      sparkleGlow: 0.45,
    });

    // Orbiting Alpha PNG stickers
    drawAlphaSticker(ctx, cx - 645 * u, cy + 185 * u + floatY * 1.3, 160 * u, 'banana', t, u);
    drawAlphaSticker(ctx, cx - 615 * u, cy - 125 * u - floatY, 136 * u, 'hex', t, u);
    drawAlphaSticker(ctx, cx + 625 * u, cy - 115 * u + floatY * 1.2, 136 * u, 'svg', t, u);
    drawAlphaSticker(ctx, cx + 615 * u, cy + 215 * u - floatY * 0.9, 144 * u, 'alpha', t, u);
  }
}

// S12 (21.00 – 24.00s): Swirling luminous orb explodes into official Google G (2025) + Gemini Sparkle blinks once
export function renderS12(ctx, L, t, assets) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 21.00;

  drawWhitePastelStage(ctx, L, t, { intensity: 0.95 });

  // Slow continuous Keynote push-in across entire 3s
  const pushScale = lerp(0.94, 1.07, clamp(localT / 3.0));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pushScale, pushScale);
  ctx.translate(-cx, -cy);

  // Phase A (0..0.75s): Swirling pastel rainbow orb contracts & explodes into official Google G
  if (localT < 0.85) {
    const orbP = clamp(localT / 0.72);
    const rot = localT * 6.5;
    const rad = orbP < 0.75
      ? lerp(175 * u, 58 * u, easeInOutCubic(orbP / 0.75))
      : lerp(58 * u, 420 * u, easeOutCubic((orbP - 0.75) / 0.25));
    const alpha = orbP < 0.75 ? 0.92 : clamp(1 - (orbP - 0.75) / 0.25);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    const colors = [COLORS.blue, COLORS.red, COLORS.gold, COLORS.green];
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const ox = Math.cos(ang) * rad * 0.45;
      const oy = Math.sin(ang) * rad * 0.45;
      const g = ctx.createRadialGradient(ox, oy, 4, ox, oy, rad * 0.72);
      g.addColorStop(0, colors[i]);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, rad * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Phase B (0.58..3.0s): Official Wikimedia Google G (2025) blooms cleanly
  if (localT > 0.56) {
    const gP = easeOutBack(clamp((localT - 0.56) / 0.46), 1.15);
    const gSize = (isVertical ? 260 : 285) * u * gP;
    drawOfficialLogo(ctx, assets.googleG, cx, cy, gSize, clamp((localT - 0.56) / 0.22));
  }

  // Phase C (1.05..3.0s): Official Gemini Sparkle enters upper-right & blinks ONCE cleanly at localT = 1.55s
  if (localT > 1.02) {
    const spEnter = easeOutBack(clamp((localT - 1.02) / 0.36), 1.2);
    // Single crisp Keynote blink pulse centered at localT = 1.60s
    const blinkDist = Math.abs(localT - 1.60);
    const blinkPulse = blinkDist < 0.22 ? Math.cos((blinkDist / 0.22) * Math.PI * 0.5) : 0;

    const spX = cx + (isVertical ? 148 : 162) * u;
    const spY = cy - (isVertical ? 128 : 140) * u;
    const spSize = (isVertical ? 96 : 108) * u * spEnter * (1 + blinkPulse * 0.34);

    if (blinkPulse > 0.02) {
      const bg = ctx.createRadialGradient(spX, spY, 4, spX, spY, 130 * u * blinkPulse);
      bg.addColorStop(0, `rgba(250, 204, 21, ${(0.55 * blinkPulse).toFixed(3)})`);
      bg.addColorStop(0.5, `rgba(66, 133, 244, ${(0.28 * blinkPulse).toFixed(3)})`);
      bg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(spX, spY, 130 * u, 0, Math.PI * 2);
      ctx.fill();
    }

    drawOfficialLogo(ctx, assets.geminiSparkle, spX, spY, spSize, clamp((localT - 1.02) / 0.18), blinkPulse * 0.18);
  }

  // Subtle tagline below G
  if (localT > 1.15) {
    const tagA = easeOutCubic(clamp((localT - 1.15) / 0.42));
    ctx.save();
    ctx.globalAlpha = tagA;
    ctx.font = `700 ${(isVertical ? 38 : 42) * u}px ${FONT_MIX}`;
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Nano Banana 3 · บน Gemini', cx, cy + (isVertical ? 215 : 225) * u);
    ctx.restore();
  }

  ctx.restore();
}

// S13 (24.00 – 26.00s): End Card & CTA — @shz_axen + "คอมเมนต์ BANANA รับคู่มือพรอมต์" above IG Safe Zone bottom
export function renderS13(ctx, L, t, assets) {
  const { W, H, cx, cy, u, isVertical } = L;
  const localT = t - 24.00;

  drawWhitePastelStage(ctx, L, t, { intensity: 1.0, dots: true });

  // Gentle breathing scale (never static!)
  const enterP = easeOutCubic(clamp(localT / 0.42));
  const breathe = 1 + Math.sin(localT * 1.8) * 0.012;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(breathe, breathe);
  ctx.translate(-cx, -cy);

  // Official Gemini Sparkle top accent
  drawOfficialLogo(ctx, assets.geminiSparkle, cx, cy - (isVertical ? 230 : 205) * u, 74 * u * enterP, enterP);

  // Concept eyebrow
  ctx.save();
  ctx.globalAlpha = enterP;
  ctx.font = `700 ${24 * u}px ${FONT_MONO}`;
  ctx.fillStyle = COLORS.blue;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TODAY, PIXELS BECOME LAYERS.', cx, cy - (isVertical ? 142 : 122) * u);

  // Creator Handle Signature: @shz_axen
  ctx.font = `900 ${(isVertical ? 104 : 118) * u}px ${FONT_LATIN}`;
  ctx.fillStyle = makeGeminiGradient(ctx, cx - 280 * u, 0, cx + 280 * u, 0);
  ctx.fillText('@shz_axen', cx, cy - (isVertical ? 22 : 12) * u);

  ctx.font = `600 ${(isVertical ? 30 : 32) * u}px ${FONT_THAI}`;
  ctx.fillStyle = COLORS.inkMuted;
  ctx.fillText('สร้างด้วยโค้ด 100% · ไม่ใช้ AI Video Generation', cx, cy + (isVertical ? 68 : 74) * u);
  ctx.restore();

  // High-Contrast CTA Pill strictly ABOVE bottom IG Safe Zone!
  const ctaP = easeOutBack(clamp((localT - 0.16) / 0.42), 1.15);
  const ctaW = (isVertical ? 760 : 720) * u;
  const ctaH = (isVertical ? 102 : 96) * u;
  const ctaY = isVertical ? Math.min(cy + 235 * u, H - L.safeBottom - 84 * u) : cy + 205 * u;

  ctx.save();
  ctx.translate(cx, ctaY);
  ctx.scale(ctaP, ctaP);
  ctx.globalAlpha = clamp(ctaP);

  ctx.shadowColor = 'rgba(11, 16, 32, 0.24)';
  ctx.shadowBlur = 32 * u;
  ctx.shadowOffsetY = 12 * u;
  roundRectPath(ctx, -ctaW * 0.5, -ctaH * 0.5, ctaW, ctaH, ctaH * 0.5);
  ctx.fillStyle = COLORS.navy;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.lineWidth = 3.5 * u;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();

  ctx.font = `800 ${(isVertical ? 34 : 36) * u}px ${FONT_THAI}`;
  ctx.fillStyle = COLORS.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('คอมเมนต์ BANANA รับคู่มือพรอมต์', 0, 2 * u);
  ctx.restore();

  ctx.restore();
}
