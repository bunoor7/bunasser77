// 2 · Beat: words hit on the beat. The sentence is set like a poster, every line as wide as the screen, and nothing sits still
// for longer than two beats. "bpm" in the plan sets the pulse.
(() => {
  'use strict';
  const CB = globalThis.CB, {clamp, mix, seg, E, TAU} = CB, {sin, max, min, floor, exp, abs, round} = Math;
  const beat = s => 60 / (+s.film.plan.bpm || 120), pal = p => [p.one, p.two, p.three, p.four];
  const suit = (s, bg) => { const {p} = s, dark = CB.luma(bg) < .3; s.bg = bg; s.ink = CB.on(bg, p.one, p.three); s.acc = [p.two, p.hot, p.four, p.one, p.three].filter(c => c !== bg && c !== s.ink).sort((a, b) => CB.contrast(b, bg) - CB.contrast(a, bg))[0]; void dark; };
  const kick = s => exp(-((max(0, s.t) % beat(s)) / beat(s)) * 7);
  /** lines all as wide as w, together no taller than h */
  function poster(s, text, w, h) {
    let best = null; for (let k = 1; k <= Math.min(5, CB.count(text)); k++) {
      const L = CB.layout(text, {font: s.font, size: 1e4, maxW: w, maxH: text.includes('\n') ? h : 1e6, lines: k}), rows = (k === 1 && !/\n/.test(text) ? [L.words] : L.lines.map(l => l.words)).map(ws => { const t = ws.map(x => x.mark ? `*${x.str}*` : x.str).join(' '), r = CB.layout(t, {font: s.font, size: h * .62, maxW: w, lines: 1}); return {L: r, h: r.lines[0].asc + r.lines[0].desc}; });
      const gap = .1, tot = rows.reduce((n, r) => n + r.h, 0) * (1 + gap), z = min(1, h / tot), area = rows.reduce((n, r) => n + r.h * r.L.w, 0) * z * z; if (!best || area > best.area) best = {rows, z, area, gap};
    }
    let y = 0; const {rows, z, gap} = best; for (const r of rows) { r.y = y + r.h * z / 2; y += r.h * z * (1 + gap); } const H = y - rows[rows.length - 1].h * z * gap; for (const r of rows) r.y -= H / 2; return {rows, z, H};
  }
  const drawRow = (s, r, z, ink, acc) => { const {c} = s; c.save(); c.scale(z, z); for (const w of r.L.words) { c.fillStyle = w.mark ? acc : ink; CB.word(c, r.L, w); } c.restore(); };
  function paintIcon(s, m, size, tone) { const {c} = s, q = size / 100, col = {m: s.ink, a: tone === 'bad' ? s.ink : s.acc, w: s.bg, k: s.ink}; c.save(); c.translate(-size / 2, -size / 2); c.scale(q, q); c.lineCap = c.lineJoin = 'round'; let last = s.bg; for (const a of CB.iconParts(m)) { CB.trace(c, a.pts, a.closed); if (a.role === 'l') { c.lineWidth = 7; c.strokeStyle = last === s.ink ? s.bg : s.ink; c.stroke(); } else { c.fillStyle = last = col[a.role]; c.fill(); } } c.restore(); }
  const block = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

  CB.style('beat', {
    ar: 'ضربة', en: 'Beat', fonts: ['cairo'], cut: .3, lead: .12, blur: 5, cutCue: 'whoosh',
    looks: {
      acid: {ar: 'حامض', en: 'Acid', p: {one: '#0B0B10', two: '#C6FF3D', three: '#F6F4EE', four: '#5B3DF5', hot: '#FF4A2B'}},
      fire: {ar: 'نار', en: 'Fire', p: {one: '#17090B', two: '#FFB400', three: '#FFF3E2', four: '#E0162B', hot: '#FF5A1F'}},
      pop: {ar: 'بوب', en: 'Pop', p: {one: '#101B4D', two: '#FFD83D', three: '#FFFFFF', four: '#FF4F9A', hot: '#00A7E1'}},
    },
    ground(s) {
      const {c, W, H, u, p} = s, k = pal(p); suit(s, s.d.bg || k[[0, 1, 3, 2][s.i % 4]]); block(c, 0, 0, W, H, s.bg); if (s.d.type === 'words' || s.d.type === 'list' || s.d.type === 'steps' || s.d.type === 'compare') return;
      // rings thrown off by each beat
      const b = beat(s); c.strokeStyle = s.ink; for (let i = 0; i < 4; i++) { const f = (max(0, s.t) / b / 2 + i / 4) % 1; c.globalAlpha = .1 * (1 - f); c.lineWidth = 40 * u * (1 - f); c.beginPath(); c.arc(W / 2, H * .46, f * H * .72, 0, TAU); c.stroke(); } c.globalAlpha = 1;
    },
    join(s, q, A, B, o) {
      const {c, W, H} = s, m = (s.i + (o.wrap ? 1 : 0)) % 4, k = E.swift(q), clip = (x, y, w, h, f) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); f(); c.restore(); };
      if (m === 0) { c.save(); c.translate(-s.dir * W * k, 0); A(); c.restore(); c.save(); c.translate(s.dir * W * (1 - k), 0); clip(0, 0, W, H, B); c.restore(); }
      else if (m === 1) { B(); c.save(); c.globalAlpha = 1 - E.in2(seg(q, .55, 1)); const z = 1 + 7 * E.in(q); c.translate(W / 2, H * .46); c.scale(z, z); c.translate(-W / 2, -H * .46); A(); c.restore(); }
      else if (m === 2) { A(); for (let i = 0; i < 5; i++) { const e = E.swift(seg(q, i * .06, .76 + i * .06)), h = H / 5; clip(0, i * h, W, h + 1, () => { c.translate((i % 2 ? 1 : -1) * W * (1 - e), 0); c.beginPath(); c.rect(0, i * h, W, h + 1); c.clip(); B(); }); } }
      else { A(); c.save(); c.beginPath(); c.arc(W / 2, H * .46, Math.hypot(W, H) * .56 * k, 0, TAU); c.clip(); B(); c.restore(); }
    },
    say(s, text, cx, cy, w, h, o) {
      const {c, u} = s, b = beat(s) / 2, ink = o.ink || s.ink, acc = o.acc || s.acc, role = o.role || 'title';
      if (role === 'sub' || role === 'item') return CB.speak(s, text, cx, cy, w, h, o, {gap: .05, d: .26, lead: 1.22}, (wd, k, L) => { if (k <= 0) return; c.save(); c.translate((1 - E.out5(k)) * -s.dir * L.size * 1.6, 0); c.globalAlpha = min(1, k * 3); c.fillStyle = wd.mark ? acc : ink; CB.word(c, L, wd); c.restore(); });
      const P = poster(s, text, w, h), z = 1 + .018 * kick(s); c.save(); c.translate(cx, cy); c.scale(z, z);
      P.rows.forEach((r, i) => { const t = o.t + i * b, k = seg(s.t, t, t + .24); s.cue(t, 'thump', .8); if (k <= 0) return; const e = E.back(k, 1.3), side = i % 3 === 0 ? 0 : i % 2 ? 1 : -1; c.save(); c.translate(side * (1 - E.out5(k)) * s.W * .9, r.y); const g = side ? 1 : mix(2.6, 1, e); c.scale(g, g); c.globalAlpha = min(1, k * 4); drawRow(s, r, P.z, ink, acc); c.restore(); });
      c.restore(); void u; return o.t + P.rows.length * b + .1;
    },
    pic(s, m, cx, cy, size, t, o = {}) {
      const {c, u} = s; s.cue(t, 'thump', .7); const k = seg(s.t, t, t + .3); if (k <= 0) return; const e = E.back(k, 1.6), pulse = 1 + .05 * kick(s); c.save(); c.translate(cx, cy);
      if (typeof m !== 'string') { const r = m.width / m.height, w = min(o.w || size, (o.h || size) * r), h = w / r, y = E.out5(k); c.beginPath(); c.rect(-w / 2, -h / 2 + h * (1 - y), w, h * y); c.clip(); CB.cover(c, m, -w / 2, -h / 2, w, h, 1.12 - .06 * y + .02 * kick(s)); c.restore(); return; }
      c.rotate((1 - e) * -.5); c.scale(e * pulse, e * pulse); if (!o.small) for (let i = 3; i; i--) { const f = 1 + i * .1 * (1 + .6 * kick(s)); c.save(); c.scale(f, f); c.globalAlpha = .34 - i * .08; c.translate(-size / 2, -size / 2); c.scale(size / 100, size / 100); c.lineWidth = 1.1; c.strokeStyle = s.ink; for (const a of CB.iconParts(m)) if (a.role !== 'l' && a.role !== 'w') { CB.trace(c, a.pts, true); c.stroke(); } c.restore(); }
      c.globalAlpha = 1; paintIcon(s, m, size, o.tone); c.restore(); void u;
    },
    plate() {},
    badge(s, str, cx, cy, size, t) { const {c} = s, k = E.back(seg(s.t, t, t + .2)); if (s.t < t) return; c.save(); c.translate(cx, cy); c.scale(k, k); CB.label(c, str, 0, size * .36, {font: s.font, size: size * 1.05, color: s.acc}); c.restore(); },
    tag(s, text, cx, cy, t, o = {}) {
      const {c, u} = s, z0 = (o.button ? 78 : 56) * u, w0 = CB.width(text, s.font, z0), z = min(z0, z0 * ((o.w || s.box.w) - z0) / w0), w = w0 * z / z0 + z0 * .9, k = E.swift(seg(s.t, t, t + .26)); s.cue(t, 'click'); if (k <= 0) return; const bg = o.tone === 'bad' ? s.ink : s.acc, y = z0 * 1.55, f = o.button ? 1 + .05 * kick(s) : 1;
      c.save(); c.translate(cx, cy); c.scale(f, f); c.beginPath(); c.rect(s.dir > 0 ? -w / 2 : w / 2 - w * k, -y / 2, w * k, y); c.clip(); block(c, -w / 2, -y / 2, w, y, bg); CB.label(c, text, 0, z * .36, {font: s.font, size: z, color: CB.on(bg, s.p.one, s.p.three)}); c.restore();
    },
    fig(s, value, cx, cy, w, h, t) {
      const {c, u} = s, L = s.L(value, {size: h * 1.5, maxW: w, maxH: h * 1.6}), now = CB.counter(value)(E.out(seg(s.t, t, t + .9))), e = E.back(seg(s.t, t, t + .28), 1.4), y = L.words[0].y, step = L.h * 1.12; s.cue(t, 'rise'); s.cue(t + .9, 'thump'); if (s.t < t) return;
      c.save(); c.translate(cx, cy); c.lineWidth = 4 * u; c.strokeStyle = s.ink; for (const j of [-2, -1, 1, 2]) { const k = E.out5(seg(s.t, t + .12 * abs(j), t + .12 * abs(j) + .3)); if (k <= 0) continue; c.save(); c.globalAlpha = (.5 - abs(j) * .16) * k; c.translate(0, j * step * k); c.font = CB.font(s.font, L.size); c.textAlign = 'center'; c.direction = 'ltr'; c.strokeText(now, 0, y); c.restore(); }
      const z = e * (1 + .03 * kick(s)); c.scale(z, z); CB.label(c, now, 0, y, {font: s.font, size: L.size, color: s.acc}); c.restore();
    },
    link() {},
    scenes: {
      number(s) { const {d, box} = s; s.fig(d.value, box.cx, box.y + box.h * .4, box.w, box.h * .3, .08); if (d.text) { const {c} = s, t = .5, h = box.h * .15, y = box.y + box.h * .86, k = E.swift(seg(s.t, t, t + .3)); block(c, s.dir > 0 ? 0 : s.W * (1 - k), y - h * .62, s.W * k, h * 1.24, s.ink); if (k > .5) s.say(d.text, box.cx, y, box.w, h * .8, {t: t + .15, role: 'item', k: 1.6, ink: s.bg, acc: s.acc}); } if (d.sub) s.say(d.sub, box.cx, box.y + box.h * 1.0, box.w, box.h * .06, {t: 1, role: 'sub'}); },
      words(s) {
        const {d, c, W, H, u, p, box} = s, L = CB.beats(d.text), step = (s.dur + .1) / L.length, i = clamp(floor(max(0, s.t) / step), 0, L.length - 1), t = max(0, s.t) - i * step, q = t / step, col = pal(p), move = (i + s.i * 3) % 8; L.forEach((_, j) => s.cue(j * step, ['thump', 'whoosh', 'click'][j % 3], .9));
        suit(s, col[(i * 3 + s.i) % 4]); block(c, 0, 0, W, H, s.bg); const P = poster(s, L[i], box.w, box.h * .62), all = (ink = s.ink, acc = s.acc) => { for (const r of P.rows) { c.save(); c.translate(0, r.y); drawRow(s, r, P.z, ink, acc); c.restore(); } }, last = P.rows[P.rows.length - 1]; void last;
        c.save(); c.translate(W / 2, H * .46); const in1 = seg(t, 0, .24), hold = 1 + .05 * q;
        if (move === 0) { const e = E.back(in1, 1.4), z = mix(3.4, 1, e) * hold, sh = (1 - seg(t, .1, .4)) * 16 * u; c.translate(sin(t * 90) * sh, sin(t * 70 + 2) * sh); c.scale(z, z); all(); }
        else if (move === 1) { const e = E.swift(seg(t, 0, .3)); block(c, -W / 2, 0, W, H, s.acc); for (const side of [-1, 1]) { c.save(); c.beginPath(); c.rect(-W / 2, side < 0 ? -H : 0, W, H); c.clip(); c.translate(side * W * (1 - e), 0); c.scale(hold, hold); all(side < 0 ? s.ink : CB.on(s.acc, p.one, p.three), side < 0 ? s.acc : CB.on(s.acc, p.one, p.three)); c.restore(); } }
        else if (move === 2) { const word = CB.plain(L[i]), z = min(230 * u, 1.05 * W / CB.width(word, s.font, 1)), w = CB.width(word, s.font, z) + z * .4; c.rotate(-.12); c.lineWidth = 4 * u; for (let r = -6; r <= 6; r++) { const x = ((t * 420 * u * (r % 2 ? 1 : -1)) % w); for (let k = -3; k <= 3; k++) { c.font = CB.font(s.font, z); c.textAlign = 'center'; c.direction = CB.isAr(word) ? 'rtl' : 'ltr'; if (r === 0) { c.fillStyle = s.acc; c.fillText(word, x + k * w, z * .34); } else { c.globalAlpha = .75; c.strokeStyle = s.ink; c.strokeText(word, x + k * w, z * .34 + r * z * 1.08); c.globalAlpha = 1; } } } }
        else if (move === 3) { const e = E.out5(in1); c.translate((1 - e) * W * s.dir, 0); c.scale(mix(3, 1, e) * hold, mix(.5, 1, e) * hold); all(); }
        else if (move === 4) { const e = E.back(seg(t, 0, .3), 1.2), r = W * .6 * e; c.fillStyle = s.acc; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = s.ink; for (let k = 0; k < 3; k++) { const f = clamp(t * 1.5 - k * .16); c.globalAlpha = 1 - f; c.lineWidth = 16 * u; c.beginPath(); c.arc(0, 0, W * (.6 + f * .6), 0, TAU); c.stroke(); } c.globalAlpha = 1; const on = CB.on(s.acc, p.one, p.three); c.scale(e * .86 * hold, e * .86 * hold); all(on, on); }
        else if (move === 5) { const e = E.swift(seg(t, 0, .26)), h = P.H * 1.34; c.rotate(-.13); block(c, -W + (1 - e) * -W * 2 * s.dir, -h / 2, W * 2, h, s.acc); const on = CB.on(s.acc, p.one, p.three); c.translate(s.dir * (1 - e) * W, 0); c.scale(hold * .96, hold * .96); all(on, on); }
        else if (move === 6) { const n = 5; for (let k = n; k >= 0; k--) { const e = E.out5(seg(t, k * .045, k * .045 + .2)); if (e <= 0) continue; c.save(); c.translate(0, (k - n * .2) * P.H * .3 * e * (k % 2 ? 1 : -1)); if (k) { c.globalAlpha = .55 - k * .08; c.lineWidth = 4 * u; for (const r of P.rows) { c.save(); c.translate(0, r.y); c.scale(P.z, P.z); c.strokeStyle = s.ink; for (const w of r.L.words) CB.word(c, r.L, w, 'stroke'); c.restore(); } } else all(); c.restore(); } }
        else { const e = E.out5(in1), out = E.in(seg(q, .7, 1)), z = mix(.4, 1, e) * hold * (1 + out * 6); c.globalAlpha = 1 - seg(q, .92, 1); c.rotate((1 - e) * .5); c.scale(z, z); all(); }
        c.restore();
      },
      list(s) {
        const {d, c, W, H, u, box, p} = s, it = CB.items(d.items), b = beat(s), top = d.text ? box.y + box.h * .2 : 0, area = (s.port ? H * .86 : H) - top, h = area / it.length, col = pal(p).filter(x => x !== s.bg), gap = clamp((s.dur - 1.2) / it.length, .25, b * 2); if (d.text) s.say(d.text, box.cx, box.y + box.h * .085, box.w, box.h * .15, {t: 0});
        it.forEach((o, i) => { const t = .3 + i * gap, k = E.swift(seg(s.t, t, t + .3)); s.cue(t, 'whoosh', .8); if (k <= 0) return; const bg = col[i % col.length], was = [s.bg, s.ink, s.acc], y = top + i * h; suit(s, bg); c.save(); c.translate((i % 2 ? 1 : -1) * W * (1 - k), 0); block(c, 0, y, W, i === it.length - 1 ? H - y : h + 1, bg); const m = o.img || o.icon, ks = min(h * .62, W * .2), side = -s.dir, px = box.cx + side * (box.w / 2 - ks / 2), tw = box.w - (m ? ks + 40 * u : 0); if (m) s.pic(m, px, y + h / 2, ks, t + .12, {small: true}); s.say(o.text, m ? px - side * (ks / 2 + 40 * u + tw / 2) : box.cx, y + h / 2, tw, h * .74, {t: t + .12, role: 'item', k: 1.7, align: m ? 'start' : 'center'}); c.restore(); [s.bg, s.ink, s.acc] = was; });
      },
      compare(s) {
        const {d, c, W, H, u, box, p} = s, t2 = min(1.5, s.dur * .4), k = E.swift(seg(s.t, t2, t2 + .35)), side = s.wide || !s.port; s.cue(t2, 'whoosh'); s.cue(0, 'thump');
        [d.a, d.b].forEach((o, i) => { const f = mix(1, .4, k), bg = i ? p.two : p.one; suit(s, bg); c.save(); let bx; if (side) { const w0 = W * f, x = i ? (s.rtl ? 0 : w0) : (s.rtl ? W - w0 : 0), w = i ? W - w0 : w0; bx = {x, y: 0, w, h: H}; } else { const h0 = H * mix(1, .4, k); bx = i ? {x: 0, y: h0, w: W, h: H - h0} : {x: 0, y: 0, w: W, h: h0}; } if (bx.w < 2 || bx.h < 2) { c.restore(); return; }
          c.beginPath(); c.rect(bx.x, bx.y, bx.w, bx.h); c.clip(); block(c, bx.x, bx.y, bx.w, bx.h, bg); const cx = side ? bx.x + bx.w / 2 : W / 2, cy = side ? H / 2 : i ? bx.y + (box.y + box.h - bx.y) / 2 : bx.y + box.y * .6 + (bx.h - box.y * .6) / 2, room = side ? {w: bx.w * .84, h: box.h * .8} : {w: box.w, h: i ? box.y + box.h - bx.y : bx.h - box.y * .6}, t = i ? t2 + .15 : .05, m = o.img || o.icon;
          if (o.label) s.tag(o.label, cx, cy - room.h * .4, t, {tone: i ? 'good' : 'bad'}); if (m) s.pic(m, cx, cy - room.h * .14, min(room.h * .4, room.w * .5), t, {small: true, tone: i ? '' : 'bad'}); const ty = cy + room.h * (m ? .28 : .05), th = room.h * (m ? .3 : .5), e = s.say(o.text, cx, ty, room.w, th, {t: t + .1}); if (!i) { const q = E.swift(seg(s.t, t2 - .35, t2 - .1)); if (q > 0) block(c, s.dir > 0 ? cx - room.w * .5 : cx + room.w * .5 - room.w * q, ty - 9 * u, room.w * q, 18 * u, p.hot); } void e; c.restore(); });
      },
      steps(s) {
        const {d, c, W, H, box, p, u} = s, it = CB.items(d.items), n = it.length, intro = d.text ? .9 : 0, step = (s.dur + .1 - intro) / n, i = floor((max(0, s.t) - intro) / step); s.cue(0, 'thump'); it.forEach((_, j) => s.cue(intro + j * step, 'whoosh')); if (i < 0) { s.say(d.text, box.cx, box.cy, box.w, box.h * .5, {t: 0}); return; } const j = min(i, n - 1), o = it[j], t0 = intro + j * step, k = E.swift(seg(s.t, t0, t0 + .28)), col = pal(p);
        suit(s, col[(j + s.i + 1) % 4]); if (k < 1) block(c, 0, 0, W, H, col[(j + s.i) % 4]); c.save(); c.translate(0, H * (1 - k)); block(c, 0, 0, W, H, s.bg); c.save(); c.globalAlpha = .16; CB.label(c, String(j + 1), W / 2, H * .46 + H * .2, {font: s.font, size: H * .55, color: s.ink}); c.restore(); const m = o.img || o.icon; if (m) s.pic(m, box.cx, box.y + box.h * .3, min(box.w, box.h) * .5, t0 + .08); s.say(o.text, box.cx, m ? box.y + box.h * .76 : box.cy, box.w, box.h * .34, {t: t0 + .12}); c.restore();
        for (let k2 = 0; k2 < n; k2++) { const w = box.w / n - 14 * u, x = s.rtl ? box.x + box.w - (k2 + 1) * (w + 14 * u) + 14 * u : box.x + k2 * (w + 14 * u); c.globalAlpha = .28; block(c, x, box.y - 44 * u, w, 12 * u, s.ink); c.globalAlpha = 1; const f = clamp((s.t - intro - k2 * step) / step); if (f > 0) block(c, s.rtl ? x + w * (1 - f) : x, box.y - 44 * u, w * f, 12 * u, s.ink); }
      },
      end(s) { CB.base.end(s); const {d, c, W, H, u} = s, str = CB.plain(d.text) + ' ✦ ', z = 64 * u, w = CB.width(str, s.font, z), h = z * 1.7; for (const [y, dir] of s.port ? [[H * .035, 1], [H * .885, -1]] : [[0, 1], [H - h, -1]]) { const k = E.swift(seg(s.t, .2, .55)); c.save(); c.translate(0, y); block(c, 0, h * (1 - k) / 2, W, h * k, s.ink); if (k > .6) { const x = (s.T * 150 * u * dir) % w; for (let i = -2; i * w < W + w * 2; i++) CB.label(c, str, x + i * w, z * 1.2, {font: s.font, size: z, color: s.bg}); } c.restore(); } void round; },
    },
  });
})();
