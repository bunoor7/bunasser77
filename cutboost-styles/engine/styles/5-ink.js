// 5 · Living Ink: brush, water and one sheet of cotton paper. The lines are redrawn eight times a second, so even a still
// drawing breathes, and the colour runs out from under the ink.
(() => {
  'use strict';
  const CB = globalThis.CB, {clamp, mix, seg, E, TAU, jit, rnd} = CB, {sin, cos, max, min, floor, round, PI, hypot} = Math;
  /** a pool of watercolour: many thin washes, each with its own edge, darker where the water stopped */
  function wash(s, cx, cy, rx, ry, col, k, seed = 1) {
    if (k <= 0) return; const {c, u} = s, W = 520, im = CB.keep(['wash', col, seed % 6].join(), W, W, (d) => {
      d.translate(W / 2, W / 2); for (let l = 0; l < 13; l++) { d.beginPath(); for (let i = 0; i <= 56; i++) { const a = i / 56 * TAU, r = W * (.36 + .012 * l * jit(l, seed)) * (1 + .1 * sin(a * 3 + seed) + .07 * sin(a * 5 + seed * 2 + l * .3) + .05 * jit(i % 56 + l * 60, seed)); i ? d.lineTo(cos(a) * r, sin(a) * r) : d.moveTo(cos(a) * r, sin(a) * r); } d.closePath(); d.fillStyle = CB.rgba(col, .072); d.fill(); if (l % 4 === 0) { d.strokeStyle = CB.rgba(CB.blend(col, '#000000', .18), .16); d.lineWidth = 3; d.stroke(); } }
      d.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const x = jit(i, seed) * W * .3, y = jit(i, seed + 2) * W * .3, r = W * (.05 + .1 * rnd(i, seed + 3)), g = d.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(x - r, y - r, 2 * r, 2 * r); }
      d.globalCompositeOperation = 'source-over'; for (let i = 0; i < 14; i++) { const a = rnd(i, seed + 5) * TAU, r = W * (.38 + .1 * rnd(i, seed + 6)); d.fillStyle = CB.rgba(col, .5); d.beginPath(); d.arc(cos(a) * r, sin(a) * r, 2 + 7 * rnd(i, seed + 7) ** 2, 0, TAU); d.fill(); }
    }), e = .35 + .65 * E.out(k), a = min(1, k * 1.6); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.translate(cx, cy); c.scale(rx * e / .72, ry * e / .72); c.rotate(seed); c.drawImage(im, -1, -1, 2, 2); c.restore(); void u;
  }
  /** the font carries its own red ink; it is dyed with the ink of the look and keeps the light and dark of the pen */
  const dyed = (s, str, size, col) => { const w = CB.width(str, s.font, size), m = size * .6, q = CB.keep(['dye', str, s.font, round(size), col].join(), w + m * 2, size * 2.6, (d, W, H) => { CB.label(d, str, W / 2, size * 1.6, {font: s.font, size, color: col}); d.globalCompositeOperation = 'source-atop'; d.fillStyle = CB.rgba(col, .93); d.fillRect(0, 0, W, H); }); return (x, y) => s.c.drawImage(q, x - q.width / 2, y - size * 1.6); };
  const stroke = (s, pts, w, seed, closed) => { CB.brush(s.c, closed ? [...pts, pts[1]] : pts, w, {seed: seed + s.boil * 1.7, rough: .9, taper: closed ? .1 : .6}); };
  const wobble = (pts, s, seed, a) => pts.map(([x, y], i) => [x + CB.wob(i * .12 + s.boil * 3.1, seed) * a, y + CB.wob(i * .12 + s.boil * 2.3, seed + 9) * a]);

  CB.style('ink', {
    ar: 'حبر حي', en: 'Living Ink', fonts: ['ruqaa'], step: 12, boil: 8, pace: 1.6, cut: .7, lead: .4, cutCue: 'brush',
    looks: {
      cotton: {ar: 'قطني', en: 'Cotton', p: {ground: '#F6F0E3', ink: '#1E2A38', wash: '#F0A04B', wash2: '#6FB3B8', mark: '#E4572E'}},
      sea: {ar: 'بحري', en: 'Sea', p: {ground: '#EEF3F1', ink: '#12324A', wash: '#4FA3C7', wash2: '#F2C14E', mark: '#E76F51'}},
      rose: {ar: 'وردي', en: 'Rose', p: {ground: '#FBF1EE', ink: '#3A1F33', wash: '#E58FA8', wash2: '#9BB57A', mark: '#C73E5B'}},
    },
    ground(s) {
      const {c, W, H, p, u} = s; c.drawImage(CB.keep(['cotton', W, H, p.ground].join(), W, H, (k, w, h) => { k.fillStyle = p.ground; k.fillRect(0, 0, w, h); CB.grain(k, w, h, {seed: 13, scale: 3, amount: .07, zoom: 2 * u}); CB.grain(k, w, h, {seed: 14, scale: 1, amount: .06, zoom: 1.2 * u}); CB.vignette(k, w, h, '#8A7450', .14); }), 0, 0);
      const k = seg(s.t, -.1, 1.3), v = s.i % 4; wash(s, W * [.82, .2, .5, .16][v], H * [.2, .3, .16, .62][v], W * .42, W * .36, v % 2 ? p.wash2 : p.wash, k, 1 + v); wash(s, W * [.14, .86, .84, .8][v], H * [.72, .7, .66, .2][v], W * .3, W * .3, v % 2 ? p.wash : p.wash2, seg(s.t, .1, 1.6), 3 + v);
    },
    /** a wide brush floods the page with ink, and dries into the next one */
    join(s, q, A, B) {
      const {c, W, H, p, u} = s, n = s.port ? 6 : 4, h = H / n; (q < .5 ? A : B)(); c.fillStyle = p.ink; for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1, a = E.io(seg(q, i * .05, .32 + i * .05)), b = E.io(seg(q, .55 + i * .04, .82 + i * .04)), x0 = d > 0 ? mix(-.1, 1.1, b) : mix(1.1, -.1, b), x1 = d > 0 ? mix(-.1, 1.1, a) : mix(1.1, -.1, a); if (Math.abs(x1 - x0) < .01) continue; const P = Array.from({length: 22}, (_, j) => [mix(x0, x1, j / 21) * W, (i + .5) * h + sin(j * .5 + i) * 10 * u]); CB.brush(c, P, h * 1.34, {seed: 5 + i + floor(q * 6), rough: .34, taper: 0}); }
    },
    /** written from the reading side, and the marked word sits in its own pool of colour */
    say(s, text, cx, cy, w, h, o) {
      const {c, p} = s, role = o.role || 'title'; return CB.speak(s, text, cx, cy, w, h, o, {gap: .2, d: o.quick ? .26 : .42, lead: 1.5, scale: role === 'item' || role === 'sub' ? 1.32 : 1.28}, (wd, k, L, t0) => {
        s.cue(t0, 'pencil', role === 'item' ? .45 : .8); if (k <= 0) return; if (wd.mark) wash(s, wd.x + wd.w / 2, wd.y - L.size * .12, wd.w * .66, L.size * .62, p.mark, seg(s.t, t0 + .1, t0 + .7), 2 + wd.i); const e = E.io(k), x = L.size * .5, b = s.boil + wd.i; c.save(); c.beginPath(); if (k < 1) { const ww = (wd.w + x * 2) * e; c.rect(wd.rtl ? wd.x + wd.w + x - ww : wd.x - x, wd.y - L.size * 1.7, ww, L.size * 3); c.clip(); } c.translate(wd.x + wd.w / 2 + jit(b, 1) * L.size * .006, wd.y + jit(b, 2) * L.size * .006); c.rotate(jit(b, 3) * .005); dyed(s, wd.str, L.size, p.ink)(0, 0); c.restore();
      });
    },
    pic(s, m, cx, cy, size, t, o = {}) {
      const {c, p, u} = s, k = seg(s.t, t, t + .9), n = (o.i || 0) + s.i; s.cue(t, 'pencil'); s.cue(t + .4, 'water', .7); if (k <= 0) return; c.save();
      if (typeof m !== 'string') { const r = m.width / m.height, w = min(o.w || size, (o.h || size) * r) * .94, h = w / r, f = E.io(seg(k, .2, 1)), im = CB.keep(['inkpic', m.src, round(w)].join(), w, h, (d) => { CB.cover(d, m, 0, 0, w, h); d.globalCompositeOperation = 'destination-in'; const M = CB.canvas(w, h), g = M.getContext('2d'); g.fillStyle = '#000'; for (let i = 0; i < 9; i++) CB.brush(g, [[-w * .04, h * (i + .5) / 9], [w * .3, h * (i + .5) / 9 + jit(i, 1) * 8], [w * .7, h * (i + .5) / 9 + jit(i, 2) * 8], [w * 1.0 - rnd(i, 3) * w * .05, h * (i + .5) / 9]].flatMap((a, j, A) => j ? Array.from({length: 8}, (_, q) => [mix(A[j - 1][0], a[0], (q + 1) / 8), mix(A[j - 1][1], a[1], (q + 1) / 8)]) : [a]), h / 9 * 1.3, {seed: i, rough: .5, taper: .1}); d.drawImage(M, 0, 0); }); c.beginPath(); c.rect(cx - w / 2, cy - h / 2, w, h * f); c.clip(); c.drawImage(im, cx - w / 2, cy - h / 2); c.restore(); return; }
      const q = size / 100, parts = CB.iconParts(m), N = parts.length, wd = max(3.2 * q, (o.small ? 7 : 11) * u), tr = (pts, sd) => wobble(pts, s, sd, 1.1).map(([x, y]) => [cx + (x - 50) * q, cy + (y - 50) * q]), col = {m: n % 2 ? p.wash2 : p.wash, a: o.tone === 'bad' ? p.wash2 : p.mark, k: p.ink, w: null};
      // colour first, a little outside the lines, as a hand would
      parts.forEach((a, i) => { const f = E.out(seg(k, .35 + i / N * .25, .75 + i / N * .25)); if (a.role === 'l' || !col[a.role] || f <= 0) return; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = (a.role === 'k' ? .9 : .62) * f; c.translate(size * .025, size * .02); CB.trace(c, tr(a.pts, i + 40), true); c.fillStyle = col[a.role]; c.fill(); c.globalAlpha *= .3; c.lineWidth = wd * .8; c.strokeStyle = CB.blend(col[a.role], '#000000', .2); c.stroke(); c.restore(); });
      c.fillStyle = p.ink; parts.forEach((a, i) => { const e = E.io(seg(k, i / N * .5, i / N * .5 + .45)); if (e > 0) stroke(s, CB.partial(tr(a.pts, i), e), wd, i * 3 + n, a.closed && e >= 1); }); c.restore();
    },
    plate(s, x, y, w, h, t, o) {
      const {c, p, u} = s, k = seg(s.t, t, t + .55); if (k <= 0) return; if (o.tone) { wash(s, x + w / 2, y + h / 2, w * .52, h * .56, o.tone === 'good' ? p.wash : p.wash2, seg(s.t, t + .1, t + .9), 2 + o.i); const r = 26 * u, P = CB.torn(x, y, w, h, {seed: 5 + o.i, rough: 3 * u, step: 20 * u}); c.fillStyle = p.ink; stroke(s, CB.partial([...P, P[0]], E.io(k)), 7 * u, o.i * 7, false); void r; } else { const y1 = y + h - 4 * u, P = Array.from({length: 30}, (_, i) => { const f = i / 29; return [s.dir > 0 ? x + w * f : x + w * (1 - f), y1 + sin(f * 5 + o.i) * 5 * u]; }); c.fillStyle = CB.rgba(p.ink, .8); stroke(s, CB.partial(P, E.io(k)), 6 * u, o.i * 5, false); }
    },
    badge(s, str, cx, cy, size, t, o = {}) { const {c, p} = s; if (s.t < t) return; wash(s, cx, cy, size * .62, size * .62, (o.i || 0) % 2 ? p.wash2 : p.wash, seg(s.t, t, t + .4), 1 + (o.i || 0)); dyed(s, str, size * .9, p.ink)(cx, cy + size * .24); },
    tag(s, text, cx, cy, t, o = {}) {
      const {c, p, u} = s, z0 = (o.button ? 92 : 68) * u, w0 = CB.width(text, s.font, z0), z = min(z0, z0 * ((o.w || s.box.w) - z0) / w0), w = w0 * z / z0 + z0 * 1.1, k = E.io(seg(s.t, t, t + .4)); s.cue(t, 'brush', .7); if (k <= 0) return; const P = Array.from({length: 26}, (_, i) => { const f = i / 25; return [cx + s.dir * (f - .5) * w, cy + sin(f * 4) * 5 * u]; }), bg = o.button ? p.mark : p.ink; c.fillStyle = bg; CB.brush(c, CB.partial(P, k), z0 * 1.5, {seed: 4 + s.boil * .4, rough: .32, taper: .12}); if (k > .5) { c.save(); c.globalAlpha = seg(k, .5, 1); dyed(s, text, z, p.ground)(cx, cy + z * .26); c.restore(); }
    },
    fig(s, value, cx, cy, w, h, t) { const {c, p} = s, L = s.L(value, {size: h * 1.5, maxW: w * .94, maxH: h * 1.5}), k = seg(s.t, t, t + 1.1); s.cue(t, 'brush'); s.cue(t + 1, 'water', .8); if (k <= 0) return; wash(s, cx, cy, min(w * .56, L.w * .72), h * .66, p.wash, seg(s.t, t, t + .8), 4); wash(s, cx + L.w * .2, cy + h * .12, L.w * .34, h * .4, p.mark, seg(s.t, t + .25, t + 1.1), 2); c.save(); c.translate(cx + jit(s.boil, 5) * 2, cy); dyed(s, CB.counter(value)(E.out(k)), L.size, p.ink)(0, L.words[0].y); c.restore(); },
    link(s, pts, t, d) { const {c, p, u} = s; if (s.t < t) return; c.fillStyle = CB.rgba(p.ink, .55); const P = CB.partial(CB.curve(pts), E.io(seg(s.t, t, t + d))); for (let i = 0; i + 4 < P.length; i += 8) stroke(s, P.slice(i, i + 6), 8 * u, i, false); void hypot; void clamp; void PI; void floor; },
  });
})();
