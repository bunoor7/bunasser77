// 7 · Grid: the Swiss poster, moving. Six columns, one colour, enormous type hung from the reading edge, and every move
// starts and stops on the grid.
(() => {
  'use strict';
  const CB = globalThis.CB, {clamp, mix, seg, E, TAU} = CB, {max, min, floor, ceil, PI, abs} = Math;
  const COLS = 6, sw = E.swift, rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const icon = (s, m, size, col) => { const {c} = s, q = size / 100; c.save(); c.translate(-size / 2, -size / 2); c.scale(q, q); c.lineCap = 'butt'; c.lineJoin = 'miter'; let last = null; for (const a of CB.iconParts(m)) { CB.trace(c, a.pts, a.closed); if (a.role === 'l') { c.lineWidth = 6; c.strokeStyle = last && last !== col.w ? col.w : col.m; c.stroke(); } else { c.fillStyle = last = col[a.role]; c.fill(); } } c.restore(); };
  /** the shape that answers the picture: circle, quarter, half or square, always cut to the grid */
  const form = (s, n, size, e) => { const {c, p} = s, r = size / 2 * e; c.fillStyle = p.a; c.beginPath(); if (n % 4 === 0) c.arc(0, 0, r, 0, TAU); else if (n % 4 === 1) { c.moveTo(-size / 2, size / 2); c.arc(-size / 2, size / 2, size * e, -PI / 2, 0); } else if (n % 4 === 2) c.rect(-size / 2, size / 2 - size * e, size, size * e); else c.arc(0, 0, size / 2, PI, PI + PI * e); c.fill(); };

  CB.style('grid', {
    ar: 'شبكة', en: 'Grid', fonts: ['plex'], cut: .62, lead: .3, blur: 5, cutCue: 'slide',
    looks: {
      red: {ar: 'أحمر', en: 'Red', p: {ground: '#F2F0EA', ink: '#121212', a: '#E4231B', b: '#D5D1C6', on: '#FFFFFF'}},
      blue: {ar: 'أزرق', en: 'Blue', p: {ground: '#EEF1F4', ink: '#0B1838', a: '#1D49F5', b: '#CDD4DE', on: '#FFFFFF'}},
      night: {ar: 'ليلي', en: 'Night', p: {ground: '#121212', ink: '#F4F1EA', a: '#FFD21A', b: '#333333', on: '#121212'}},
    },
    ground(s) {
      const {c, W, H, p, u, box} = s; rect(c, 0, 0, W, H, p.ground); const f = s.i ? 1 : sw(seg(s.t, 0, .6)); for (let i = 0; i <= COLS; i++) rect(c, box.x + box.w * i / COLS - u, H * (i % 2 ? 1 - f : 0), 2 * u, H * f, p.b);
      // the running head: scene number, and how much of the film has gone by
      const y = s.port ? H * .066 : H * .035, z = (s.port ? 60 : 40) * u, k = sw(seg(s.t, 0, .4)), x = s.rtl ? box.x + box.w : box.x; c.save(); c.beginPath(); c.rect(0, y, W, z * 1.1); c.clip(); CB.label(c, String(s.i + 1).padStart(2, '0'), x, y + z * .86 + (1 - k) * z * 1.2, {font: s.font, size: z, align: s.rtl ? 'right' : 'left', color: p.a}); c.restore(); const q = clamp(s.T / s.film.dur), w = box.w * .72, h = 10 * u, bx = s.rtl ? box.x : box.x + box.w - w; rect(c, bx, y + z * .5, w, h * .3, p.ink); rect(c, s.rtl ? bx + w * (1 - q) : bx, y + z * .5 - h * .35, w * q, h, p.ink);
    },
    join(s, q, A, B, o) {
      const {c, W, H, p} = s, n = COLS, cw = W / n, col = (s.i % 2 && !o.wrap) ? p.ink : p.a; A(); const at = i => (s.rtl ? n - 1 - i : i) * cw; c.save(); c.beginPath(); for (let i = 0; i < n; i++) { const k2 = sw(seg(q, .42 + i * .045, .76 + i * .045)); if (k2 > 0) c.rect(at(i) - .5, i % 2 ? H * (1 - k2) : 0, cw + 1, H * k2); } c.clip(); B(); c.restore();
      for (let i = 0; i < n; i++) { const k1 = sw(seg(q, i * .045, .36 + i * .045)), k2 = sw(seg(q, .42 + i * .045, .76 + i * .045)); if (k1 <= k2) continue; rect(c, at(i) - .5, i % 2 ? H * (1 - k1) : H * k2, cw + 1, H * (k1 - k2), col); }
    },
    /** each line rises out of its own slot */
    say(s, text, cx, cy, w, h, o) {
      const {c, p, u} = s, role = o.role || 'title', small = role === 'sub' || role === 'item', on = o.on === 'plate' && o.i === 1 ? p.on : o.ink || p.ink, acc = o.on === 'plate' && o.i === 1 ? on : o.acc || p.a; s.cue(o.t, small ? 'click' : 'slide', small ? .5 : .7);
      return CB.speak(s, text, cx, cy, w, h, {...o, align: o.align || 'start'}, {gap: small ? .04 : .07, d: .5, lead: small ? 1.26 : 1.16, scale: small ? 1 : 1.25}, (wd, k, L) => { if (k <= 0) return; const ln = L.lines[wd.line], pad = L.size * .16; c.save(); c.beginPath(); c.rect(wd.x - L.size * .3, ln.top - pad, wd.w + L.size * .6, ln.h + pad * 2); c.clip(); c.fillStyle = wd.mark ? acc : on; CB.word(c, L, wd, 'fill', wd.x, wd.y + (1 - sw(k)) * (ln.h + pad * 2)); c.restore(); void u; });
    },
    pic(s, m, cx, cy, size, t, o = {}) {
      const {c, p, u} = s, k = seg(s.t, t, t + .7), n = (o.i ?? 0) + s.i; s.cue(t, o.small ? 'click' : 'slide', .7); if (k <= 0) return; c.save(); c.translate(cx, cy);
      if (typeof m !== 'string') { const r = m.width / m.height, w = min(o.w || size, (o.h || size) * r), h = w / r, N = o.small ? 1 : COLS; if (!o.small) { const e = sw(seg(k, 0, .6)), d = 46 * u; rect(c, s.dir > 0 ? -w / 2 - d : w / 2 + d - w * .5 * e, h / 2 + d - h * .5, w * .5 * e, h * .5, p.a); } for (let i = 0; i < N; i++) { const j = s.rtl ? N - 1 - i : i, e = sw(seg(k, i * .07, .6 + i * .07)); if (e <= 0) continue; c.save(); c.beginPath(); c.rect(-w / 2 + w * j / N - .5, i % 2 ? h / 2 - h * e : -h / 2, w / N + 1, h * e); c.clip(); CB.cover(c, m, -w / 2, -h / 2, w, h, 1.1 - .08 * sw(k)); c.restore(); } c.restore(); return; }
      if (o.tone || o.small) { const good = o.tone === 'good', ink = good ? p.on : p.ink, e = sw(seg(k, 0, .7)); c.beginPath(); c.rect(-size / 2, -size / 2, size, size); c.clip(); c.translate(0, size * (1 - e)); icon(s, m, size * .92, {m: ink, a: good ? ink : o.tone ? p.ink : p.a, w: good ? p.a : o.tone ? p.b : p.ground, k: ink}); c.restore(); return; }
      const e = sw(seg(k, 0, .7)), z = size * 1.02; form(s, n, z, e); const e2 = E.glide(seg(k, .25, 1)); c.translate(n % 4 === 1 ? -size * .05 : 0, (n % 4 === 3 ? -size * .02 : 0) + (1 - e2) * size * .5); c.globalAlpha = min(1, e2 * 3); icon(s, m, size * .7, {m: p.ink, a: p.ground, w: p.ground, k: p.ink}); c.restore(); void abs;
    },
    plate(s, x, y, w, h, t, o) { const {c, p, u} = s, k = sw(seg(s.t, t, t + .5)); if (k <= 0) return; if (o.tone) { rect(c, x, o.i ? y + h * (1 - k) : y, w, h * k, o.tone === 'good' ? p.a : p.b); return; } const ww = w * k; rect(c, s.rtl ? x + w - ww : x, y, ww, 8 * u, p.ink); },
    badge(s, str, cx, cy, size, t) { const {c, p} = s, k = sw(seg(s.t, t, t + .45)); if (k <= 0) return; c.save(); c.beginPath(); c.rect(cx - size, cy - size * .6, size * 2, size * 1.2); c.clip(); rect(c, cx - size * .62 * k, cy - size * .5, size * 1.24 * k, size, p.ground); CB.label(c, str.padStart(2, '0'), cx, cy + size * .34 + (1 - k) * size * 1.3, {font: s.font, size: size * .92, color: p.a}); c.restore(); },
    tag(s, text, cx, cy, t, o = {}) {
      const {c, p, u} = s, z0 = (o.button ? 80 : 60) * u, w0 = CB.width(text, s.font, z0), z = min(z0, z0 * ((o.w || s.box.w) - z0 * 2.4) / w0), tw = w0 * z / z0, k = sw(seg(s.t, t, t + .5)); s.cue(t, 'click'); if (k <= 0) return;
      if (o.button) { const w = tw + z0 * 2.6, h = z0 * 2, x = s.rtl ? s.box.x + s.box.w - w : s.box.x, ink = p.on, ax = s.rtl ? x + z0 * .95 : x + w - z0 * .95, d = s.dir, sl = (E.bell(((s.t - t) * .7) % 1) * .12) * z0; c.save(); c.beginPath(); c.rect(s.rtl ? x + w * (1 - k) : x, cy - h / 2, w * k, h); c.clip(); rect(c, x, cy - h / 2, w, h, p.a); CB.label(c, text, s.rtl ? x + w - z0 * .55 : x + z0 * .55, cy + z * .34, {font: s.font, size: z, align: s.rtl ? 'right' : 'left', color: ink}); if (CB.isAr(text) !== s.rtl) void 0; c.strokeStyle = ink; c.lineWidth = 8 * u; c.beginPath(); c.moveTo(ax - d * z0 * .4 + d * sl, cy); c.lineTo(ax + d * z0 * .36 + d * sl, cy); c.moveTo(ax + d * z0 * .06 + d * sl, cy - z0 * .3); c.lineTo(ax + d * z0 * .36 + d * sl, cy); c.lineTo(ax + d * z0 * .06 + d * sl, cy + z0 * .3); c.stroke(); c.restore(); return; }
      const good = o.tone === 'good', ink = good ? p.on : p.ink, x = o.tone ? cx : s.rtl ? s.box.x + s.box.w : s.box.x, d = z0 * .34; c.save(); c.globalAlpha = k; if (o.tone) CB.label(c, text, x, cy + z * .34, {font: s.font, size: z, color: ink}); else { rect(c, s.rtl ? x - d : x, cy - d / 2, d, d, p.a); CB.label(c, text, x + s.dir * d * 1.8, cy + z * .34, {font: s.font, size: z, align: s.rtl ? 'right' : 'left', color: ink}); } c.restore();
    },
    fig(s, value, cx, cy, w, h, t) {
      const {c, p, u} = s, L = s.L(value, {size: h * 1.9, maxW: w, maxH: h * 1.9}), k = seg(s.t, t, t + 1.1), y = L.words[0].y, e = sw(seg(k, 0, .5)); s.cue(t, 'slide'); s.cue(t + 1, 'thump', .7); if (k <= 0) return; c.save(); c.translate(cx, cy); c.beginPath(); c.rect(-w / 2 - 20 * u, -L.h / 2 - 10 * u, w + 40 * u, L.h + 20 * u); c.clip(); CB.label(c, CB.counter(value)(E.out(k)), s.rtl ? w / 2 : -w / 2, y + (1 - e) * L.h * 1.1, {font: s.font, size: L.size, align: s.rtl ? 'right' : 'left', color: p.a}); c.restore(); const bw = w * sw(seg(s.t, t + .2, t + 1.1)); rect(c, s.rtl ? cx + w / 2 - bw : cx - w / 2, cy + L.h / 2 + 34 * u, bw, 22 * u, p.ink);
    },
    link(s, pts, t, d) { const {c, p, u} = s, q = E.io(seg(s.t, t, t + d)); if (q <= 0) return; const P = []; pts.forEach((a, i) => { P.push(a); const b = pts[i + 1]; if (b) s.wide ? P.push([(a[0] + b[0]) / 2, a[1]], [(a[0] + b[0]) / 2, b[1]]) : P.push([a[0], (a[1] + b[1]) / 2], [b[0], (a[1] + b[1]) / 2]); }); const F = P.flatMap((a, i) => { const b = P[i + 1]; return b ? Array.from({length: 12}, (_, j) => [mix(a[0], b[0], j / 12), mix(a[1], b[1], j / 12)]) : [a]; }); c.strokeStyle = p.ink; c.lineWidth = 8 * u; c.lineJoin = 'miter'; CB.trace(c, CB.partial(F, q)); c.stroke(); },
    scenes: {
      title(s) { hero(s, .1); }, end(s) { hero(s, .06, true); },
      picture(s) { const {d, box} = s, m = d.img || d.icon; if (typeof m === 'string' && s.port) { const z = min(box.w * 1.05, box.h * .7); s.pic(m, box.cx - s.dir * -box.w * .02, box.y + box.h * .36, z, .05); if (d.text) s.say(d.text, box.cx, box.y + box.h * .84, box.w, box.h * (d.sub ? .22 : .28), {t: .4}); if (d.sub) s.say(d.sub, box.cx, box.y + box.h * .985, box.w, box.h * .07, {t: .9, role: 'sub'}); } else CB.base.picture(s); },
      number(s) { const {d, box} = s, m = d.img || d.icon, p = !s.wide; if (m && s.wide) return CB.base.number(s); if (m) s.pic(m, s.rtl ? box.x + box.w * (p ? .24 : .16) : box.x + box.w * (p ? .76 : .84), box.y + box.h * (p ? .17 : .3), min(box.w * .46, box.h * (p ? .34 : .56)), .05); s.fig(d.value, box.cx, box.y + box.h * (m && p ? .53 : .4), box.w, box.h * (p ? .22 : .32), .2); if (d.text) s.say(d.text, box.cx, box.y + box.h * .82, box.w, box.h * .18, {t: .6}); if (d.sub) s.say(d.sub, box.cx, box.y + box.h * .98, box.w, box.h * .08, {t: 1, role: 'sub'}); },
      /** the beats stack up like a specimen sheet; the newest one is in colour */
      words(s) {
        const {d, box, c, p, u} = s, L = CB.beats(d.text), n = L.length, step = (s.dur - .45) / n, rows = min(n, s.port ? 5 : 4), i = clamp(floor(max(0, s.t) / step), 0, n - 1), first = max(0, i - rows + 1), h = min(box.h / rows, 420 * u), y0 = box.cy - h * rows / 2; for (let j = first; j <= i; j++) { const t = j * step, y = y0 + (j - first) * h, now = j === i; s.cue(t, 'thump', .7); const k = sw(seg(s.t, t, t + .34)); rect(c, s.rtl ? box.x + box.w - box.w * k : box.x, y, box.w * k, 8 * u, p.ink); s.say(CB.plain(L[j]), box.cx, y + h * .54, box.w, h * .72, {t: t + .02, ink: now ? p.a : p.ink, k: 1.4}); }
      },
      quote(s) { const {d, box, c, p, u} = s, k = sw(seg(s.t, .05, .55)), z = 150 * u, x = s.rtl ? box.x + box.w : box.x; for (let i = 0; i < 2; i++) { c.save(); c.translate(x + s.dir * (i * z * .82 + z * .34), box.y + z * .5); c.beginPath(); c.arc(0, 0, z * .34 * k, 0, TAU); c.fillStyle = p.a; c.fill(); rect(c, s.dir > 0 ? -z * .34 * k : 0, 0, z * .34 * k, z * .5 * k, p.a); c.restore(); } const e = s.say(d.text, box.cx, box.cy + box.h * .01, box.w, box.h * .56, {t: .2, role: 'quote', k: 1.15}); if (d.by) s.tag(d.by, box.cx, box.y + box.h * .93, e); void ceil; },
    },
  });
  /** the opening: one huge form pushed off the far edge, type at the foot of the page */
  function hero(s, t, end) {
    const {d, box} = s, m = d.img || d.icon, p = s.port, tag = end && d.sub; if (!m) { const e = s.say(d.text, box.cx, box.cy - (d.sub ? box.h * .08 : 0), box.w, box.h * .6, {t, role: 'big'}); if (tag) s.tag(d.sub, box.cx, box.y + box.h * .92, e, {button: true}); else if (d.sub) s.say(d.sub, box.cx, box.y + box.h * .9, box.w, box.h * .12, {t: e, role: 'sub'}); return; }
    if (!p) { const {art, txt} = s.duo(); s.pic(m, art.cx, art.cy, min(art.w, art.h) * .98, t, {w: art.w, h: art.h}); const e = s.say(d.text, txt.cx, txt.cy - (d.sub ? txt.h * .12 : 0), txt.w, txt.h * .62, {t: t + .15, role: 'big'}); if (tag) s.tag(d.sub, txt.cx, txt.cy + txt.h * .36, e, {button: true}); else if (d.sub) s.say(d.sub, txt.cx, txt.cy + txt.h * .36, txt.w, txt.h * .16, {t: e, role: 'sub'}); return; }
    const z = min(box.w * (end ? .7 : .86), box.h * (end ? .46 : .54)); s.pic(m, s.rtl ? box.x + z * .44 : box.x + box.w - z * .44, box.y + (end ? box.h * .24 : box.h * .28), z, t, {w: z, h: box.h * .5}); const e = s.say(d.text, box.cx, box.y + box.h * (end ? .64 : .73), box.w, box.h * (end ? .28 : .3), {t: t + .15, role: 'big'}); if (tag) s.tag(d.sub, box.cx, box.y + box.h * .92, e, {button: true}); else if (d.sub) s.say(d.sub, box.cx, box.y + box.h * .96, box.w, box.h * .08, {t: e, role: 'sub'});
  }
})();
