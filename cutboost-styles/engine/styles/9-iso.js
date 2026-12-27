// 9 · Solid: a toy world seen from above the corner. Every picture is cut from a thick block, standing on tiles that rise to
// meet it, and nothing arrives without weight.
(() => {
  'use strict';
  const CB = globalThis.CB, {clamp, mix, seg, E, rnd, TAU} = CB, {sin, cos, max, min, floor, ceil, round, PI, abs} = Math, CX = cos(PI / 6), SX = sin(PI / 6);
  const tones = (p, col) => ({top: CB.blend(col, '#FFFFFF', .26), face: col, side: CB.blend(col, p.deep, .42), low: CB.blend(col, p.deep, .66)});
  /** a box on the ground plane: (x, y) is its near corner on screen, a and b the two edges along the ground, h the height */
  function box3(c, x, y, a, b, h, t) { const poly = (col, ...q) => { c.fillStyle = col; c.beginPath(); q.forEach(([i, j], n) => n ? c.lineTo(i, j) : c.moveTo(i, j)); c.closePath(); c.fill(); }, L = [x - b * CX, y - b * SX], R = [x + a * CX, y - a * SX], B = [x + (a - b) * CX, y - (a + b) * SX], up = q => [q[0], q[1] - h], N = [x, y]; if (h > 0) { poly(t.face, N, up(N), up(L), L); poly(t.side, N, up(N), up(R), R); } poly(t.top, up(N), up(R), up(B), up(L)); }
  /** a flat shape given thickness: drawn back to front along the depth direction */
  function extrude(c, draw, depth, side, u) { const n = max(1, ceil(depth / (1.6 * u))), dx = -.62, dy = .5; for (let i = n; i > 0; i--) { const f = i / n; c.save(); c.translate(dx * depth * f, dy * depth * f); draw(side); c.restore(); } }
  const drop = (s, t, d = .55) => { const k = seg(s.t, t, t + d); return {k, y: -(1 - E.bounce(k)), e: E.out(k)}; };
  const tile = 250;

  CB.style('iso', {
    ar: 'مجسّم', en: 'Solid', fonts: ['cairo'], cut: .7, lead: .35, blur: 3, cutCue: 'blocks',
    looks: {
      candy: {ar: 'حلوى', en: 'Candy', p: {ground: '#7C5CFF', deep: '#2A1470', ink: '#FFFFFF', a: '#FFB319', m: '#FF5D8F', b: '#35D6C0', plate: '#FFFFFF', on: '#2A1470'}},
      mint: {ar: 'نعناع', en: 'Mint', p: {ground: '#BFEBDC', deep: '#0F4C4A', ink: '#0F3D3E', a: '#FF7A45', m: '#12A594', b: '#FFD166', plate: '#FFFFFF', on: '#0F3D3E'}},
      sand: {ar: 'رمال', en: 'Sand', p: {ground: '#F4D9A8', deep: '#6B3A1E', ink: '#4A2512', a: '#E4572E', m: '#1D7874', b: '#F2A541', plate: '#FFF8EA', on: '#4A2512'}},
    },
    ground(s) {
      const {c, W, H, p, u} = s; c.fillStyle = p.ground; c.fillRect(0, 0, W, H); const g = tones(p, p.ground), z = tile * u, dx = z * CX, dy = z * SX, flat = {top: CB.blend(p.ground, '#FFFFFF', .07), face: CB.blend(p.ground, p.deep, .22), side: CB.blend(p.ground, p.deep, .36)}, n = ceil(W / dx) + 2, m = ceil(H / dy) + 3, mid = s.box.cx, my = s.box.cy;
      // the floor breathes; far from the words the tiles stand higher
      const cells = []; for (let j = -1; j < m; j++) for (let i = -1; i < n; i++) if (!((i + j) % 2)) { const x = i * dx, y = j * dy, far = clamp((max(abs(x - mid) / (W * .5), abs(y - my) / (H * .42)) - .86) * 3), r = rnd(i + j * 57, s.i + 3), h = far * (r > .35 ? r : 0) * 190 * u * E.back(seg(s.t, .02 + r * .4, .6 + r * .4), 1.2) * (1 + .1 * sin(s.T * 1.6 + r * 9)), col = r > .86 ? tones(p, p.a) : r > .74 ? tones(p, p.b) : r > .62 ? tones(p, p.m) : tones(p, CB.blend(p.ground, '#FFFFFF', .12)); box3(c, x, y + dy, z * .95, z * .95, 0, flat); if (h > 6 * u) cells.push([x, y + dy, h, col]); }
      const q = c.createRadialGradient(mid, my, 0, mid, my, max(W, H) * .62); q.addColorStop(0, CB.rgba(p.ground, .6)); q.addColorStop(.6, CB.rgba(p.ground, .1)); q.addColorStop(1, CB.rgba(p.deep, .2)); c.fillStyle = q; c.fillRect(0, 0, W, H); for (const [x, y, h, col] of cells) box3(c, x, y, z * .95, z * .95, h, col); void g;
    },
    /** the floor flips over, tile by tile, from one corner to the other */
    join(s, q, A, B) {
      const {c, W, H, p, u} = s, z = 210 * u, dx = z * CX, dy = z * SX, n = ceil(W / dx) + 2, m = ceil(H / dy) + 2, cells = []; for (let j = -1; j <= m; j++) for (let i = -1; i <= n; i++) if (!((i + j) % 2)) { const x = i * dx, y = j * dy, o = clamp(((s.rtl ? W - x : x) / W * .5 + y / H * .5)); cells.push([x, y, o]); } const dia = (x, y, k) => { c.moveTo(x, y - dy * k); c.lineTo(x + dx * k, y); c.lineTo(x, y + dy * k); c.lineTo(x - dx * k, y); c.closePath(); };
      A(); c.beginPath(); for (const [x, y, o] of cells) { const k = E.out(seg(q, o * .5, o * .5 + .28)); if (k > 0) dia(x, y, k * 1.09); } c.fillStyle = p.m; c.fill(); c.save(); c.beginPath(); for (const [x, y, o] of cells) { const k = E.out(seg(q, .2 + o * .5, .5 + o * .5)); if (k > 0) dia(x, y, k * 1.09); } c.clip(); B(); c.restore();
    },
    say(s, text, cx, cy, w, h, o) {
      const {c, p, u} = s, role = o.role || 'title', small = role === 'sub' || role === 'item', onP = small && role === 'item' && (o.on === 'plate' || s.d.type === 'list'), ink = onP ? (o.on === 'plate' && o.i === 1 ? '#FFFFFF' : p.on) : p.ink; return CB.speak(s, text, cx, cy, w, h, o, {gap: small ? .06 : .12, d: .5, lead: small ? 1.24 : 1.26, scale: small ? .96 : 1.04}, (wd, k, L, t0) => {
        s.cue(t0 + (small ? .05 : .18), small ? 'tick' : 'knock', small ? .4 : .7); if (k <= 0) return; const col = wd.mark ? p.a : ink; c.save(); if (small) { const e = E.back(k, 1.7); c.translate(wd.x + wd.w / 2, wd.y - L.size * .3); c.scale(e, e); c.fillStyle = col; CB.word(c, L, wd, 'fill', -wd.w / 2, L.size * .3); c.restore(); return; }
        const b = E.bounce(k), dp = L.size * .13 * E.out(seg(k, .3, 1)); c.translate(0, -(1 - b) * L.size * 1.7); c.globalAlpha = min(1, k * 6); extrude(c, sd => { c.fillStyle = sd; CB.word(c, L, wd); }, dp, wd.mark ? CB.blend(p.a, p.deep, .5) : CB.luma(ink) > .5 ? CB.blend(p.ground, p.deep, .72) : CB.blend(p.ground, '#FFFFFF', .72), u); c.fillStyle = col; CB.word(c, L, wd); c.restore();
      });
    },
    pic(s, m, cx, cy, size, t, o = {}) {
      const {c, p, u} = s, D = drop(s, t), ic = typeof m === 'string'; s.cue(t + (o.small ? .1 : .2), o.small ? 'tick' : 'knock', o.small ? .6 : 1); if (D.k <= 0) return; c.save(); c.translate(cx, cy);
      const r = ic ? 1 : m.width / m.height, w = ic ? size : min(o.w || size, (o.h || size) * r) * .92, h = w / r, sq = 1 + .12 * E.bell(seg(D.k, .34, .6)) - .06 * E.bell(seg(D.k, .7, .86));
      if (!o.small && !o.tone && ic) { const z = w * .5, hh = 46 * u * E.out(seg(s.t, t - .05, t + .3)); box3(c, 0, h * .5 + z * SX * .95, z, z, hh, tones(p, p.b)); c.fillStyle = CB.rgba(p.deep, .3 * D.e); c.beginPath(); c.ellipse(-w * .03, h * .5 - hh + w * .02, w * .36, w * .1, 0, 0, TAU); c.fill(); c.translate(0, -h * .07 - hh * .5); }
      c.translate(0, D.y * size * 1.1 + h / 2); c.scale(sq, 1 / sq); c.translate(0, -h / 2); c.globalAlpha = min(1, D.k * 6);
      if (!ic) { const dp = 60 * u; extrude(c, sd => { c.fillStyle = sd; CB.rr(c, -w / 2, -h / 2, w, h, 34 * u); c.fill(); }, dp, CB.blend(p.m, p.deep, .3), u); c.fillStyle = '#FFFFFF'; CB.rr(c, -w / 2, -h / 2, w, h, 34 * u); c.fill(); CB.rr(c, -w / 2 + 14 * u, -h / 2 + 14 * u, w - 28 * u, h - 28 * u, 24 * u); c.clip(); CB.cover(c, m, -w / 2, -h / 2, w, h, 1.04); c.restore(); return; }
      // turned a little towards the corner, like everything else in this world
      const lean = o.small ? .1 : .2, q = w * .9 / 100; c.transform(.96, lean, 0, 1, 0, 0); c.translate(-50 * q, -50 * q); c.scale(q, q); c.lineCap = c.lineJoin = 'round'; const good = o.tone === 'good', pal = {m: o.tone === 'bad' ? CB.blend(p.plate, p.deep, .45) : p.m, a: o.tone === 'bad' ? CB.blend(p.plate, p.deep, .3) : good ? '#FFFFFF' : p.a, w: '#FFFFFF', k: p.deep}, D0 = (o.small || o.tone ? 9 : 17) * E.out(seg(D.k, .1, .9)); if (good) pal.m = CB.blend(p.a, '#FFFFFF', .72); let z = 0, last = null;
      for (const a of CB.iconParts(m)) { const line = a.role === 'l', col = line ? (last === 'm' || last === 'a' ? '#FFFFFF' : last === 'k' ? '#FFFFFF' : p.m) : pal[a.role], th = line ? 5.6 : 0, d = z === 0 ? D0 : line ? 1.6 : 3.4, sd = CB.blend(col, p.deep, col === '#FFFFFF' ? .3 : .45); CB.trace(c, a.pts, a.closed); const put = f => { if (line) { c.lineWidth = th; c.strokeStyle = f; c.stroke(); } else { c.fillStyle = f; c.fill(); } }, lift = z ? (z > 1 ? 2.6 : 1.8) : 0, n = max(2, ceil(d * q / (1.8 * u))); for (let i = n; i > 0; i--) { c.save(); c.translate(-.62 * d * i / n + lift * .62, .5 * d * i / n - lift * .5); CB.trace(c, a.pts, a.closed); put(sd); c.restore(); } c.save(); c.translate(lift * .62, -lift * .5); CB.trace(c, a.pts, a.closed); put(col); c.restore(); if (!line) last = a.role; z++; } c.restore();
    },
    plate(s, x, y, w, h, t, o) { const {c, p, u} = s, D = drop(s, t, .5); s.cue(t + .16, 'knock', .6); if (D.k <= 0) return; const col = o.tone === 'good' ? p.m : o.tone === 'bad' ? CB.blend(p.plate, p.ground, .3) : p.plate, r = min(40 * u, h * .28); c.save(); c.translate(0, D.y * h * .9); c.globalAlpha = min(1, D.k * 6); extrude(c, sd => { c.fillStyle = sd; CB.rr(c, x, y, w, h, r); c.fill(); }, (o.tone ? 40 : 24) * u * D.e, CB.blend(col, p.deep, .42), u); c.fillStyle = col; CB.rr(c, x, y, w, h, r); c.fill(); c.restore(); },
    badge(s, str, cx, cy, size, t) { const {c, p, u} = s, D = drop(s, t); if (D.k <= 0) return; c.save(); c.translate(cx, cy + D.y * size); extrude(c, sd => { c.fillStyle = sd; c.beginPath(); c.arc(0, 0, size * .48, 0, TAU); c.fill(); }, size * .16, CB.blend(p.a, p.deep, .45), u); c.fillStyle = p.a; c.beginPath(); c.arc(0, 0, size * .48, 0, TAU); c.fill(); CB.label(c, str, 0, size * .22, {font: s.font, size: size * .64, color: CB.on(p.a, '#FFFFFF', p.deep)}); c.restore(); },
    tag(s, text, cx, cy, t, o = {}) {
      const {c, p, u} = s, z0 = (o.button ? 78 : 54) * u, w0 = CB.width(text, s.font, z0), z = min(z0, z0 * ((o.w || s.box.w) - z0 * 1.5) / w0), w = w0 * z / z0 + z0 * 1.3, h = z0 * 1.72, k = seg(s.t, t, t + .4), col = o.button ? p.a : o.tone === 'good' ? p.b : o.tone ? CB.blend(p.plate, p.deep, .3) : p.plate; s.cue(t + .1, 'knock', .7); if (k <= 0) return; const e = E.back(k, 1.6), push = o.button ? max(0, sin((s.t - t) * 4.2)) ** 6 : 0, dp = (o.button ? 26 : 14) * u; c.save(); c.translate(cx, cy); c.scale(e, e); extrude(c, sd => { c.fillStyle = sd; CB.rr(c, -w / 2, -h / 2, w, h, h * .32); c.fill(); }, dp, CB.blend(col, p.deep, .45), u); c.translate(-.62 * dp * .7 * push, .5 * dp * .7 * push); c.fillStyle = col; CB.rr(c, -w / 2, -h / 2, w, h, h * .32); c.fill(); CB.label(c, text, 0, z * .36, {font: s.font, size: z, color: CB.on(col, '#FFFFFF', p.deep)}); c.restore();
    },
    /** the number stands in front of towers that grow with it */
    fig(s, value, cx, cy, w, h, t) {
      const {c, p, u} = s, L = s.L(value, {size: h * 1.6, maxW: w * .94, maxH: h * 1.6}), k = seg(s.t, t, t + 1.1), y = L.words[0].y, N = 6, z = w * .085; s.cue(t, 'blocks', .8); s.cue(t + 1, 'knock'); if (k <= 0) return; for (let i = 0; i < N; i++) { const f = (i + .5) / N, x = cx + (s.rtl ? .5 - f : f - .5) * w * 1.02, hh = h * mix(.35, 1.5, f ** 1.3) * E.back(seg(s.t, t + i * .08, t + .5 + i * .08), 1.3), b = cy + h * .62 - abs(f - .5) * 30 * u; box3(c, x, b, z, z, max(0, hh), tones(p, [p.b, p.m, p.a][i % 3])); }
      const D = drop(s, t + .1, .6), now = CB.counter(value)(E.out(k)), dp = L.size * .15 * D.e; c.save(); c.translate(cx, cy + D.y * h * 1.4); c.globalAlpha = min(1, D.k * 6); const put = col => CB.label(c, now, 0, y, {font: s.font, size: L.size, color: col}); extrude(c, put, dp, CB.blend(p.ground, p.deep, .8), u); put(CB.luma(p.ink) > .5 ? p.ink : '#FFFFFF'); c.restore(); void round; void floor;
    },
    link(s, pts, t, d) { const {c, p, u} = s, q = seg(s.t, t, t + d), P = CB.curve(pts), n = 7 * (pts.length - 1); for (let i = 0; i <= n; i++) { const a = P[round(i / n * (P.length - 1))], k = E.back(seg(q, i / n * .85, i / n * .85 + .15), 1.8); if (k <= 0) continue; box3(c, a[0], a[1] + 16 * u, 30 * u * k, 30 * u * k, 12 * u * k, tones(p, CB.blend(p.plate, p.ground, .15))); } },
  });
})();
