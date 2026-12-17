/* Yubiru v2 timeline: smooth crossfades, English, native demos, new dusk sky */
const DURATION = 35.22;
const params = new URLSearchParams(location.search);
const RENDER_MODE = params.get('render') === '1';
if (RENDER_MODE) document.body.classList.add('render-mode');

const { clamp, lerp, eo: easeOutCubic, eio: easeInOutCubic, seg } = YB;
const easeOutBack = t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeOutExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t));
const $ = id => document.getElementById(id);
const pad4 = n => String(n).padStart(4, '0');

const elS12 = $('scene-1-2'), elS3 = $('scene-3'), elS4 = $('scene-4'), elS5 = $('scene-5'), elS6 = $('scene-6'),
  elS7 = $('scene-7'), elS8 = $('scene-8'), elS9 = $('scene-9'), elS10 = $('scene-10'), elS11 = $('scene-11');
function showScene() {}

/* ---------- Scene 1 & 2 ---------- */
const elS12Sky = $('s12-sky-img'), elS12Sun = $('s12-sunrise'), elS12Ctr = $('s12-center'),
  elS12Title = $('s12-title'), elS12Caret = $('s12-caret'), elS12Sub = $('s12-subtitle'),
  elS12Ball = $('s12-beachball'), elS12Cur = $('s12-cursor-badge');
const s12Stickers = ['s12-st1', 's12-st2', 's12-st3', 's12-st4', 's12-st5'].map($);
const S12_DIR = [[-1, -1], [1, -0.6], [-1, 0.6], [1, 1], [0.2, 1]];
const SUB_WORDS = ['an', 'ai', 'with', 'eyes', '&', 'hands', 'on', 'your', 'mac', '&', 'pc'];
elS12Sub.innerHTML = SUB_WORDS.map(w => `<span class="sw">${w}</span>`).join(' ');
const subSpans = [...elS12Sub.querySelectorAll('.sw')];

function renderScene12(t) {
  elS12Sun.style.opacity = (1 - easeInOutCubic(clamp(t / 0.85))).toFixed(3);
  const sk = lerp(1.04, 1.34, easeInOutCubic(t / 3.7));
  elS12Sky.style.transform = `scale(${sk.toFixed(4)}) translateX(${(-t * 9).toFixed(1)}px)`;

  const full = 'Meet Yubiru';
  const chars = Math.round(clamp((t - 0.05) / 0.72) * full.length);
  elS12Title.textContent = full.slice(0, chars);
  elS12Caret.style.opacity = (t < 1.05 || Math.floor((t - 1.05) / 0.45) % 2 === 1) ? 1 : 0;

  const z = easeInOutCubic(seg(t, 1.25, 1.85));
  elS12Ctr.style.transform = `scale(${lerp(0.92, 1.38, z).toFixed(4)})`;

  const out = easeInOutCubic(seg(t, 1.1, 1.6));
  s12Stickers.forEach((st, i) => {
    const pIn = easeOutBack(seg(t, 0.12 + i * 0.07, 0.6 + i * 0.07));
    st.style.opacity = (clamp(pIn) * (1 - out)).toFixed(3);
    const dx = S12_DIR[i][0] * out * 140, dy = S12_DIR[i][1] * out * 90;
    st.style.transform = `translate(${dx.toFixed(1)}px,${(dy + Math.sin(t * 2.2 + i * 1.3) * 7).toFixed(1)}px) scale(${lerp(0.6, 1, pIn).toFixed(3)}) rotate(${(Math.sin(t * 1.7 + i) * 2).toFixed(2)}deg)`;
  });

  elS12Ball.style.opacity = easeOutCubic(seg(t, 0.4, 0.8)).toFixed(3);
  elS12Ball.style.transform = `rotate(${t * 260}deg) scale(${lerp(0.65, 1.15, z).toFixed(3)})`;
  elS12Ball.style.left = lerp(742, 954, z) + 'px';
  elS12Ball.style.top = (lerp(232, 128, z) + Math.sin(t * 2.4) * 5) + 'px';

  subSpans.forEach((s, i) => {
    const a = easeOutCubic(seg(t, 1.62 + i * 0.13, 1.62 + i * 0.13 + 0.22));
    s.style.opacity = a.toFixed(3); s.style.transform = `translateY(${((1 - a) * 10).toFixed(1)}px)`;
  });

  const cp = easeOutExpo(seg(t, 2.05, 2.7));
  elS12Cur.style.opacity = cp.toFixed(3);
  elS12Cur.style.left = lerp(1120, 930, cp) + 'px';
  elS12Cur.style.top = (lerp(560, 478, cp) + Math.sin(t * 3) * 3 * cp) + 'px';
  elS12Cur.style.transform = `scale(${lerp(0.85, 1, cp).toFixed(3)})`;
}

/* ---------- Scene 3 ---------- */
const elS3Stack = $('s3-stack'), elS3Orb = $('s3-orb'), elS3Cur = $('s3-cursor');
function renderScene3(t) {
  const pIn = easeOutBack(seg(t, 3.5, 3.95));
  elS3Stack.style.transform = `translateY(${(lerp(34, 0, clamp(pIn)) + Math.sin(t * 2.6) * 4).toFixed(1)}px) scale(${lerp(0.8, 1, pIn).toFixed(3)})`;
  elS3Stack.style.opacity = clamp(pIn).toFixed(3);
  const curP = seg(t, 4.2, 5.15);
  elS3Cur.style.opacity = (seg(t, 4.2, 4.4) * (1 - seg(t, 5.0, 5.25))).toFixed(3);
  elS3Cur.style.left = lerp(960, 575, easeInOutCubic(curP)) + 'px';
  elS3Cur.style.top = (lerp(440, 462, Math.sin(curP * Math.PI)) - Math.sin(curP * Math.PI) * 26) + 'px';
  const orbP = easeInOutCubic(seg(t, 5.05, 5.6));
  elS3Orb.style.transform = `translate(-50%,-50%) scale(${(orbP * 3.1).toFixed(3)})`;
}

/* ---------- Scene 4 : three native demos on a dusk desktop ---------- */
const d4a = YB.photo(440 - 2, 310 - 2, { chrome: true });
const d4b = YB.piano(460 - 2, 320 - 2, { chrome: true });
const d4c = YB.sheets(440, 240, { rows: 6 });
$('s4-d1').appendChild(d4a.el); $('s4-d2').appendChild(d4b.el); $('s4-d3').appendChild(d4c.el);
const s4Wins = [$('s4-win1'), $('s4-win2'), $('s4-win3')];
const elS4Lap = $('s4-laptop-text'), elS4Center = $('s4-center');
function renderScene4(t) {
  const T0 = 5.45;
  s4Wins.forEach((w, i) => {
    const a = easeOutBack(seg(t, T0 + i * 0.14, T0 + i * 0.14 + 0.6));
    w.style.opacity = clamp(a * 1.4).toFixed(3);
    w.style.transform = `translateY(${(lerp(46, 0, a) + Math.sin(t * 1.8 + i * 2) * 3).toFixed(1)}px) scale(${lerp(0.92, 1, a).toFixed(3)})`;
  });
  d4a.update(seg(t, 5.75, 7.95));
  d4b.update(seg(t, 5.95, 8.15));
  d4c.update(seg(t, 5.85, 7.85));
  const lap = easeOutCubic(seg(t, 7.8, 8.15));
  elS4Lap.style.opacity = lap.toFixed(3);
  elS4Lap.firstElementChild.style.transform = `translateY(${((1 - lap) * 14).toFixed(1)}px)`;
  const c = easeOutBack(seg(t, 5.7, 6.2));
  elS4Center.style.transform = `translate(-50%,-50%) translateY(${(Math.sin(t * 2.4) * 4).toFixed(1)}px) scale(${lerp(0.7, 1, c).toFixed(3)})`;
  elS4Center.style.opacity = clamp(c).toFixed(3);
  $('s4-wall').style.transform = `scale(${lerp(1.02, 1.12, seg(t, 5.5, 8.4)).toFixed(4)})`;
}

/* ---------- Scene 5 : three product moments ---------- */
const S5_GROUPS = [
  { start: 8.35, end: 10.55, kind: 'sheets', title: 'Sheets', winLeft: 124, chatLeft: 790, user: 'yubiru, add up the scores and grade everyone' },
  { start: 10.55, end: 11.95, kind: 'photo', title: 'Photos', winLeft: 536, chatLeft: 76, user: 'yubiru, save this dish to my notes' },
  { start: 11.95, end: 12.95, kind: 'piano', title: 'Piano Roll', winLeft: 124, chatLeft: 790, user: 'yubiru, add a few piano chords' },
];
const s5Host = $('s5-groups');
S5_GROUPS.forEach(g => {
  const demo = YB[g.kind](616, 384, {});
  g.demo = demo;
  g.root = document.createElement('div'); g.root.className = 's5-group';
  g.root.innerHTML = `<div class="s5-win" style="left:${g.winLeft}px"><div class="s5-titlebar"><div class="s5-dots"><span style="background:#ff5f57"></span><span style="background:#febc2e"></span><span style="background:#28c840"></span></div><span>${g.title}</span></div><div class="s5-body"></div></div>
  <div class="s5-chat" style="left:${g.chatLeft}px"><div class="imsg-blue">${g.user}</div><div class="imsg-orange">on it!</div></div>`;
  g.root.querySelector('.s5-body').appendChild(demo.el);
  g.win = g.root.querySelector('.s5-win'); g.user_el = g.root.querySelector('.imsg-blue'); g.bot_el = g.root.querySelector('.imsg-orange');
  s5Host.appendChild(g.root);
});
const elS5Mascot = $('s5-top-mascot');
function renderScene5(t) {
  S5_GROUPS.forEach((g, gi) => {
    const first = gi === 0, last = gi === S5_GROUPS.length - 1;
    const enter = easeOutCubic(seg(t, g.start - 0.05, g.start + 0.5));
    const exit = last ? 0 : easeInOutCubic(seg(t, g.end - 0.12, g.end + 0.2));
    const vis = t >= g.start - 0.08 && t <= g.end + 0.3;
    g.root.style.display = vis ? 'block' : 'none';
    if (!vis) return;
    g.root.style.opacity = (clamp(enter * 1.3) * (1 - exit)).toFixed(3);
    g.win.style.transform = `translate(${(lerp(first ? 0 : 60, 0, enter) - exit * 30).toFixed(1)}px,${(lerp(first ? 26 : 0, 0, enter) - exit * 22).toFixed(1)}px) scale(${lerp(0.97, 1, enter).toFixed(3)})`;
    const ua = easeOutBack(seg(t, g.start + 0.3, g.start + 0.65)), ba = easeOutBack(seg(t, g.start + 0.7, g.start + 1.05));
    g.user_el.style.opacity = clamp(ua).toFixed(3); g.user_el.style.transform = `translateY(${((1 - ua) * 18).toFixed(1)}px) scale(${lerp(0.85, 1, ua).toFixed(3)})`;
    g.bot_el.style.opacity = clamp(ba).toFixed(3); g.bot_el.style.transform = `translateY(${((1 - ba) * 18).toFixed(1)}px) scale(${lerp(0.85, 1, ba).toFixed(3)})`;
    g.demo.update(seg(t, g.start + 0.15, g.end - (last ? 0.05 : 0.12)));
  });
  elS5Mascot.style.transform = `translateX(-50%) translateY(${(Math.sin(t * 2.4) * 3).toFixed(1)}px)`;
}

/* ---------- Scene 6 : Notes ---------- */
const elS6Cam = $('s6-camera'), elS6HlBg = $('s6-hl-bg'), elS6HlBlack = $('s6-hl-black');
function renderScene6(t) {
  const hlP = seg(t, 13.22, 14.55);
  const hlPct = (easeInOutCubic(hlP) * 95).toFixed(2) + '%';
  elS6HlBg.style.width = hlPct; elS6HlBlack.style.width = hlPct;
  const z = easeInOutCubic(seg(t, 13.7, 14.55));
  elS6Cam.style.transform = `translate(${lerp(40, 0, z)}px,${lerp(89, 0, z)}px) scale(${lerp(3.06, 1.0, z)})`;
}

/* ---------- Scene 7 : 16 dots ---------- */
const s7Ctx = $('s7-canvas').getContext('2d');
const elS7Text = $('s7-text');
const S7_BRACKET_PTS = [[347, 206], [930, 205], [338, 268], [397, 268], [498, 268], [777, 268], [880, 268], [935, 268], [341, 448], [397, 448], [499, 448], [777, 448], [880, 448], [935, 448], [347, 511], [930, 511]];
const S7_CIRCLE_COLORS = [[245, 190, 45], [105, 165, 248], [45, 157, 105], [222, 82, 76], [54, 128, 245], [45, 157, 105], [245, 190, 45], [105, 165, 248], [45, 157, 105], [222, 82, 76], [54, 128, 245], [245, 190, 45], [105, 165, 248], [45, 157, 105], [222, 82, 76], [54, 128, 245]];
function renderScene7(t) {
  s7Ctx.clearRect(0, 0, 1276, 718);
  const cx = 637, cy = 358, R = 332;
  const morphP = easeInOutCubic(seg(t, 16.95, 17.75));
  const rotRad = ((t - 18.4) * 5.0) * Math.PI / 180;
  const pop = t < 16.6 ? 1 : 1;
  for (let i = 0; i < 16; i++) {
    const [bx, by] = S7_BRACKET_PTS[i];
    const ang = (-174 + i * 22.5) * Math.PI / 180 + rotRad;
    const x = lerp(bx, cx + Math.cos(ang) * R, morphP), y = lerp(by, cy + Math.sin(ang) * R, morphP);
    const [cr, cg, cb] = S7_CIRCLE_COLORS[i];
    const r = Math.round(lerp(52, cr, morphP)), g = Math.round(lerp(152, cg, morphP)), b = Math.round(lerp(245, cb, morphP));
    const alpha = clamp((t - 16.0 - i * 0.012) / 0.2);
    const rad = lerp(6.2, 7.2, morphP) * (1 + 0.25 * Math.sin(clamp((t - 16.0 - i * 0.012) / 0.3) * Math.PI)) * pop;
    s7Ctx.beginPath(); s7Ctx.arc(x, y, rad, 0, Math.PI * 2);
    s7Ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`; s7Ctx.fill();
  }
  const w1 = ['Just', 'point', '&amp;', 'speak.'], at1 = [16.15, 16.3, 16.45, 16.6];
  const out1 = 1 - easeInOutCubic(seg(t, 17.0, 17.3));
  const w2 = ['and', 'Yubiru', 'can', 'help', 'complete', 'the', 'work', 'for', 'you.'];
  let html = '';
  if (out1 > 0.001) {
    html += `<div class="s7-line" style="opacity:${out1.toFixed(3)};transform:translateY(${((1 - out1) * -14).toFixed(1)}px)">` + w1.map((w, i) => {
      const a = easeOutCubic(seg(t, at1[i], at1[i] + 0.25));
      return `<span class="s7-word" style="opacity:${a.toFixed(3)};transform:translateY(${((1 - a) * 12).toFixed(1)}px);margin:0 5px;">${w}</span>`;
    }).join('') + '</div>';
  }
  if (t > 17.1) {
    html += `<div class="s7-line">` + w2.map((w, i) => {
      const p = seg(t, 17.3 + i * 0.1, 17.3 + i * 0.1 + 0.3), a = easeOutCubic(p);
      const col = Math.round(lerp(175, 17, p));
      return `<span class="s7-word" style="opacity:${a.toFixed(3)};transform:translateY(${((1 - a) * 12).toFixed(1)}px);color:rgb(${col},${col},${col});margin:0 3.5px;">${w}</span>`;
    }).join('') + '</div>';
  }
  elS7Text.innerHTML = html;
}

/* ---------- Scene 8 : "Eyes & Hands with Yubiru" ---------- */
const d8 = YB.sheets(556, 558, { rows: 14 });
$('s8-left-panel').appendChild(d8.el);
const s8Items = [['s8-t-1', 19.95], ['s8-ic-top', 20.15], ['s8-t-2', 20.35], ['s8-ic-mid', 20.55], ['s8-t-3', 20.75]].map(([id, at]) => ({ el: $(id), at }));
const s8Chips = [...$('s8-ic-top').children, ...$('s8-ic-mid').children];
function renderScene8(t) {
  d8.update(seg(t, 20.0, 23.1));
  s8Items.forEach(({ el, at }) => {
    const a = easeOutCubic(seg(t, at, at + 0.4));
    el.style.opacity = a.toFixed(3);
    el.style.transform = `translateY(${((1 - a) * 22).toFixed(1)}px)`;
    el.style.filter = a < 1 ? `blur(${((1 - a) * 5).toFixed(1)}px)` : 'none';
  });
  s8Chips.forEach((c, i) => {
    const at = (i < 3 ? 20.2 : 20.6) + (i % 3) * 0.08;
    const a = easeOutBack(seg(t, at, at + 0.4));
    c.style.transform = `scale(${lerp(0.4, 1, a).toFixed(3)}) translateY(${(Math.sin(t * 2.2 + i) * 2).toFixed(1)}px)`;
    c.style.opacity = clamp(a).toFixed(3);
  });
  const exitP = easeInOutCubic(seg(t, 23.15, 23.6));
  $('s8-left-panel').style.transform = `translateY(${-exitP * 240}px)`;
  $('s8-right-panel').style.transform = `translateY(${-exitP * 120}px)`;
}

/* ---------- Scene 9 : hanging glass cards on a dusk sky ---------- */
const elS9Sky = $('s9-sky'), s9Cards = [$('s9-c1'), $('s9-c2'), $('s9-c3')];
const S9 = [{ in: 23.55, out: 25.2 }, { in: 24.85, out: 26.6 }, { in: 26.15, out: 99 }];
function renderScene9(t) {
  elS9Sky.style.transform = `translateX(${(-(t - 23.5) * 10).toFixed(1)}px) scale(${lerp(1.18, 1.3, seg(t, 23.5, 29)).toFixed(4)})`;
  s9Cards.forEach((c, i) => {
    const a = S9[i];
    const pin = easeOutCubic(seg(t, a.in, a.in + 0.75));
    const pout = easeInOutCubic(seg(t, a.out, a.out + 0.55));
    const y = lerp(i === 0 ? 360 : 720, 294 - (i === 2 ? 10 : 0), pin) - pout * 440;
    const sway = Math.sin((t - a.in) * 2.1 + i) * 0.9 * (1 - pin * 0.35);
    c.style.transform = `translateY(${y.toFixed(1)}px) rotate(${sway.toFixed(2)}deg)`;
    c.style.opacity = (clamp(pin * 1.5) * (1 - clamp(pout * 1.15))).toFixed(3);
  });
}

/* ---------- Scene 10 : kinetic type ---------- */
const head = $('s10-headline');
head.innerHTML = '<div id="s10-line"><span id="s10-your">your&nbsp;</span><span id="s10-box"><span class="w old"></span><span class="w new"></span></span></div><span id="s10-measure"></span>';
const elBox = $('s10-box'), elOld = elBox.querySelector('.old'), elNew = elBox.querySelector('.new'), elMeasure = $('s10-measure'), elYour = $('s10-your');
const elS10Cur = $('s10-cursor');
const S10_WORDS = [
  { w: 'apps', at: 28.95, cls: 'stk' }, { w: 'workflow', at: 30.1, cls: '' },
  { w: 'ai buddy', at: 31.5, cls: 'sel' }, { w: 'Yubiru', at: 32.3, cls: 'sel' },
];
const wCache = {};
function measureW(txt) {
  if (wCache[txt]) return wCache[txt];
  elMeasure.textContent = txt;
  const v = elMeasure.getBoundingClientRect().width / (RENDER_MODE ? 1 : (parseFloat($('stage').style.transform.replace(/[^0-9.]/g, '')) || 1));
  if (document.fonts.status === 'loaded') wCache[txt] = v;
  return v;
}
function charsHtml(txt, n) {
  return txt.split('').map((ch, i) => `<span class="s10-wf-char" style="${i < n ? '' : 'opacity:0;'}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
}
const CUR_KF = [
  [28.95, 1.12, 452], [29.9, 1.04, 430], [30.15, 0.0, 416], [31.3, 1.0, 416], [31.55, 0.0, 416],
  [32.15, 1.0, 416], [32.35, 1.18, 452], [32.6, 1.2, 470],
];
function curAt(t) {
  if (t <= CUR_KF[0][0]) return CUR_KF[0];
  for (let i = 0; i < CUR_KF.length - 1; i++) {
    const a = CUR_KF[i], b = CUR_KF[i + 1];
    if (t <= b[0]) { const e = easeInOutCubic((t - a[0]) / (b[0] - a[0])); return [t, lerp(a[1], b[1], e), lerp(a[2], b[2], e)]; }
  }
  return CUR_KF[CUR_KF.length - 1];
}
const widgetIds = ['s10-dock', 's10-seg', 's10-slider', 's10-drop', 's10-cal', 's10-media', 's10-swatch', 's10-timeline'];
function renderScene10(t) {
  widgetIds.forEach((id, i) => {
    const el = $(id), a = easeOutBack(seg(t, 28.7 + i * 0.07, 29.3 + i * 0.07));
    const tilt = (1 - easeOutCubic(seg(t, 28.9, 29.5))) * 4 * (i % 2 ? 1 : -1);
    el.style.opacity = clamp(a).toFixed(3);
    el.style.transform = `translateY(${((1 - a) * 26 + Math.sin(t * 1.6 + i * 1.1) * 4).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg) scale(${lerp(0.85, 1, a).toFixed(3)})`;
  });
  let k = 0; for (let i = 0; i < S10_WORDS.length; i++) if (t >= S10_WORDS[i].at) k = i;
  const cur = S10_WORDS[k], prev = k > 0 ? S10_WORDS[k - 1] : null;
  const tp = prev ? easeOutCubic(seg(t, cur.at, cur.at + 0.45)) : 1;
  const pad = 12;
  const newW = measureW(cur.w) + pad, oldW = prev ? measureW(prev.w) + pad : newW;
  const typed = k === 0 ? Math.max(1, Math.min(4, Math.ceil(seg(t, 28.92, 29.2) * 4))) : cur.w.length;
  elNew.innerHTML = charsHtml(cur.w, typed);
  elNew.className = 'w new ' + cur.cls;
  elNew.style.opacity = tp.toFixed(3);
  elNew.style.transform = `translateY(${((1 - tp) * 34).toFixed(1)}px)`;
  elNew.style.filter = tp < 1 ? `blur(${((1 - tp) * 6).toFixed(1)}px)` : 'none';
  if (prev && tp < 1) {
    elOld.innerHTML = charsHtml(prev.w, prev.w.length); elOld.className = 'w old ' + prev.cls;
    elOld.style.opacity = (1 - tp).toFixed(3); elOld.style.transform = `translateY(${(-tp * 34).toFixed(1)}px)`;
    elOld.style.filter = `blur(${(tp * 6).toFixed(1)}px)`; elOld.style.display = 'block';
  } else elOld.style.display = 'none';
  const boxW = lerp(oldW, newW, tp);
  elBox.style.width = boxW.toFixed(1) + 'px';

  const selStart = k === 2 ? 31.55 : 32.4;
  const selP = cur.cls === 'sel' ? (k === 2 ? easeInOutCubic(seg(t, 31.55, 32.15)) : 1) : 0;
  if (cur.cls === 'sel') {
    elNew.style.backgroundImage = 'linear-gradient(#c5e8ff,#c5e8ff)';
    elNew.style.backgroundRepeat = 'no-repeat';
    elNew.style.backgroundSize = `${(selP * 100).toFixed(1)}% 100%`;
  } else { elNew.style.backgroundImage = 'none'; }

  const yourW = measureW('your\u00a0');
  const lineLeft = (1276 - (yourW + boxW)) / 2;
  const wordLeft = lineLeft + yourW;
  if (k === 1) {
    const [, fx] = curAt(t);
    const cxp = wordLeft + 6 + fx * (boxW - pad);
    [...elNew.children].forEach((c, i) => {
      const cc = wordLeft + 6 + c.offsetLeft + c.offsetWidth / 2;
      const lift = Math.max(0, 1 - Math.abs(cxp - cc) / 95) * -16;
      c.style.transform = `translateY(${lift.toFixed(1)}px)`;
    });
  } else [...elNew.children].forEach(c => { c.style.transform = ''; });
  const [, fx, cy] = curAt(t);
  elS10Cur.style.left = (wordLeft + 6 + fx * (boxW - pad)).toFixed(1) + 'px';
  elS10Cur.style.top = cy.toFixed(1) + 'px';
  elS10Cur.style.opacity = (seg(t, 28.95, 29.15) * (1 - seg(t, 32.45, 32.6))).toFixed(3);
}

/* ---------- Scene 11 : Meet Yubiru + cursor underline ---------- */
const elS11Text = $('s11-text'), elS11Rest = $('s11-rest'), elS11Caret = $('s11-caret'), elFly = $('s11-fly'), elUL = $('s11-underline'), elTextWrap = $('s11-text-wrap');
const HOME = { x: 667.2, y: 278.8 };
let s11Box = null;
function s11Measure() {
  if (s11Box && document.fonts.status === 'loaded') return s11Box;
  const sc = RENDER_MODE ? 1 : (parseFloat($('stage').style.transform.replace(/[^0-9.]/g, '')) || 1);
  const span = $('s11-line'); const r = span.getBoundingClientRect(), s = $('stage').getBoundingClientRect();
  const b = { x0: (r.left - s.left) / sc, x1: (r.right - s.left) / sc };
  if (document.fonts.status === 'loaded' && b.x1 - b.x0 > 100) s11Box = b;
  return b;
}
const bez = (p0, p1, p2, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
function renderScene11(t) {
  const full = 'Meet Yubiru';
  const count = Math.max(5, Math.round(5 + clamp((t - 32.55) / 0.65) * (full.length - 5)));
  elS11Text.textContent = full.slice(0, count);
  elS11Rest.textContent = full.slice(count);
  const caretOn = t < 34.1 ? true : (Math.floor((t - 34.1) / 0.45) % 2 === 0) && t < 35.0;
  elS11Caret.style.opacity = (t < 33.2 ? 1 : (Math.floor((t - 33.2) / 0.5) % 2 === 0 ? 1 : 0.0)) * (t > 33.5 && t < 34.4 ? 0 : 1);

  const b = s11Measure();
  const lineY = 400;
  const start = [b.x0 - 4, lineY + 2], end = [b.x1 + 2, lineY + 2];
  const fOut = easeInOutCubic(seg(t, 33.2, 33.72));
  const draw = easeInOutCubic(seg(t, 33.72, 34.38));
  const back = easeInOutCubic(seg(t, 34.45, 35.0));
  let x, y, sc = 1;
  if (t < 33.2) { x = HOME.x; y = HOME.y; }
  else if (t < 33.72) { [x, y] = bez([HOME.x, HOME.y], [HOME.x - 150, lineY - 40], start, fOut); sc = lerp(1, 1.3, fOut); }
  else if (t < 34.45) { x = lerp(start[0], end[0], draw); y = lineY + 2 - Math.sin(draw * Math.PI) * 4; sc = 1.3; }
  else { [x, y] = bez(end, [end[0] + 120, lineY - 60], [HOME.x, HOME.y], back); sc = lerp(1.3, 1, back); }
  const pulse = t > 35.0 ? Math.sin(seg(t, 35.0, 35.22) * Math.PI) * 0.12 : 0;
  elFly.style.transform = `translate(${(x - 16.5).toFixed(1)}px,${(y - 16.5).toFixed(1)}px) scale(${(sc + pulse).toFixed(3)})`;
  elFly.style.opacity = '1';
  const ulw = t < 33.72 ? 0 : (x - start[0]);
  elUL.style.left = start[0] + 'px';
  elUL.style.top = (lineY - 1) + 'px';
  elUL.style.width = Math.max(0, t < 34.45 ? ulw : (end[0] - start[0])).toFixed(1) + 'px';
  elUL.style.opacity = '1';
}

/* ---------- master timeline with crossfades ---------- */
const FADE = 0.16;
const SCENES = [
  { el: elS12, a: 0, b: 3.55, fn: renderScene12 }, { el: elS3, a: 3.55, b: 5.55, fn: renderScene3 },
  { el: elS4, a: 5.55, b: 8.35, fn: renderScene4 }, { el: elS5, a: 8.35, b: 12.95, fn: renderScene5 },
  { el: elS6, a: 12.95, b: 16.15, fn: renderScene6 }, { el: elS7, a: 16.15, b: 19.95, fn: renderScene7 },
  { el: elS8, a: 19.95, b: 23.55, fn: renderScene8 }, { el: elS9, a: 23.55, b: 28.95, fn: renderScene9 },
  { el: elS10, a: 28.95, b: 32.55, fn: renderScene10 }, { el: elS11, a: 32.55, b: 99, fn: renderScene11 },
];
window.renderFrame = function (tSec) {
  const t = clamp(tSec, 0, DURATION);
  SCENES.forEach((s, i) => {
    const vis = i === 0 ? t <= s.b + FADE : (t >= s.a - FADE && t <= s.b + FADE);
    s.el.classList.toggle('active', vis);
    if (!vis) return;
    const op = i === 0 ? 1 : easeInOutCubic(seg(t, s.a - FADE, s.a + FADE));
    s.el.style.opacity = op.toFixed(3);
    s.fn(t);
  });
};

function fitStage() {
  if (RENDER_MODE) return;
  const s = Math.min(window.innerWidth / 1276, window.innerHeight / 718);
  $('stage').style.transform = `scale(${s})`;
}
window.addEventListener('resize', fitStage); fitStage();

if (!RENDER_MODE) {
  let playing = true, curT = 0, lastNow = performance.now();
  const scrubber = $('scrubber'), timeLabel = $('time-label'), btnPlay = $('btn-play');
  btnPlay.onclick = () => { playing = !playing; btnPlay.textContent = playing ? 'Pause' : 'Play'; lastNow = performance.now(); };
  scrubber.oninput = () => { curT = parseFloat(scrubber.value); window.renderFrame(curT); timeLabel.textContent = `${curT.toFixed(2)} / ${DURATION.toFixed(2)}s`; };
  function tick(now) {
    if (playing) {
      curT = (curT + (now - lastNow) / 1000) % DURATION;
      scrubber.value = curT.toFixed(2);
      timeLabel.textContent = `${curT.toFixed(2)} / ${DURATION.toFixed(2)}s`;
      window.renderFrame(curT);
    }
    lastNow = now; requestAnimationFrame(tick);
  }
  window.renderFrame(0); requestAnimationFrame(tick);
} else window.renderFrame(0);

Promise.all([document.fonts.ready, ...[...document.images].map(i => i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; }))])
  .then(() => { window.renderFrame(0); window.__READY__ = true; });
