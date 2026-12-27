// CutBoost Styles: maths, colour, noise, Arabic-aware text layout and hand-made strokes. Classic script, no modules,
// so guide.html also opens with a double click.
(() => {
  'use strict';
  const CB = globalThis.CB = {version: '1.0.0', styles: {}, order: [], icons: {}};
  const {PI, sin, cos, abs, min, max, floor, ceil, round, hypot, exp} = Math, TAU = PI * 2;

  /* ---------- maths ---------- */
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, seg = (t, a, b) => clamp((t - a) / (b - a));
  const bezier = (x1, y1, x2, y2) => x => {
    if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, u = x;
    for (let i = 0; i < 20; i++) { const v = 3 * u * (1 - u) ** 2 * x1 + 3 * u * u * (1 - u) * x2 + u ** 3; if (v < x) lo = u; else hi = u; u = (lo + hi) / 2; }
    return 3 * u * (1 - u) ** 2 * y1 + 3 * u * u * (1 - u) * y2 + u ** 3;
  };
  const E = {
    lin: t => clamp(t), io: t => (t = clamp(t), t * t * (3 - 2 * t)), out: t => 1 - (1 - clamp(t)) ** 3, out5: t => 1 - (1 - clamp(t)) ** 5, in: t => clamp(t) ** 3, in2: t => clamp(t) ** 2,
    glide: bezier(.16, 1, .3, 1), swift: bezier(.76, 0, .18, 1), soft: bezier(.45, 0, .15, 1),
    back: (t, s = 1.9) => (t = clamp(t) - 1, t * t * ((s + 1) * t + s) + 1),
    spring: (t, n = 2.6, k = 6) => t <= 0 ? 0 : t >= 1 ? 1 : 1 - exp(-k * t) * cos(n * PI * t) * (1 - (t > .7 ? E.io((t - .7) / .3) : 0)),
    bounce: t => (t = clamp(t), t < .3636 ? 7.5625 * t * t : t < .7273 ? 7.5625 * (t -= .5455) * t + .75 : t < .9091 ? 7.5625 * (t -= .8182) * t + .9375 : 7.5625 * (t -= .9545) * t + .984375),
    bell: t => sin(PI * clamp(t)),
  };
  /** the same number for the same inputs, always: a film renders identically twice */
  const rnd = (i, s = 0) => { const v = sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return v - floor(v); }, jit = (i, s = 0) => rnd(i, s) * 2 - 1;
  const wob = (x, s = 0) => { const i = floor(x), f = E.io(x - i); return mix(jit(i, s), jit(i + 1, s), f); };
  Object.assign(CB, {clamp, mix, seg, E, rnd, jit, wob, TAU, bezier});

  /* ---------- colour and canvas ---------- */
  const canvas = CB.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, ceil(w)); c.height = max(1, ceil(h)); return c; };
  const hex = CB.hex = s => { s = s.replace('#', ''); if (s.length === 3) s = [...s].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); };
  CB.blend = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => round(mix(v, y[i], clamp(t))).toString(16).padStart(2, '0')).join(''); };
  CB.rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
  const luma = CB.luma = h => { const [r, g, b] = hex(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  /** WCAG contrast, and the more readable of the offered inks on a ground */
  const contrast = CB.contrast = (a, b) => { const x = luma(a), y = luma(b); return (max(x, y) + .05) / (min(x, y) + .05); };
  CB.on = (bg, ...inks) => (inks.length ? inks : ['#111111', '#ffffff']).reduce((a, b) => contrast(b, bg) > contrast(a, bg) ? b : a);
  const memo = new Map();
  /** a drawing kept between frames; the oldest is handed back when there are many (canvases are slow to be collected) */
  CB.keep = (key, w, h, draw) => {
    let cv = memo.get(key); if (cv) return cv;
    cv = canvas(w, h); draw(cv.getContext('2d'), cv.width, cv.height); memo.set(key, cv);
    if (memo.size > 240) { const k = memo.keys().next().value, old = memo.get(k); memo.delete(k); old.width = old.height = 0; }
    return cv;
  };
  CB.forget = () => { for (const c of memo.values()) c.width = c.height = 0; memo.clear(); };
  /** a tile of grey noise around mid grey; scale > 1 gives blotches instead of dust */
  const grainTile = (seed, scale, amount, size = 256) => CB.keep(['grain', seed, scale, amount, size].join(), size, size, (c, w, h) => {
    const n = max(1, floor(size / scale)), im = c.createImageData(w, h), d = im.data; let r = seed * 7919 + 17; const next = () => (r = r * 16807 % 2147483647) / 2147483647;
    const g = Float32Array.from({length: n * n}, () => next() + next() - 1);
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) {
      const u = x / scale, v = y / scale, i = floor(u), j = floor(v), a = E.io(u - i), b = E.io(v - j), at = (p, q) => g[(q % n) * n + p % n];
      const s = scale <= 1 ? g[j % n * n + i % n] : mix(mix(at(i, j), at(i + 1, j), a), mix(at(i, j + 1), at(i + 1, j + 1), a), b);
      const m = s * amount * 255; d[k] = d[k + 1] = d[k + 2] = m > 0 ? 255 : 0; d[k + 3] = min(255, abs(m));
    }
    c.putImageData(im, 0, 0);
  });
  CB.grain = (c, W, H, {seed = 1, scale = 1, amount = .12, zoom = 1, dx = 0, dy = 0} = {}) => {
    const p = c.createPattern(grainTile(seed, scale, amount), 'repeat'); c.save(); c.translate(dx, dy); c.scale(zoom, zoom); c.fillStyle = p; c.fillRect(-dx / zoom - 1, -dy / zoom - 1, W / zoom + 2, H / zoom + 2); c.restore();
  };
  CB.vignette = (c, W, H, color, a) => { const g = c.createRadialGradient(W / 2, H * .46, min(W, H) * .32, W / 2, H / 2, hypot(W, H) * .56); g.addColorStop(0, CB.rgba(color, 0)); g.addColorStop(1, CB.rgba(color, a)); c.fillStyle = g; c.fillRect(0, 0, W, H); };

  /* ---------- fonts ---------- */
  CB.fonts = {plex: ['CBS Plex', 700], cairo: ['CBS Cairo', 900], lalezar: ['CBS Lalezar', 400], marhey: ['CBS Marhey', 700], naskh: ['CBS Naskh', 700], kufam: ['CBS Kufam', 900], ruqaa: ['CBS Ruqaa', 700], medium: ['CBS Plex Medium', 500]};
  const family = f => CB.fonts[f] ? `"${CB.fonts[f][0]}"` : `"${String(f).replace(/["\\;]/g, '')}"`;
  CB.font = (f, px) => `${CB.fonts[f] ? CB.fonts[f][1] : 700} ${px}px ${family(f)}, "CBS Plex", "Segoe UI", sans-serif`;
  CB.loadFonts = async list => { for (const f of new Set([...list, 'plex'])) await document.fonts.load(CB.font(f, 80), 'عربي Abc 123'); await document.fonts.ready; };

  /* ---------- text layout ---------- */
  const ARL = /[\u0621-\u064a\u066e-\u06d3\u0750-\u077f]/, LAT = /[A-Za-z\u00c0-\u024f]/;
  CB.isAr = s => ARL.test(s);
  let pen; const measure = (f, s, rtl, px = 100) => { pen ??= canvas(4, 4).getContext('2d'); pen.font = CB.font(f, px); pen.direction = rtl ? 'rtl' : 'ltr'; pen.textAlign = 'left'; return pen.measureText(s); };
  const parse = text => { let on = false; return String(text ?? '').replace(/\\n/g, '\n').split(/\r?\n/).map(line => { const ws = []; let w = null; for (const ch of line) { if (ch === '*') { on = !on; continue; } if (/\s/.test(ch)) { w = null; continue; } if (!w) ws.push(w = {str: '', mark: false}); w.str += ch; if (on) w.mark = true; } return ws; }).filter(l => l.length); };
  CB.plain = text => parse(text).map(l => l.map(w => w.str).join(' ')).join(' ');
  CB.count = text => parse(text).flat().length;
  const layouts = new Map();
  /**
   * o: font, size (largest allowed), maxW, maxH, leading, align (center · start · end), lines (most lines), space (word gap, 1 = the font's).
   * Returns {size, w, h, lines:[{words, w, y, top, h}], words:[{str, mark, x, y, w, i, line}]}. (0,0) is the middle of the block
   * (its start or end edge with align). y is the baseline. The words are in reading order.
   */
  CB.layout = (text, o) => {
    const key = text + '|' + [o.font, o.size, o.maxW, o.maxH, o.leading, o.align, o.lines, o.space].join(); if (layouts.has(key)) return layouts.get(key);
    const REF = 100, f = o.font || 'plex', rtl = ARL.test(text), lead = (o.leading || (rtl ? 1.32 : 1.06)) * REF; let lines = parse(text); if (!lines.length) lines = [[{str: ' ', mark: false}]];
    const all = lines.flat(), space = measure(f, ' ', rtl).width * 1.04 * (o.space || 1);
    for (const w of all) { w.rtl = ARL.test(w.str); const m = measure(f, w.str, w.rtl); w.rw = m.width; w.a = m.actualBoundingBoxAscent; w.d = m.actualBoundingBoxDescent; }
    const lw = l => l.reduce((n, w) => n + w.rw, 0) + space * (l.length - 1), fit = ls => min(o.size, o.maxW / max(...ls.map(lw)) * REF, (o.maxH || 1e9) / (lead * (ls.length - .25)) * REF);
    if (lines.length === 1 && all.length > 1) {
      let best = lines, size = fit(lines);
      for (let k = 2; k <= min(o.lines || 5, all.length); k++) {
        const m = {}, cut = (i, k) => m[i + '_' + k] ??= (() => { if (k === 1) return [lw(all.slice(i)), [all.slice(i)]]; let b = [1e9, null]; for (let j = i + 1; j <= all.length - k + 1; j++) { const r = cut(j, k - 1), v = max(lw(all.slice(i, j)), r[0]); if (v < b[0]) b = [v, [all.slice(i, j), ...r[1]]]; } return b; })();
        const ls = cut(0, k)[1], z = fit(ls); if (z > size * 1.06) { best = ls; size = z; }
      }
      lines = best;
    }
    const s = fit(lines), q = s / REF; let y = 0, i = 0; const L = {size: s, rtl, font: f, lines: [], words: []};
    lines.forEach((ws, li) => {
      // a run in the other direction keeps its own order: "Claude Code" inside an Arabic line
      const runs = []; for (const w of ws) { const last = runs[runs.length - 1], d = !ARL.test(w.str) && !LAT.test(w.str) ? (last ? last.d : rtl) : w.rtl; if (last && last.d === d) last.ws.push(w); else runs.push({d, ws: [w]}); }
      const vis = runs.flatMap(r => r.d === rtl ? r.ws : [...r.ws].reverse()), W = lw(ws) * q, x0 = o.align === 'start' ? (rtl ? -W : 0) : o.align === 'end' ? (rtl ? 0 : -W) : -W / 2; let x = rtl ? x0 + W : x0;
      for (const w of vis) { w.w = w.rw * q; w.x = rtl ? x - w.w : x; x += (rtl ? -1 : 1) * (w.w + space * q); }
      const asc = max(...ws.map(w => w.a), 52) * q, desc = max(...ws.map(w => w.d), 4) * q, l = {words: ws, w: W, x: x0, y, asc, desc}; L.lines.push(l); y += lead * q;
      for (const w of ws) { w.i = i++; w.line = li; w.y = l.y; L.words.push(w); }
    });
    const A = L.lines[0], B = L.lines[L.lines.length - 1], mid = (A.y - A.asc + B.y + B.desc) / 2; L.h = B.y + B.desc - A.y + A.asc; L.w = max(...L.lines.map(l => l.w));
    for (const l of L.lines) { l.y -= mid; l.top = l.y - l.asc; l.h = l.asc + l.desc; } for (const w of L.words) w.y -= mid;
    layouts.set(key, L); if (layouts.size > 600) layouts.delete(layouts.keys().next().value); return L;
  };
  /** one word at its place in the layout (fill or stroke) */
  CB.word = (c, L, w, mode = 'fill', x = w.x, y = w.y) => { c.font = CB.font(L.font, L.size); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.direction = w.rtl ? 'rtl' : 'ltr'; if (mode === 'stroke') c.strokeText(w.str, x, y); else c.fillText(w.str, x, y); };
  /** a line of plain text in one go, any alignment */
  CB.label = (c, str, x, y, {font = 'plex', size = 40, align = 'center', color} = {}) => { const rtl = ARL.test(str); c.font = CB.font(font, size); c.direction = rtl ? 'rtl' : 'ltr'; c.textBaseline = 'alphabetic'; c.textAlign = align; if (color) c.fillStyle = color; c.fillText(str, x, y); };
  CB.width = (str, font, size) => measure(font, str, ARL.test(str)).width * size / 100;

  /* ---------- paths as points: one drawing feeds ink, paper, pixels, blocks and light alike ---------- */
  let probe; const flat = new Map();
  CB.points = (d, step = 1.5) => {
    const k = d + step; if (flat.has(k)) return flat.get(k);
    probe ??= document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const out = [];
    for (const s of d.match(/M[^M]*/g) || []) {
      probe.setAttribute('d', s); const len = probe.getTotalLength(), n = max(2, ceil(len / step)), pts = Array.from({length: n + 1}, (_, i) => { const p = probe.getPointAtLength(len * i / n); return [p.x, p.y]; }), e = pts[n];
      out.push({pts, len, closed: /[zZ]\s*$/.test(s) || hypot(e[0] - pts[0][0], e[1] - pts[0][1]) < .6});
    }
    flat.set(k, out); return out;
  };
  CB.trace = (c, pts, close) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (close) c.closePath(); };
  /** a smooth line through the given points */
  CB.curve = pts => { const P = [], n = pts.length; for (let i = 0; i < n - 1; i++) { const a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(n - 1, i + 2)]; for (let k = 0; k < 24; k++) { const t = k / 24, t2 = t * t, t3 = t2 * t; P.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } P.push(pts[n - 1]); return P; };
  CB.partial = (pts, p) => { if (p >= 1) return pts; if (p <= 0) return []; const n = (pts.length - 1) * p, k = floor(n), a = pts[k], b = pts[min(k + 1, pts.length - 1)], f = n - k; return [...pts.slice(0, k + 1), [mix(a[0], b[0], f), mix(a[1], b[1], f)]]; };
  /** a brush line: width swells and thins like a real nib. seed picks the hand; change it a few times a second and the line boils */
  CB.brush = (c, pts, w, {seed = 0, rough = 1, taper = .5} = {}) => {
    if (pts.length < 2) return; const L = [], R = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], p = pts[i], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = i / (n - 1);
      const end = mix(1, min(1, u * 7 + .35, (1 - u) * 7 + .3), taper), h = w / 2 * end * (1 + .26 * rough * wob(i * .23 + seed * 9.7, 3)), o = rough * w * .13 * wob(i * .16 + seed * 5.3, 7);
      L.push([p[0] + nx * (h + o), p[1] + ny * (h + o)]); R.push([p[0] - nx * (h - o), p[1] - ny * (h - o)]);
    }
    CB.trace(c, [...L, ...R.reverse()], true); c.fill(); for (const e of [pts[0], pts[n - 1]]) { c.beginPath(); c.arc(e[0], e[1], w * .36 * (1 - taper * .45), 0, TAU); c.fill(); }
  };
  /** the edge of a torn or cut shape around a box: points clockwise from the top left */
  CB.torn = (x, y, w, h, {seed = 1, rough = 6, step = 14} = {}) => {
    const p = [], go = (x0, y0, x1, y1, k) => { const l = hypot(x1 - x0, y1 - y0), n = max(2, round(l / step)), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let i = 0; i < n; i++) { const u = i / n, o = (jit(i + k * 97, seed) * .55 + wob(i * .35 + k * 31, seed + 5)) * rough; p.push([mix(x0, x1, u) + nx * o, mix(y0, y1, u) + ny * o]); } };
    go(x, y, x + w, y, 1); go(x + w, y, x + w, y + h, 2); go(x + w, y + h, x, y + h, 3); go(x, y + h, x, y, 4); return p;
  };
  CB.rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, max(0, min(r, w / 2, h / 2))); };
  /** a picture cut to fill a box */
  CB.cover = (c, im, x, y, w, h, zoom = 1, fx = .5, fy = .4) => { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = max(w / iw, h / ih) * zoom, sw = w / k, sh = h / k; c.drawImage(im, (iw - sw) * fx, (ih - sh) * fy, sw, sh, x, y, w, h); };
  /** a flat picture turned around its upright axis, in thin slices with true perspective. a: angle, d: distance in widths */
  CB.turn = (c, im, x, y, w, h, a, d = 3.2, n = 72) => {
    const P = u => { const X = (u - .5) * cos(a), Z = (u - .5) * sin(a), k = d / (d + Z); return [x + X * k * w, k]; };
    for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, [x0, k0] = P(u0), [x1, k1] = P(u1), k = (k0 + k1) / 2, l = min(x0, x1), ww = abs(x1 - x0) + .7; if (ww < .02) continue; c.drawImage(im, im.width * u0, 0, im.width / n, im.height, l, y - h * k / 2, ww, h * k); }
  };
})();
