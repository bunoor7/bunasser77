// Every sound is computed here from sines and noise: no samples, no licences, and the same film always sounds the same.
import {writeFileSync} from 'node:fs';
const SR = 48000, TAU = Math.PI * 2, {sin, exp, min, max, floor, round, abs, random: _, tanh, cos} = Math;
const noise = seed => { let r = seed * 7919 + 17; return () => (r = r * 16807 % 2147483647) / 1073741823.5 - 1; };
/** seconds + function(t, i) → samples */
const make = (d, f) => { const n = round(d * SR), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = f(i / SR, i) * min(1, i / 48) * min(1, (n - i) / 240); return a; };
/** one-pole filters that carry their own state; hz may move */
const low = () => { let y = 0; return (x, hz) => (y += (1 - exp(-TAU * hz / SR)) * (x - y)); }, high = () => { const l = low(); return (x, hz) => x - l(x, hz); };
const band = () => { let a = 0, b = 0; return (x, hz, q = 4) => { const f = 2 * sin(Math.PI * min(hz, SR / 6) / SR); a += f * b; const h = x - a - b / q; b += f * h; return b; }; };
const tone = (f, t) => sin(TAU * f * t), decay = (t, k) => exp(-t * k), swell = (t, d, p = 1) => sin(Math.PI * min(1, t / d)) ** p;
/** a pitch that glides needs its phase added up */
const glide = f => { let p = 0; return t => sin(p += TAU * f(t) / SR); };
const square = f => { let p = 0; return t => (p = (p + f(t) / SR) % 1) < .5 ? 1 : -1; };

const V = {
  tick: s => { const n = noise(s), b = band(); return make(.05, t => b(n(), 3400, 5) * decay(t, 130) * 1.6); },
  click: s => { const n = noise(s), b = band(); return make(.07, t => b(n(), 1900, 6) * decay(t, 90) * 1.7 + tone(210, t) * decay(t, 70) * .35); },
  type: s => { const n = noise(s), b = band(), l = band(); return make(.075, t => b(n(), 2600 + s % 5 * 160, 3) * decay(t, 120) * 1.3 + l(n(), 420, 4) * decay(t, 60) * .8); },
  blip: s => { const f = [523, 659, 784, 880][s % 4], o = square(() => f); return make(.07, t => o(t) * decay(t, 32) * .34); },
  jump: () => { const o = square(t => 260 + 620 * min(1, t / .16)); return make(.2, t => o(t) * decay(t, 11) * .3); },
  coin: () => { const o = square(t => t < .07 ? 988 : 1319); return make(.42, t => o(t) * (t < .07 ? .8 : decay(t - .07, 8)) * .3); },
  power: () => { const N = [262, 330, 392, 523, 659, 784], o = square(t => N[min(5, floor(t / .055))]); return make(.4, t => o(t) * (t < .33 ? 1 : decay(t - .33, 30)) * .28); },
  pop: s => { const o = glide(t => 320 + 520 * min(1, t / .05)); return make(.12, t => o(t) * decay(t, 34)); },
  thump: s => { const o = glide(t => 46 + 110 * decay(t, 34)), n = noise(s), l = low(); return make(.36, t => o(t) * decay(t, 11) + l(n(), 1500) * decay(t, 90) * .8); },
  knock: s => { const o = glide(t => 96 + 120 * decay(t, 60)), n = noise(s), b = band(); return make(.24, t => o(t) * decay(t, 20) * .9 + b(n(), 780 + s % 3 * 120, 7) * decay(t, 46) * 1.4); },
  stamp: s => { const o = glide(t => 70 + 90 * decay(t, 50)), n = noise(s), l = low(); return make(.3, t => o(t) * decay(t, 16) + l(n(), 2600) * decay(t, 60) * .9); },
  whoosh: s => { const n = noise(s), b = band(); return make(.42, t => b(n(), 500 + 3200 * swell(t, .42, 2), 1.6) * swell(t, .42, 2) * .9); },
  slide: s => { const n = noise(s), b = band(), o = glide(t => 150 + 40 * t); return make(.34, t => b(n(), 900 + 1500 * t / .34, 1.4) * swell(t, .34, 1.4) * .55 + o(t) * decay(abs(t - .27), 60) * .4); },
  air: s => { const n = noise(s), l = low(), h = high(); return make(1.1, t => h(l(n(), 900 + 1700 * swell(t, 1.1)), 260) * swell(t, 1.1, 2) * 1.1); },
  flash: s => { const n = noise(s), l = low(), h = high(); return make(.75, t => h(l(n(), 5200 * decay(t, 3) + 500), 180) * (t < .22 ? (t / .22) ** 2 : decay(t - .22, 7)) * 1.1); },
  paper: s => { const n = noise(s), b = band(), h = high(), g = noise(s + 9); let k = 0; return make(.24, (t, i) => { if (i % 380 === 0) k = max(0, g()) ** 1.5; return h(b(n(), 2600 + 900 * sin(t * 60 + s), 1.1), 900) * (.25 + k) * swell(t, .24, .8) * 1.7; }); },
  snip: s => { const n = noise(s), b = band(); return make(.17, t => b(n(), 4600, 4) * (decay(t, 90) + (t > .08 ? decay(t - .08, 70) : 0)) * 1.5); },
  pencil: s => { const n = noise(s), b = band(); return make(.3, t => b(n(), 3300 + 700 * sin(t * 46), 2) * (.45 + .55 * abs(sin(t * 31 + s))) * swell(t, .3, .6) * .62); },
  brush: s => { const n = noise(s), b = band(), l = low(); return make(.5, t => (b(n(), 1300 + 900 * t, 1) * .6 + l(n(), 700) * .5) * swell(t, .5, 1.3) * (.7 + .3 * sin(t * 40))); },
  water: s => { const out = make(.6, () => 0); for (let k = 0; k < 5; k++) { const at = k * .07 + (s * (k + 3) % 7) * .008, f0 = 500 + (s * 37 + k * 211) % 900, o = glide(t => f0 * (1 + 2.4 * t)), d = make(.13, t => o(t) * decay(t, 32) * swell(t, .13, .4)); for (let i = 0; i < d.length; i++) if (at * SR + i < out.length) out[floor(at * SR) + i] += d[i] * .5; } return out; },
  string: s => { const n = noise(s), b = band(); return make(.55, t => b(n(), 700 + 1200 * t / .55, 9) * swell(t, .55, .7) * .9); },
  steps: s => { const n = noise(s), l = low(); return make(.11, t => l(n(), 640) * decay(t, 46) * 1.8 + tone(88, t) * decay(t, 50) * .6); },
  rise: s => { const o = glide(t => 180 * 2 ** (t / .9 * 1.6)), n = noise(s), b = band(); return make(.9, t => (o(t) * .34 + b(n(), 600 + 3400 * t, 3) * .4) * (t / .9) ** 1.6); },
  blocks: s => { const out = make(.6, () => 0); for (let k = 0; k < 8; k++) { const d = V.knock(s + k), at = floor(k * .06 * SR), g = .32 + .3 * sin(Math.PI * k / 7); for (let i = 0; i < d.length && at + i < out.length; i++) out[at + i] += d[i] * g; } return out; },
  chime: s => { const f = [659, 784, 988][s % 3]; return make(1.2, t => (tone(f, t) + .5 * tone(f * 2.01, t) + .25 * tone(f * 3.02, t)) * decay(t, 4.6) * .5); },
  glass: s => { const f = [1175, 1397, 1568][s % 3]; return make(1.6, t => (tone(f, t) * decay(t, 3.6) + .5 * tone(f * 2.76, t) * decay(t, 6) + .22 * tone(f * 5.4, t) * decay(t, 11)) * .34 * min(1, t / .006)); },
  shimmer: s => { const F = [1047, 1175, 1397, 1568, 1865, 2093]; return make(1.5, t => { let v = 0; for (let k = 0; k < 6; k++) { const q = t - k * .06; if (q > 0) v += tone(F[(k + s) % 6] * (1 + k * .0015), q) * decay(q, 4.4) * min(1, q / .01); } return v * .15; }); },
  // a plucked string: a burst of noise that keeps going round a short loop and gets duller each time
  pluck: s => { const f = [147, 165, 196, 220][s % 4], n = round(SR / f), q = new Float32Array(n), r = noise(s + 3), l = low(); for (let i = 0; i < n; i++) q[i] = l(r(), 4200); let k = 0; return make(1.3, () => { const j = (k + 1) % n, v = q[k]; q[k] = (q[k] + q[j]) * .4982; k = j; return v * 1.9; }); },
};
export const SOUNDS = Object.keys(V);
/** how loud each one sits next to the others */
const LEVEL = {thump: .8, knock: .62, stamp: .8, blocks: .6, whoosh: .5, slide: .5, air: .34, flash: .5, rise: .42, paper: .5, pencil: .34, brush: .46, type: .4, tick: .34, click: .42, blip: .42, jump: .42, coin: .42, power: .5, pop: .5, steps: .4, water: .42, string: .34, chime: .4, glass: .42, shimmer: .5, pluck: .6, snip: .4};
const WET = {glass: .5, shimmer: .55, chime: .45, air: .35, pluck: .3, stamp: .16, water: .3, flash: .3, rise: .25, knock: .1};

/** cues [{t, name, g}] and a length → stereo samples. wrap: what rings past the end comes back at the start (loops) */
export function mix(cues, dur, {wrap = false, gain = 1} = {}) {
  const n = round(dur * SR), L = new Float32Array(n), R = new Float32Array(n), send = new Float32Array(n), cache = new Map(), last = {};
  cues.forEach((q, k) => {
    if (!V[q.name] || (last[q.name] !== undefined && q.t - last[q.name] < .034)) return; last[q.name] = q.t; const seed = 1 + k % 7, id = q.name + seed; if (!cache.has(id)) { const v = V[q.name](seed); let top = 0; for (const x of v) top = max(top, abs(x)); for (let i = 0; i < v.length; i++) v[i] /= top || 1; cache.set(id, v); }
    const v = cache.get(id), at = round(q.t * SR), g = (q.g ?? 1) * (LEVEL[q.name] ?? .4) * gain * .95, pan = sin(k * 2.4) * .28, l = g * cos((pan + 1) * Math.PI / 4) * 1.3, r = g * sin((pan + 1) * Math.PI / 4) * 1.3, w = (WET[q.name] || .06) * g;
    for (let i = 0; i < v.length; i++) { let j = at + i; if (j >= n) { if (!wrap) break; j %= n; } L[j] += v[i] * l; R[j] += v[i] * r; send[j] += v[i] * w; }
  });
  // a small room: four combs a side, and two all-passes
  for (const [out, off] of [[L, 0], [R, 23]]) { const C = [1557, 1617, 1491, 1422].map(d => ({b: new Float32Array(round((d + off) * 1.6)), i: 0, y: 0})), A = [225, 556].map(d => ({b: new Float32Array(round((d + off) * 1.1)), i: 0})); for (let pass = wrap ? 0 : 1; pass < 2; pass++) for (let i = 0; i < n; i++) { let s = 0; for (const c of C) { const v = c.b[c.i]; c.y = v * .72 + c.y * .28; c.b[c.i] = send[i] + c.y * .8; c.i = (c.i + 1) % c.b.length; s += v; } for (const a of A) { const v = a.b[a.i], x = s; a.b[a.i] = x + v * .5; s = v - x * .5; a.i = (a.i + 1) % a.b.length; } if (pass) out[i] += s * .3; } }
  let top = 0; for (let i = 0; i < n; i++) { L[i] = tanh(L[i] * 1.1); R[i] = tanh(R[i] * 1.1); top = max(top, abs(L[i]), abs(R[i])); } const k = top > .84 ? .84 / top : 1; for (let i = 0; i < n; i++) { L[i] *= k; R[i] *= k; } return {L, R, peak: top * k};
}
/** 16-bit stereo WAV */
export function writeWav(file, {L, R}) { const n = L.length, b = Buffer.alloc(44 + n * 4), s = x => round(max(-1, min(1, x)) * 32767); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) { b.writeInt16LE(s(L[i]), 44 + i * 4); b.writeInt16LE(s(R[i]), 46 + i * 4); } writeFileSync(file, b); }
