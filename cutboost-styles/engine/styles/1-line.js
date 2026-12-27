// 1 · One Line: a single line runs under the whole film. A little walker follows it from idea to idea, and everything he meets
// is drawn with the same pen. The camera never cuts: it walks.
(() => {
  'use strict';
  const CB = globalThis.CB, {clamp, mix, seg, E, TAU} = CB, {sin, cos, abs, max, min, PI, round} = Math;
  const groundY = s => s.port ? s.H * .795 : s.H * .88, tall = s => (s.port ? 350 : s.wide ? 260 : 270) * s.u;
  const POSE = { // joint angles, forward is positive: a front arm [shoulder, elbow], b back arm, lean, up = jumping
    stand: {a: [.05, .12], b: [-.05, .1], lean: 0, up: 0}, point: {a: [2.15, .1], b: [-.18, .35], lean: -.03, up: 0}, cheer: {a: [2.2, .35], b: [-2.2, -.35], lean: 0, up: 1},
    think: {a: [.55, 2.05], b: [.42, 1.2], lean: .05, up: 0}, shrug: {a: [.62, 1.0], b: [-.62, -1.0], lean: 0, up: 0}, wave: {a: [2.55, .35], b: [-.1, .2], lean: 0, up: 0},
  };
  const blendPose = (A, B, k) => ({a: A.a.map((v, i) => mix(v, B.a[i], k)), b: A.b.map((v, i) => mix(v, B.b[i], k)), lean: mix(A.lean, B.lean, k), up: mix(A.up, B.up, k)});
  /** how far the camera has walked (in screens) and how fast it is walking, at time T of the film */
  function walk(s) {
    const k = s.S.cut / (+s.film.plan.speed || 1), sc = s.film.scenes; let x = 0, v = 0; const leg = q => { x += E.soft(q); v = max(v, E.bell(q)); };
    for (let i = 1; i < sc.length; i++) leg(clamp((s.T - sc[i].at + k / 2) / k)); if (s.film.plan.loop) leg(clamp((s.T - s.film.dur + k) / k)); return {x, v};
  }
  function limb(c, x, y, a1, a2, l, f) { const x1 = x + sin(a1) * l * f, y1 = y + cos(a1) * l, x2 = x1 + sin(a1 + a2) * l * f, y2 = y1 + cos(a1 + a2) * l; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x1, y1, x2, y2); c.stroke(); return [x2, y2]; }
  function walker(s, x, y, h, pose, phase, stride, f) {
    const {c, p} = s, lw = h * .056, beat = abs(sin(s.T * PI * 2.1)), hop = pose.up * beat * h * .2, squash = 1 - pose.up * .06 * (beat < .12 ? 1 : 0); c.save(); c.translate(x, y); c.scale(1, squash); c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = p.ink;
    const hip = -h * .405 - hop + (abs(cos(phase)) - 1) * h * .02 * stride, lean = pose.lean + .09 * stride, sx = sin(lean) * h * .3 * f, sy = hip - h * .31;
    const leg = o => { const th = sin(phase + o) * .52 * stride + (o ? -.1 : .1) * (1 - stride), kn = -(max(0, sin(phase + o + 1.15)) * .85 + .06) * stride - pose.up * beat * .5; return limb(c, 0, hip, th, kn, h * .204, f); };
    const l1 = leg(PI), arm = (a, o) => limb(c, sx, sy + h * .035, mix(a[0], sin(phase + o) * .5, stride), mix(a[1], .5, stride), h * .175, f);
    arm(pose.b, 0); c.beginPath(); c.moveTo(0, hip); c.quadraticCurveTo(sx * .3, (hip + sy) / 2, sx, sy); c.stroke(); const l2 = leg(0); for (const [ax, ay] of [l1, l2]) { c.beginPath(); c.moveTo(ax - f * lw * .1, ay); c.lineTo(ax + f * h * .055, ay); c.stroke(); }
    // the scarf is the only colour he wears, and it shows the wind
    const wind = .35 + stride * .9; c.save(); c.strokeStyle = p.accent; c.lineWidth = lw * 1.25; c.beginPath(); c.moveTo(sx, sy - h * .012); for (let i = 1; i <= 8; i++) { const k = i / 8; c.lineTo(sx - f * h * .24 * k * (.45 + wind * .6), sy - h * .012 + h * .16 * k * (1 - wind * .62) + sin(k * 5 - s.T * 9) * h * .028 * k); } c.stroke(); c.restore();
    const nod = sin(s.T * 2.4) * h * .004, hx = sx + sin(lean) * h * .1 * f, hy = sy - h * .118 + nod, r = h * .102; c.fillStyle = p.paper; c.beginPath(); c.arc(hx, hy, r, 0, TAU); c.fill(); c.stroke();
    const blink = s.T % 3.1 < .1 ? .15 : 1; c.fillStyle = p.ink; for (const e of [.18, .62]) { c.beginPath(); c.ellipse(hx + f * r * e, hy - r * .08, r * .1, r * .15 * blink, 0, 0, TAU); c.fill(); } c.lineWidth = lw * .55; c.beginPath(); c.arc(hx + f * r * .38, hy + r * .2, r * .26, .25, PI - .25); c.stroke();
    arm(pose.a, PI); c.restore();
  }
  /** what he does in each scene */
  function acting(s) {
    const t = s.t, k = (n, a, d = .35) => ({p: POSE[n], w: E.io(seg(t, a, a + d))}), end = s.dur - .7, seq = {title: [k('point', .35), k('stand', s.dur * .72)], words: [k('cheer', .1), k('stand', end)], picture: [k('point', .5)], list: [k('point', .4), k('think', s.dur * .8)], number: [k('think', .15), k('cheer', 1.05), k('stand', end)], compare: [k('shrug', .3), k('cheer', .5 + min(1.1, s.dur * .28)), k('stand', end)], quote: [k('think', .3)], steps: [k('point', .4)], end: [k('wave', .4)]}[s.d.type] || [];
    let P = POSE.stand; for (const m of seq) P = blendPose(P, m.p, m.w); if (s.d.type === 'end') P = {...P, a: [P.a[0] + sin(s.T * 9) * .22, P.a[1] + sin(s.T * 9 + .6) * .3]}; if (s.film.plan.loop && s.i === s.film.scenes.length - 1) P = blendPose(P, POSE.stand, E.io(seg(s.t, s.dur - .5, s.dur - .1))); return P;
  }
  /** the small hills of the line belong to the world, so they scroll with it */
  const hill = (x, s) => { const w = s.W, k = ((x % w) + w) % w / w; return -(E.bell(seg(k, .02, .3)) ** 2 * 34 + E.bell(seg(k, .7, .96)) ** 2 * 22) * s.u; };
  const paint = (role, p) => ({m: p.paper, a: p.accent, w: p.paper, k: p.ink}[role]);
  let sliding = false;
  function backdrop(s) {
    if (sliding) return; const {c, W, H, p, u, dir} = s, {x} = walk(s), off = x * W * dir, gy = groundY(s); c.fillStyle = p.ground; c.fillRect(0, 0, W, H); c.fillStyle = p.back;
    // in a loop the far things travel a whole number of their own lengths, so the last frame meets the first
    const n = s.film.scenes.length, even = (k, len) => s.film.plan.loop ? Math.round(k * n / len) * len / n : k;
    // far hills move slower than he does
    for (const [par, base, amp, a] of [[.18, .30, .10, .55], [.4, .12, .07, 1]]) { c.globalAlpha = a; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 60; i++) { const X = W * i / 60, z = (X + off * even(par, 1)) / W; c.lineTo(X, gy - H * (base * .5 + amp * (sin(z * TAU) * .6 + sin(z * TAU * 2 + 1.3) * .4))); } c.lineTo(W, H); c.fill(); } c.globalAlpha = 1;
    const sun = ((W * .78 - off * even(.1, 1.4)) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2; c.beginPath(); c.arc(sun, H * (s.port ? .1 : .14), 90 * u, 0, TAU); c.fill();
  }
  /** a smooth road through the stops */
  const curve = CB.curve;
  function photo(s, im, cx, cy, w, h, k) { const {c, p, u} = s, r = im.width / im.height, W = min(w, h * r), H = W / r, e = E.io(seg(k, 0, .6)), f = E.out(seg(k, .35, 1)), l = 2 * (W + H); c.save(); c.translate(cx, cy); c.save(); CB.rr(c, -W / 2, -H / 2, W, H, 30 * u); c.clip(); c.globalAlpha = f; CB.cover(c, im, -W / 2, -H / 2, W, H, 1.06 - .06 * f); c.restore(); CB.rr(c, -W / 2, -H / 2, W, H, 30 * u); c.lineWidth = 10 * u; c.strokeStyle = p.ink; c.setLineDash([l * e, l]); c.stroke(); c.restore(); }

  CB.style('line', {
    ar: 'رحلة الخط', en: 'One Line', fonts: ['marhey'], cut: .95, lead: .55, cutCue: 'steps',
    looks: {
      sun: {ar: 'شمسي', en: 'Sun', p: {ground: '#FFC83A', back: '#FFD667', ink: '#1A1712', paper: '#FFF8E7', accent: '#E3342A'}},
      night: {ar: 'ليلي', en: 'Night', p: {ground: '#1C2350', back: '#27306A', ink: '#FFF3DC', paper: '#2F3A80', accent: '#FF7A59'}},
      mint: {ar: 'نعناعي', en: 'Mint', p: {ground: '#9FE0C8', back: '#B6EBD7', ink: '#12302A', paper: '#F4FFFA', accent: '#F0503C'}},
    },
    /** the words keep to the sky, the walker keeps the ground */
    room: (box, s) => { const top = box.y, bot = groundY(s) - tall(s) * 1.24; return {...box, y: top, h: bot - top, cy: (top + bot) / 2}; },
    ground: backdrop,
    /** nothing is wiped: both places slide past together, because the camera is walking */
    join(s, q, A, B) { const {c, W} = s, k = E.soft(q), d = s.dir; backdrop(s); sliding = true; c.save(); c.translate(-d * W * k, 0); A(); c.restore(); c.save(); c.translate(d * W * (1 - k), 0); B(); c.restore(); sliding = false; },
    lens(s) {
      const {c, W, u, p, dir} = s, {x, v} = walk(s), gy = groundY(s), off = x * W * dir, first = s.i === 0 && !s.film.plan.loop ? E.out(seg(s.T, 0, .5)) : 1; c.save(); c.strokeStyle = p.ink; c.lineWidth = 11 * u; c.lineCap = c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i <= 120 * first; i++) { const X = W * i / 120, xx = dir > 0 ? X : W - X, y = gy + hill((xx + off) * dir, s); i ? c.lineTo(xx, y) : c.moveTo(xx - dir * 20 * u, y); } c.stroke();
      for (let i = 0; i < 9; i++) { const X = ((CB.rnd(i, 3) * W - off) % W + W) % W, y = gy + (46 + CB.rnd(i, 5) * 90) * u; c.lineWidth = 7 * u; c.globalAlpha = .55; c.beginPath(); c.moveTo(X, y); c.lineTo(X + (18 + 46 * CB.rnd(i, 9)) * u, y); c.stroke(); } c.globalAlpha = 1;
      const h = tall(s), n = round(W / (h * .62)), mx = W / 2 - dir * W * (s.wide ? .3 : .26), my = gy + hill((mx + off) * dir, s) - 5 * u; walker(s, mx, my, h, acting(s), x * n * TAU, clamp(v * 2.2), dir); c.restore();
    },
    say(s, text, cx, cy, w, h, o) {
      const {c, p} = s; return CB.speak(s, text, cx, cy, w, h, o, {gap: .1, d: .5, lead: 1.42}, (wd, k, L, t0) => {
        s.cue(t0, 'tick', .5); if (k <= 0) return; const e = E.back(k, 1.5); c.save(); c.translate(wd.x + wd.w / 2, wd.y + (1 - e) * L.size * .45); c.rotate((1 - e) * .1 * (wd.i % 2 ? 1 : -1)); c.globalAlpha = min(1, k * 4); c.fillStyle = p.ink; CB.word(c, L, wd, 'fill', -wd.w / 2, 0);
        if (wd.mark) { const q = E.io(seg(s.t, t0 + .3, t0 + .75)), y = L.size * .34, pts = Array.from({length: 24}, (_, i) => { const f = i / 23; return [s.dir * (f - .5) * wd.w * 1.06, y - sin(f * PI) * L.size * .05 + sin(f * 9) * L.size * .012]; }); c.fillStyle = p.accent; CB.brush(c, CB.partial(pts, q), L.size * .11, {seed: wd.i, rough: .5}); } c.restore();
      });
    },
    pic(s, m, cx, cy, size, t, o = {}) {
      const {c, p, u} = s; s.cue(t, 'pencil', .9); if (s.t < t) return; const k = seg(s.t, t, t + .75); if (typeof m !== 'string') { photo(s, m, cx, cy, o.w || size, o.h || size, k); return; }
      const q = size / 100, parts = CB.iconParts(m), n = parts.length, lift = sin((s.t - t) * 1.7 + (o.i || 0)) * size * .012; c.save(); c.translate(cx - size / 2, cy - size / 2 + lift); c.scale(q, q); c.lineCap = c.lineJoin = 'round'; c.lineWidth = max(3.4, 10 * u / q);
      parts.forEach((a, i) => { const e = seg(k, i / n * .5, i / n * .5 + .5), f = seg(e, .55, 1); if (e <= 0) return; if (a.role !== 'l' && f > 0) { c.save(); CB.trace(c, a.pts, true); c.clip(); c.fillStyle = o.tone === 'bad' && a.role === 'a' ? p.back : paint(a.role, p); c.fillRect(-10, 110 - 130 * E.out(f), 120, 130); c.restore(); } c.strokeStyle = p.ink; CB.trace(c, CB.partial(a.pts, E.io(seg(e, 0, .8))), a.closed && e >= .8); c.stroke(); }); c.restore();
    },
    plate(s, x, y, w, h, t, o) {
      const {c, p, u} = s; if (s.t < t) return; const k = E.io(seg(s.t, t, t + .5)); c.save(); c.strokeStyle = p.ink; c.lineCap = 'round';
      if (o.tone) { const f = seg(s.t, t + .3, t + .6), l = 2 * (w + h); c.lineWidth = 9 * u; CB.rr(c, x, y, w, h, 34 * u); c.globalAlpha = f; c.fillStyle = o.tone === 'good' ? p.paper : p.back; c.fill(); c.globalAlpha = 1; c.setLineDash([l * k, l]); c.stroke(); }
      else { c.lineWidth = 7 * u; const x0 = s.rtl ? x + w : x; c.beginPath(); c.moveTo(x0, y + h); c.lineTo(x0 + s.dir * w * k, y + h); c.stroke(); } c.restore();
    },
    badge(s, str, cx, cy, size, t) { const {c, p, u} = s; if (s.t < t) return; const k = E.back(seg(s.t, t, t + .35)); c.save(); c.translate(cx, cy); c.scale(k, k); c.beginPath(); c.arc(0, 0, size / 2, 0, TAU); c.fillStyle = p.accent; c.fill(); c.lineWidth = 9 * u; c.strokeStyle = p.ink; c.stroke(); CB.label(c, str, 0, size * .2, {font: s.font, size: size * .56, color: CB.on(p.accent)}); c.restore(); },
    tag(s, text, cx, cy, t, o = {}) {
      const {c, p, u} = s, z0 = (o.button ? 60 : 50) * u, w0 = CB.width(text, s.font, z0), z = min(z0, z0 * ((o.w || s.box.w) - z0 * 1.6) / w0), w = min(w0 * z / z0 + z0 * 1.5, s.box.w); s.cue(t, 'pop', .8); if (s.t < t) return; const k = E.back(seg(s.t, t, t + .4)), bg = o.tone === 'good' ? p.accent : p.ink;
      c.save(); c.translate(cx, cy + (o.button ? sin(s.t * 4) * 5 * u : 0)); c.scale(k, k); CB.rr(c, -w / 2, -z0, w, z0 * 2, z0); c.fillStyle = bg; c.fill(); CB.label(c, text, 0, z * .34, {font: s.font, size: z, color: CB.on(bg, p.ground, p.paper, p.ink)}); c.restore();
    },
    fig(s, value, cx, cy, w, h, t) { const {c, p} = s, L = s.L(value, {size: h * 1.1, maxW: w, maxH: h * 1.2}), k = E.out(seg(s.t, t, t + 1)), e = E.back(seg(s.t, t, t + .5)); s.cue(t, 'rise'); s.cue(t + 1, 'chime', .8); if (s.t < t) return; c.save(); c.translate(cx, cy); c.scale(e, e); CB.label(c, CB.counter(value)(k), 0, L.words[0].y, {font: s.font, size: L.size, color: p.ink}); c.restore(); },
    link(s, pts, t, d) { const {c, p, u} = s; if (s.t < t) return; c.save(); c.lineWidth = 9 * u; c.lineCap = 'round'; c.strokeStyle = p.ink; c.setLineDash([2 * u, 26 * u]); CB.trace(c, CB.partial(curve(pts), E.io(seg(s.t, t, t + d)))); c.stroke(); c.restore(); },
  });
})();
