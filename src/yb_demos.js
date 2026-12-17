/* Yubiru demo components: pure functions of progress p (0..1). No faces, English only. */
(function () {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const eo = t => 1 - Math.pow(1 - clamp(t), 3);
  const eio = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const mk = (tag, cls, style, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (style) e.style.cssText = style;
    if (html != null) e.innerHTML = html;
    return e;
  };

  const css = `
  .yb-demo{position:relative;overflow:hidden;background:#fff;font-family:'Inter','Poppins',sans-serif;color:#202124}
  .yb-ov{position:absolute;left:0;top:0;pointer-events:none;z-index:15;overflow:visible}
  .yb-ptr{position:absolute;left:0;top:0;z-index:30;pointer-events:none;will-change:transform}
  .yb-ptr svg{display:block;filter:drop-shadow(0 3px 5px rgba(0,40,120,.35))}
  .yb-ptr-pill{position:absolute;left:17px;top:19px;white-space:nowrap;font-size:11.5px;font-weight:500;letter-spacing:-.01em;
    color:#fff;background:linear-gradient(180deg,#4aa0ff,#1f74ec);border:1.5px solid rgba(255,255,255,.9);border-radius:999px;padding:3px 10px;
    box-shadow:0 4px 12px rgba(25,100,225,.35)}
  .yb-bar{position:absolute;left:0;right:0;top:0;height:22px;background:linear-gradient(180deg,#f0f0f0,#dedede);border-bottom:1px solid #c8c8c8;
    display:flex;align-items:center;padding-left:9px;gap:5px;z-index:12;font-size:10.5px;color:#555;font-weight:500}
  .yb-bar i{width:9px;height:9px;border-radius:50%;display:block}
  .yb-bar b{position:absolute;left:0;right:0;text-align:center;font-weight:500}
  .yb-sh-cell{position:absolute;font-size:11px;line-height:24px;height:24px;padding:0 7px;white-space:nowrap;overflow:hidden;border-right:1px solid #e3e5e8;border-bottom:1px solid #e3e5e8}
  .yb-sh-head{background:#f3f4f6;font-weight:600;color:#3c4043}
  .yb-sh-letter{position:absolute;height:18px;line-height:18px;text-align:center;font-size:10px;color:#6b6f76;background:#f3f4f6;border-right:1px solid #e3e5e8;border-bottom:1px solid #dcdfe3}
  .yb-sh-rn{position:absolute;left:0;width:26px;height:24px;line-height:24px;text-align:center;font-size:10px;color:#6b6f76;background:#f3f4f6;border-bottom:1px solid #e3e5e8;border-right:1px solid #dcdfe3}
  .yb-grade{font-weight:700}
  .yb-card{position:absolute;z-index:20;background:rgba(255,255,255,.94);backdrop-filter:blur(10px);border-radius:14px;padding:11px 15px;
    box-shadow:0 12px 30px rgba(0,0,0,.28);font-family:'Poppins',sans-serif;color:#15161b}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function pointer() {
    const el = mk('div', 'yb-ptr');
    el.innerHTML = '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 2.5 L3 20 L7.6 15.8 L10.8 23 L14 21.6 L10.9 14.6 L17.2 14.6 Z" fill="#2186ff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg><div class="yb-ptr-pill"></div>';
    const pill = el.lastChild; let last = null;
    return {
      el,
      set(x, y, op, label) {
        el.style.transform = `translate(${(x - 3).toFixed(1)}px,${(y - 2.5).toFixed(1)}px)`;
        el.style.opacity = op.toFixed(3);
        if (label != null && label !== last) { pill.textContent = label; last = label; }
      },
    };
  }

  // hand-drawn circle: returns {d, x, y} for progress q (0..1)
  function spiral(cx, cy, rx, ry, q) {
    const total = Math.PI * 2 * 1.12, start = -Math.PI / 2 - 0.9;
    const n = Math.max(2, Math.round(80 * q));
    let d = '', x = 0, y = 0;
    for (let i = 0; i <= n; i++) {
      const u = total * q * (i / n);
      const r = 1 + 0.075 * (u / (Math.PI * 2)) + 0.012 * Math.sin(u * 3);
      x = cx + rx * r * Math.cos(start + u);
      y = cy + ry * r * Math.sin(start + u);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return { d, x, y };
  }
  const circleSvg = (w, h) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'yb-ov'); s.setAttribute('width', w); s.setAttribute('height', h);
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#ff3b5c'); p.setAttribute('stroke-width', '3.6');
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    p.style.filter = 'drop-shadow(0 1px 2px rgba(120,0,20,.25))';
    s.appendChild(p);
    return { svg: s, path: p };
  };

  // ---------------------------------------------------------------- SHEETS
  function sheets(w, h, o = {}) {
    const top0 = o.chrome ? 22 : 0;
    const el = mk('div', 'yb-demo', `width:${w}px;height:${h}px`);
    if (o.chrome) el.appendChild(mk('div', 'yb-bar', '', '<i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><b>Class grades</b>'));
    el.appendChild(mk('div', '', `position:absolute;left:0;right:0;top:${top0}px;height:34px;border-bottom:1px solid #e3e5e8;display:flex;align-items:center;padding-left:12px;gap:12px;font-size:12px;color:#3c4043`,
      '<span style="width:18px;height:22px;border-radius:3px;background:#1fa463;display:inline-block"></span><b style="font-weight:600;font-size:13px">Class grades</b><span style="color:#777">File &nbsp; Edit &nbsp; View &nbsp; Insert &nbsp; Format</span>'));
    const fb = mk('div', '', `position:absolute;left:0;right:0;top:${top0 + 34}px;height:22px;border-bottom:1px solid #e3e5e8;font-size:11px;line-height:22px;padding-left:10px;color:#3c4043;white-space:nowrap`);
    fb.innerHTML = '<span style="color:#888;font-style:italic;margin-right:12px">fx</span><span class="f"></span>';
    el.appendChild(fb); const fx = fb.lastChild;
    const W = w - 26, f = [0.22, 0.14, 0.16, 0.16, 0.16, 0.16];
    const colX = []; let acc = 26; f.forEach(v => { colX.push(acc); acc += v * W; }); colX.push(w);
    const hdrY = top0 + 56;
    ['A', 'B', 'C', 'D', 'E', 'F'].forEach((L, i) => el.appendChild(mk('div', 'yb-sh-letter', `left:${colX[i]}px;top:${hdrY}px;width:${colX[i + 1] - colX[i]}px`, L)));
    const tblTop = hdrY + 18, rowH = 24;
    const rows = o.rows != null ? o.rows : Math.floor((h - tblTop) / rowH) - 1;
    const names = ['Anna', 'Ben', 'Chloe', 'David', 'Emma', 'Felix', 'Grace', 'Henry', 'Iris', 'Jack', 'Kai', 'Lena', 'Mia', 'Noah'];
    const q = [18, 15, 19, 12, 17, 14, 20, 16, 13, 18, 15, 19, 14, 17], m = [78, 64, 91, 55, 83, 70, 95, 72, 60, 88, 67, 90, 74, 81], fn = [82, 70, 94, 61, 79, 66, 97, 75, 58, 85, 71, 93, 69, 84];
    const heads = ['Student', 'Quiz /20', 'Midterm', 'Final', 'Total', 'Grade'];
    const outCells = [];
    for (let r = 0; r <= rows; r++) {
      const y = tblTop + r * rowH;
      el.appendChild(mk('div', 'yb-sh-rn', `top:${y}px`, String(r + 1)));
      for (let c = 0; c < 6; c++) {
        const cw = colX[c + 1] - colX[c];
        let txt = '', cls = 'yb-sh-cell';
        if (r === 0) { txt = heads[c]; cls += ' yb-sh-head'; }
        else {
          const i = r - 1;
          const tot = Math.round(q[i] + m[i] * 0.3 + fn[i] * 0.5);
          const g = tot >= 90 ? 'A' : tot >= 80 ? 'B' : tot >= 70 ? 'C' : tot >= 60 ? 'D' : 'F';
          txt = [names[i], q[i], m[i], fn[i], tot, g][c];
          if (c === 0) cls += '';
        }
        const cell = mk('div', cls + (c === 5 && r > 0 ? ' yb-grade' : ''), `left:${colX[c]}px;top:${y}px;width:${cw}px;${c > 0 && r > 0 ? 'text-align:right;' : ''}`, String(txt));
        if (r > 0 && c >= 4) { cell.style.opacity = 0; if (c === 4) cell.style.fontWeight = '600'; outCells.push({ r: r - 1, c, cell }); }
        el.appendChild(cell);
      }
    }
    const ov = circleSvg(w, h); el.appendChild(ov.svg);
    const ptr = pointer(); el.appendChild(ptr.el);
    const x0 = colX[4], x1 = w - 4, y0 = tblTop, y1 = tblTop + (rows + 1) * rowH;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + 14, ry = (y1 - y0) / 2 + 10;
    const sp0 = spiral(cx, cy, rx, ry, 0.0001);
    const totalCx = (colX[4] + colX[5]) / 2 + 6;
    return {
      el,
      update(p) {
        const q = seg(p, 0.14, 0.5);
        const sp = spiral(cx, cy, rx, ry, Math.max(q, 0.0001));
        ov.path.setAttribute('d', q > 0.001 ? sp.d : '');
        const fill = seg(p, 0.5, 0.94);
        let px, py, label;
        if (p < 0.14) {
          const e = eio(seg(p, 0.0, 0.14));
          px = lerp(w + 30, sp0.x, e); py = lerp(h * 0.78, sp0.y, e); label = 'Yubiru';
        } else if (p < 0.5) { px = sp.x; py = sp.y; label = 'Found it'; }
        else {
          const rowF = fill * (rows + 0.2);
          const e = eio(seg(p, 0.5, 0.58));
          const tx = totalCx + 8, ty = tblTop + rowH * (Math.min(rowF, rows) + 0.55);
          px = lerp(sp.x, tx, e); py = lerp(sp.y, ty, e); label = p < 0.94 ? 'Calculating…' : 'Done ✓';
        }
        ptr.set(px, py, eo(seg(p, 0, 0.05)) * (1 - 0.0 * seg(p, 0.98, 1)), label);
        outCells.forEach(({ r, c, cell }) => {
          const a = clamp(fill * rows - r + (c === 5 ? -0.45 : 0));
          cell.style.opacity = eo(a).toFixed(3);
          cell.style.transform = `translateY(${((1 - eo(a)) * 7).toFixed(1)}px)`;
        });
        fx.textContent = q > 0.9 ? '=B2 + C2*0.3 + D2*0.5' : '';
        ov.path.style.opacity = (1 - 0.35 * seg(p, 0.55, 0.9)).toFixed(3);
      },
    };
  }

  // ---------------------------------------------------------------- PHOTO
  function photo(w, h, o = {}) {
    const el = mk('div', 'yb-demo', `width:${w}px;height:${h}px;background:#222`);
    const img = mk('img', '', 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 50%');
    img.src = '../assets/yubiru/pasta_clean.jpg'; el.appendChild(img);
    if (o.chrome) el.appendChild(mk('div', 'yb-bar', 'background:linear-gradient(180deg,rgba(240,240,240,.92),rgba(222,222,222,.92))', '<i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><b>Photos</b>'));
    const ov = circleSvg(w, h); el.appendChild(ov.svg);
    const ptr = pointer(); el.appendChild(ptr.el);
    const card = mk('div', 'yb-card', `left:14px;bottom:14px;width:${Math.min(290, w - 28)}px`,
      '<div style="font-size:14px;font-weight:600;letter-spacing:-.02em">Spaghetti carbonara</div><div style="font-size:11.5px;color:#555;margin-top:2px">Eggs · Pancetta · Pecorino · Pepper</div><div class="ok" style="font-size:11.5px;font-weight:600;color:#1a8f4a;margin-top:6px">✓ Saved to Notes</div>');
    el.appendChild(card); const ok = card.querySelector('.ok');
    return {
      el,
      update(p) {
        const zoom = 1 + 0.05 * p; img.style.transform = `scale(${zoom.toFixed(4)})`;
        const sc = Math.max(w / 1152, h / 864) * zoom, r = 332 * sc;
        const cx = w / 2, cy = h / 2 - 4 * sc;
        const q = seg(p, 0.14, 0.58);
        const sp = spiral(cx, cy, r, r, Math.max(q, 0.0001));
        ov.path.setAttribute('d', q > 0.001 ? sp.d : '');
        const sp0 = spiral(cx, cy, r, r, 0.0001);
        let px, py, label;
        if (p < 0.14) { const e = eio(seg(p, 0, 0.14)); px = lerp(w + 24, sp0.x, e); py = lerp(h * 0.9, sp0.y, e); label = 'Yubiru'; }
        else if (p < 0.58) { px = sp.x; py = sp.y; label = 'This dish'; }
        else { const e = eio(seg(p, 0.58, 0.8)); px = lerp(sp.x, w - 40, e); py = lerp(sp.y, h - 40, e); label = 'Noted ✓'; }
        ptr.set(px, py, eo(seg(p, 0, 0.05)), label);
        const a = eo(seg(p, 0.62, 0.8));
        card.style.opacity = a.toFixed(3); card.style.transform = `translateY(${((1 - a) * 18).toFixed(1)}px)`;
        ok.style.opacity = eo(seg(p, 0.84, 0.95)).toFixed(3);
      },
    };
  }

  // ---------------------------------------------------------------- PIANO ROLL
  function piano(w, h, o = {}) {
    const top0 = o.chrome ? 22 : 0;
    const el = mk('div', 'yb-demo', `width:${w}px;height:${h}px;background:#16181d`);
    if (o.chrome) el.appendChild(mk('div', 'yb-bar', 'background:linear-gradient(180deg,#34363d,#26282e);border-color:#111;color:#bbb', '<i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><b>Piano Roll</b>'));
    const tb = top0, tbH = 30;
    el.appendChild(mk('div', '', `position:absolute;left:0;right:0;top:${tb}px;height:${tbH}px;background:#20232a;border-bottom:1px solid #0e0f12;display:flex;align-items:center;gap:10px;padding-left:14px;font-size:11px;color:#9aa1ad`,
      '<span style="width:8px;height:8px;border-radius:50%;background:#2f7bff;display:inline-block"></span><b style="font-weight:600;color:#dfe3ea">Grand Piano</b><span>120 BPM</span><span>Snap 1/4</span>'));
    const gTop = tb + tbH, keyW = 56, R = Math.max(8, Math.round((h - gTop) / 17)), rh = (h - gTop) / R;
    const blackPat = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
    const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    for (let r = 0; r < R; r++) {
      const blk = blackPat[r % 12];
      el.appendChild(mk('div', '', `position:absolute;left:0;top:${gTop + r * rh}px;width:${keyW}px;height:${rh}px;background:${blk ? '#23252b' : '#e9e9ec'};border-bottom:1px solid ${blk ? '#111' : '#bbb'};font-size:9px;color:#777;padding-left:6px;line-height:${rh}px`, blk ? '' : names[(11 - (r % 12) + 12) % 12] || ''));
      el.appendChild(mk('div', '', `position:absolute;left:${keyW}px;right:0;top:${gTop + r * rh}px;height:${rh}px;background:${blk ? '#1a1c21' : '#1e2025'};border-bottom:1px solid #121317`));
    }
    const colW = 40, cols = Math.ceil((w - keyW) / colW);
    for (let c = 0; c <= cols; c++) el.appendChild(mk('div', '', `position:absolute;left:${keyW + c * colW}px;top:${gTop}px;bottom:0;width:1px;background:${c % 4 ? '#262930' : '#343842'}`));
    // chords: 4 chords x 3 notes
    const bases = [Math.round(R * 0.60), Math.round(R * 0.46), Math.round(R * 0.54), Math.round(R * 0.38)];
    const span = Math.min(2.4, (w - keyW - 20) / colW / 4);
    const notes = [];
    bases.forEach((b, ci) => {
      [0, 2, 4].forEach((off, ni) => notes.push({ x: keyW + 14 + ci * (span * colW + 6), len: span * colW - 6, row: b - off - (ci === 3 ? 0 : 0), t: 0.14 + (ci * 3 + ni) * 0.058 }));
    });
    const nEls = notes.map(n => {
      const e = mk('div', '', `position:absolute;left:${n.x}px;top:${gTop + n.row * rh + 1}px;width:${n.len}px;height:${rh - 2}px;border-radius:4px;background:linear-gradient(180deg,#5ba4ff,#2b6fe6);box-shadow:0 0 0 1px rgba(255,255,255,.25) inset,0 3px 10px rgba(47,123,255,.45);opacity:0;transform-origin:0 50%`);
      el.appendChild(e); return e;
    });
    const head = mk('div', '', `position:absolute;top:${gTop}px;bottom:0;width:2px;background:#fff;opacity:0;z-index:10;box-shadow:0 0 8px rgba(255,255,255,.7)`);
    el.appendChild(head);
    const ptr = pointer(); el.appendChild(ptr.el);
    return {
      el,
      update(p) {
        let last = notes[0], lastA = 0;
        notes.forEach((n, i) => {
          const a = eo(seg(p, n.t, n.t + 0.07));
          nEls[i].style.opacity = a.toFixed(3);
          nEls[i].style.transform = `scale(${lerp(0.4, 1, a).toFixed(3)},${lerp(0.4, 1, a).toFixed(3)})`;
          if (p >= n.t) { last = n; lastA = i; }
        });
        const nxt = notes[Math.min(lastA + 1, notes.length - 1)];
        const e = eio(seg(p, last.t, last.t + 0.06));
        const cur = p < notes[0].t ? null : last;
        let px, py;
        if (!cur) { const e0 = eio(seg(p, 0, notes[0].t)); px = lerp(w + 20, notes[0].x + 20, e0); py = lerp(h * 0.9, gTop + notes[0].row * rh + rh / 2, e0); }
        else {
          const tgt = (lastA < notes.length - 1) ? nxt : last;
          const e2 = eio(seg(p, last.t + 0.02, tgt.t));
          px = lerp(cur.x + 20, tgt.x + 20, e2); py = lerp(gTop + cur.row * rh + rh / 2, gTop + tgt.row * rh + rh / 2, e2);
        }
        const done = p > 0.8;
        ptr.set(px, py, eo(seg(p, 0, 0.05)), done ? 'Chords placed ✓' : 'Placing chords');
        const ph = seg(p, 0.78, 1);
        head.style.opacity = ph > 0 ? 1 : 0; head.style.left = lerp(keyW, w - 14, ph) + 'px';
      },
    };
  }

  window.YB = { sheets, photo, piano, clamp, lerp, eo, eio, seg };
})();
