// 6 · Studio Light: almost nothing on screen, and all of it lit. Slow glides, one object turning in the dark, one line of light.
(() => {
  'use strict';
  const CB = globalThis.CB, {clamp, mix, seg, E, TAU} = CB, {sin, cos, max, min, floor, round, PI, abs} = Math;
  const lit = p => CB.luma(p.ground) > .4;
  const grad = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
  /** the object itself: a machined tile with the picture inlaid, or the user's own photo with rounded corners */
  const tile = (s, m, w, h, bare) => CB.keep(['tile', typeof m === 'string' ? m : m.src, round(w), round(h), s.film.look, s.p.a, s.p.b, bare].join(), w, h, (c, W, H) => {
    const {p} = s, L = lit(p), r = min(W, H) * (typeof m === 'string' ? .225 : .06); CB.rr(c, 1, 1, W - 2, H - 2, r); c.clip();
    if (typeof m !== 'string') { CB.cover(c, m, 0, 0, W, H); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.28)'; CB.rr(c, 1, 1, W - 2, H - 2, r); c.stroke(); return; }
    c.fillStyle = L ? grad(c, 0, 0, W * .5, H, '#FFFFFF', '#F1F1F5', '#D9DAE1') : grad(c, 0, 0, W * .5, H, CB.blend(p.ground, '#FFFFFF', .3), CB.blend(p.ground, '#FFFFFF', .13), CB.blend(p.ground, '#FFFFFF', .05)); c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W * .26, H * .1, 0, W * .26, H * .1, W * .95); g.addColorStop(0, `rgba(255,255,255,${L ? .9 : .2})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.lineWidth = W * .012; c.strokeStyle = grad(c, 0, 0, W, H, `rgba(255,255,255,${L ? 1 : .6})`, 'rgba(255,255,255,.04)', `rgba(255,255,255,${L ? .5 : .18})`); CB.rr(c, c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth, r); c.stroke();
    const z = W * .64, q = z / 100; c.translate(W / 2 - z / 2, H / 2 - z / 2); c.scale(q, q); c.lineCap = c.lineJoin = 'round'; let last = null; const fill = {m: L ? grad(c, 0, 0, 60, 100, '#55565E', '#1D1D1F') : grad(c, 0, 0, 60, 100, '#FFFFFF', '#B9BBC6'), a: grad(c, 0, 0, 100, 100, p.a, p.b), w: L ? '#FFFFFF' : CB.blend(p.ground, '#FFFFFF', .1), k: L ? '#0B0B0D' : '#0A0A0C'};
    for (const a of CB.iconParts(m)) { CB.trace(c, a.pts, a.closed); if (a.role === 'l') { c.shadowColor = 'transparent'; c.lineWidth = 5.4; c.strokeStyle = last === 'm' ? fill.w : last === 'k' ? '#FFFFFF' : last === 'a' ? '#FFFFFF' : fill.m; c.stroke(); } else { c.shadowColor = `rgba(0,0,0,${L ? .22 : .5})`; c.shadowBlur = W * .03; c.shadowOffsetY = W * .014; c.fillStyle = fill[a.role]; c.fill(); last = a.role; } }
  });
  const edge = (s, im, key) => CB.keep('edge' + key, im.width, im.height, (c, W, H) => { c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = lit(s.p) ? grad(c, 0, 0, 0, H, '#C9CAD2', '#8E9099') : grad(c, 0, 0, 0, H, CB.blend(s.p.ground, '#FFFFFF', .42), CB.blend(s.p.ground, '#FFFFFF', .12)); c.fillRect(0, 0, W, H); });

  CB.style('studio', {
    ar: 'ضوء', en: 'Studio Light', fonts: ['medium'], cut: .9, lead: .45, pace: 1.5, cutCue: 'air',
    looks: {
      black: {ar: 'أسود', en: 'Black', p: {ground: '#060608', ink: '#F5F5F7', soft: '#98989F', a: '#38A0FF', b: '#B05CF5'}},
      white: {ar: 'أبيض', en: 'White', p: {ground: '#F6F6F9', ink: '#1D1D1F', soft: '#6E6E76', a: '#0A7AFF', b: '#7A4DF0'}},
      titan: {ar: 'تيتانيوم', en: 'Titanium', p: {ground: '#171513', ink: '#F4EFE6', soft: '#A69C8D', a: '#E8C08A', b: '#B0703C'}},
    },
    ground(s) {
      const {c, W, H, p, u} = s, L = lit(p); c.fillStyle = p.ground; c.fillRect(0, 0, W, H); const spot = (col, x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r), k = [1, .74, .44, .2, .06, 0]; k.forEach((v, i) => g.addColorStop(i / 5, CB.rgba(col, a * v))); c.fillStyle = g; c.fillRect(0, 0, W, H); }, R = max(W, H), v = s.i * 1.7;
      if (L) { spot('#FFFFFF', W * .5, H * .3, R * .6, .9); spot(p.a, W * (.2 + .12 * sin(s.T * .22 + v)), H * .95, R * .6, .16); spot(p.b, W * (.85 + .1 * cos(s.T * .2 + v)), H * .9, R * .55, .13); }
      else { spot(p.a, W * (.3 + .16 * sin(s.T * .24 + v)), H * 1.02, R * .55, .27); spot(p.b, W * (.8 + .12 * cos(s.T * .21 + v)), H * .96, R * .5, .22); spot('#FFFFFF', W * .5, H * -.12, R * .5, .09); }
      CB.grain(c, W, H, {seed: 3 + floor(s.T * 30) % 4, scale: 1, amount: .022, zoom: u, dx: floor(s.T * 30) * 37 % 200});
    },
    join(s, q, A, B) {
      const {c, W, H, p, u} = s, cy = s.box.cy, f = q < .5, k = f ? E.in2(q * 2) : 1 - E.out(q * 2 - 1), z = f ? 1 + .07 * k : 1 - .05 * k; c.save(); c.translate(W / 2, cy); c.scale(z, z); c.translate(-W / 2, -cy); (f ? A : B)(); c.restore(); c.fillStyle = CB.rgba(p.ground, k); c.fillRect(0, 0, W, H);
      // one line of light carries the eye from one picture to the next
      const l = E.bell(seg(q, .12, .88)), w = W * (.2 + .9 * l), x = W * mix(.35, .65, E.io(q)); if (l > .01) { const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, CB.rgba(p.a, 0)); g.addColorStop(.35, CB.rgba(p.a, .8 * l)); g.addColorStop(.5, `rgba(255,255,255,${l})`); g.addColorStop(.65, CB.rgba(p.b, .8 * l)); g.addColorStop(1, CB.rgba(p.b, 0)); c.fillStyle = g; c.fillRect(x - w / 2, cy - 2 * u, w, 4 * u); c.save(); c.globalAlpha = .28 * l; c.filter = `blur(${26 * u}px)`; c.fillRect(x - w / 2, cy - 26 * u, w, 52 * u); c.restore(); }
    },
    say(s, text, cx, cy, w, h, o) {
      const {c, p, u} = s, role = o.role || 'title', small = role === 'sub' || role === 'item'; s.cue(o.t, small ? 'tick' : 'air', small ? .35 : .45);
      return CB.speak(s, text, cx, cy, w, h, o, {gap: small ? .05 : .1, d: o.quick ? .42 : .85, lead: small ? 1.36 : 1.3, scale: small ? 1.06 : 1.06}, (wd, k, L) => {
        if (k <= 0) return; const e = E.glide(k), b = (1 - e) * L.size * .16; c.save(); c.globalAlpha = E.io(k * 1.8) * (o.on === 'plate' && o.i === 0 ? .6 : 1); if (b > .6) c.filter = `blur(${b.toFixed(1)}px)`; const z = o.quick ? 1.14 - .14 * e : 1; c.translate(wd.x + wd.w / 2, wd.y + (o.quick ? 0 : (1 - e) * L.size * .42)); c.scale(z, z);
        if (wd.mark) { const g = c.createLinearGradient(-wd.w / 2, 0, wd.w / 2, 0), m = clamp((s.t - o.t) * .35 - .1, 0, 1) * 1.6 - .3; g.addColorStop(0, p.a); g.addColorStop(1, p.b); for (const [d, a] of [[-.16, 0], [0, .75], [.16, 0]]) { const at = m + d; if (at > 0 && at < 1) g.addColorStop(at, CB.blend(CB.blend(p.a, p.b, at), '#FFFFFF', a)); } c.fillStyle = g; } else c.fillStyle = role === 'sub' ? p.soft : p.ink; CB.word(c, L, wd, 'fill', -wd.w / 2, 0); c.restore();
      });
    },
    pic(s, m, cx, cy, size, t, o = {}) {
      const {c, p, u} = s, k = seg(s.t, t, t + 1.5); s.cue(t, o.small ? 'tick' : 'glass', o.small ? .5 : .8); if (k <= 0) return; const e = E.glide(k), ic = typeof m === 'string', r = ic ? 1 : m.width / m.height, w = ic ? size * (o.small ? 1 : .84) : min(o.w || size, (o.h || size) * r) * .94, h = w / r, im = tile(s, m, w, h), key = [ic ? m : m.src, round(w), round(h), s.film.look].join(), sgn = (o.i || s.i) % 2 ? -1 : 1, a = o.small ? sgn * mix(1.54, 0, e) : sgn * (mix(1.54, -.42, e) + .16 * sin((s.t - t) * .8)), up = (1 - e) * h * .12;
      // a band of light crosses the face as it turns
      const T = CB.keep('face' + key + (o.i || 0), im.width, im.height, () => {}), x = T.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, T.width, T.height); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; const b = (.5 - a * .75) * T.width, g = x.createLinearGradient(b - T.width * .3, 0, b + T.width * .3, T.height * .22); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,255,255,${o.small ? .16 : .3})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, T.width, T.height); x.fillStyle = `rgba(0,0,0,${.34 * min(1, abs(a) / 1.3)})`; x.fillRect(0, 0, T.width, T.height);
      if (o.tone === 'bad') { x.fillStyle = CB.rgba(p.ground, .42); x.fillRect(0, 0, T.width, T.height); } c.save(); const th = o.small ? 0 : (ic ? .1 : .03) * w, E1 = th ? edge(s, im, key) : null, dx = sin(a) * th, n = th ? max(1, floor(abs(dx) / 2)) : 0;
      if (!o.small) { const gl = c.createRadialGradient(cx, cy, 0, cx, cy, w * 1.05); gl.addColorStop(0, CB.rgba(p.a, lit(p) ? .16 : .3)); gl.addColorStop(.6, CB.rgba(p.b, lit(p) ? .05 : .1)); gl.addColorStop(1, CB.rgba(p.b, 0)); c.fillStyle = gl; c.fillRect(cx - w * 1.1, cy - w * 1.1, w * 2.2, w * 2.2); }
      for (let i = n; i > 0; i--) CB.turn(c, E1, cx - dx * i / n, cy + up, w, h, a); CB.turn(c, T, cx, cy + up, w, h, a);
      if (!o.small && ic) { const R = CB.keep('mirror' + round(w), w * 1.5, h * .3, () => {}), y = R.getContext('2d'); y.save(); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, R.width, R.height); y.translate(0, 0); y.scale(1, -1); CB.turn(y, T, R.width / 2, -h / 2 - h * .02, w, h, a); y.restore(); y.globalCompositeOperation = 'destination-in'; y.fillStyle = grad(y, 0, 0, 0, R.height, 'rgba(0,0,0,.26)', 'rgba(0,0,0,0)'); y.fillRect(0, 0, R.width, R.height); c.drawImage(R, cx - R.width / 2, cy + h / 2 + up + h * .03); } c.restore(); void PI; void TAU; void u;
    },
    plate(s, x, y, w, h, t, o) {
      const {c, p, u} = s, k = seg(s.t, t, t + .9), L = lit(p), r = min(46 * u, h * .3); if (k <= 0) return; const e = E.glide(k); c.save(); c.globalAlpha = E.io(k * 2); c.translate(0, (1 - e) * 60 * u); if (o.tone === 'good') { c.save(); c.globalAlpha *= .5; c.filter = `blur(${46 * u}px)`; c.fillStyle = grad(c, x, y, x + w, y + h, p.a, p.b); CB.rr(c, x + w * .06, y + h * .1, w * .88, h * .86, r); c.fill(); c.restore(); }
      CB.rr(c, x, y, w, h, r); c.fillStyle = L ? grad(c, 0, y, 0, y + h, '#FFFFFF', '#F2F2F7') : grad(c, 0, y, 0, y + h, CB.blend(p.ground, '#FFFFFF', .14), CB.blend(p.ground, '#FFFFFF', .075)); c.fill(); c.lineWidth = 2 * u; c.strokeStyle = o.tone === 'good' ? grad(c, x, y, x + w, y + h, p.a, p.b) : grad(c, 0, y, 0, y + h, L ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.26)', L ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.04)'); c.stroke(); c.restore();
    },
    badge(s, str, cx, cy, size, t) { const {c, p, u} = s, k = seg(s.t, t, t + .8); if (k <= 0) return; c.save(); c.globalAlpha = E.io(k * 2); CB.label(c, str, cx, cy + size * .3, {font: s.font, size: size * .86, color: grad(c, cx - size / 2, cy, cx + size / 2, cy, p.a, p.b)}); c.restore(); void u; },
    tag(s, text, cx, cy, t, o = {}) {
      const {c, p, u} = s, z0 = (o.button ? 68 : 56) * u, w0 = CB.width(text, s.font, z0), z = min(z0, z0 * ((o.w || s.box.w) - z0 * 1.6) / w0), w = w0 * z / z0 + z0 * 1.7, h = z0 * (o.button ? 2.05 : 1.8), k = seg(s.t, t, t + .8); s.cue(t, o.button ? 'glass' : 'tick', .6); if (k <= 0) return; const e = E.glide(k); c.save(); c.translate(cx, cy + (1 - e) * 30 * u); c.globalAlpha = E.io(k * 2); const z1 = mix(.92, 1, e); c.scale(z1, z1);
      if (o.button) { c.save(); c.globalAlpha *= .55; c.filter = `blur(${30 * u}px)`; c.fillStyle = p.a; CB.rr(c, -w * .44, -h * .3, w * .88, h * .86, h); c.fill(); c.restore(); CB.rr(c, -w / 2, -h / 2, w, h, h); c.fillStyle = grad(c, -w / 2, 0, w / 2, 0, p.a, p.b); c.fill(); c.save(); c.clip(); const x = mix(-w, w, ((s.t - t) * .45) % 1.4), g = c.createLinearGradient(x - h, 0, x + h, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); }
      else if (o.tone) { CB.rr(c, -w / 2, -h / 2, w, h, h); c.fillStyle = o.tone === 'good' ? CB.rgba(p.a, .2) : CB.rgba(p.soft, .16); c.fill(); }
      CB.label(c, text, 0, z * .34, {font: s.font, size: z, color: o.button ? CB.on(CB.blend(p.a, p.b, .4), '#FFFFFF', '#141210') : o.tone === 'good' ? p.a : p.soft}); c.restore();
    },
    fig(s, value, cx, cy, w, h, t) {
      const {c, p, u} = s, L = s.L(value, {size: h * 1.7, maxW: w * .96, maxH: h * 1.7}), k = seg(s.t, t, t + 1.7); s.cue(t, 'rise', .8); s.cue(t + 1.5, 'glass', .7); if (k <= 0) return; const e = E.glide(k), y = L.words[0].y; c.save(); c.translate(cx, cy); c.globalAlpha = E.io(k * 3); const now = CB.counter(value)(E.out5(k)); c.save(); c.globalAlpha *= lit(p) ? .25 : .5; c.filter = `blur(${L.size * .12}px)`; CB.label(c, now, 0, y + L.size * .06, {font: s.font, size: L.size, color: p.a}); c.restore();
      const g = grad(c, -L.w / 2, 0, L.w / 2, 0, p.a, p.b); const z = mix(.9, 1, e); c.scale(z, z); CB.label(c, now, 0, y, {font: s.font, size: L.size, color: g}); c.restore(); void u;
    },
    link(s, pts, t, d) {
      const {c, p, u} = s, q = E.io(seg(s.t, t, t + d)); if (q <= 0) return; const P = CB.partial(CB.curve(pts), q), e = P[P.length - 1]; c.save(); c.lineWidth = 3 * u; c.lineCap = 'round'; c.strokeStyle = grad(c, pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1] + 1, p.a, p.b); CB.trace(c, P); c.stroke(); if (q < 1) { const g = c.createRadialGradient(e[0], e[1], 0, e[0], e[1], 50 * u); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.15, CB.rgba(p.a, .8)); g.addColorStop(1, CB.rgba(p.a, 0)); c.fillStyle = g; c.fillRect(e[0] - 60 * u, e[1] - 60 * u, 120 * u, 120 * u); } c.restore();
    },
  });
})();
