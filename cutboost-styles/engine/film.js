// CutBoost Styles: from a plan (what is said) to frames. A style only answers "how does it look": it gives a ground, a few
// hands (say, pic, fig, tag, plate, link) and a cut. The nine scene kinds below are built from those hands, and a style may
// replace any of them with its own.
(() => {
  'use strict';
  const CB = globalThis.CB, {clamp, mix, seg, E} = CB, {min, max, floor, round, abs} = Math;
  CB.sizes = {'9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080], '4:5': [1080, 1350]};
  CB.kinds = {
    title: {ar: 'عنوان', needs: ['text'], also: ['sub', 'icon', 'image']}, words: {ar: 'كلمات متتابعة', needs: ['text'], also: []},
    picture: {ar: 'صورة', needs: ['icon|image'], also: ['text', 'sub']}, list: {ar: 'نقاط', needs: ['items'], also: ['text']},
    number: {ar: 'رقم', needs: ['value'], also: ['text', 'icon', 'sub']}, compare: {ar: 'مقارنة', needs: ['a', 'b'], also: ['text']},
    quote: {ar: 'اقتباس', needs: ['text'], also: ['by']}, steps: {ar: 'مراحل', needs: ['items'], also: ['text']}, end: {ar: 'ختام', needs: ['text'], also: ['sub', 'icon', 'image']},
  };
  CB.style = (id, def) => { CB.styles[id] = {id, n: CB.order.length + 1, cut: .5, lead: .3, fonts: ['plex'], blur: 1, step: 0, pace: 1, ...def}; CB.order.push(id); };
  CB.items = l => (l || []).map(i => typeof i === 'string' ? {text: i} : i);
  /** words that follow one another: the bar | decides, otherwise short neighbours travel together */
  CB.beats = text => { if (text.includes('|')) return text.split('|').map(s => s.trim()).filter(Boolean); const ws = text.replace(/\\n|\n/g, ' ').split(/\s+/).filter(Boolean), out = []; for (const w of ws) { const l = out[out.length - 1]; if (l && (l + w).replace(/\*/g, '').length < 7 && !l.includes(' ')) out[out.length - 1] = l + ' ' + w; else out.push(w); } return out; };
  const said = d => [d.text, d.sub, d.by, d.value, d.a?.text, d.b?.text, d.a?.label, d.b?.label, ...CB.items(d.items).flatMap(i => [i.text, i.sub])].filter(Boolean).reduce((n, t) => n + CB.count(t), 0);
  CB.autoDur = (d, pace = 1) => { const w = said(d), k = CB.items(d.items).length; if (d.type === 'words') return max(1.6, CB.beats(d.text).length * .52 * pace + .9); return round(clamp(1.7 + w * .27 + k * .28 + (d.type === 'compare' ? .8 : 0) + (d.type === 'number' ? .7 : 0), 2.4, 9) * 10) / 10; };

  /**
   * A film written as plain lines: every line is one scene. [icon] or [photo.jpg] adds a picture, " / " adds a second line.
   * a | b | c words · title: a، b، c list · +10 text number · a مقابل b compare · a > b > c steps · «text» - name quote · the last line ends it
   */
  CB.script = text => {
    const cut = (s, re) => s.split(re).map(x => x.trim()).filter(Boolean), art = s => { let pic = {}; s = s.replace(/\[([^\]]+)\]/g, (_, n) => { n = n.trim(); if (/\.(png|jpe?g|webp|gif|avif|svg)$/i.test(n)) pic.image = n; else pic.icon = n; return ' '; }).replace(/\s+/g, ' ').trim(); return [s, pic]; };
    const item = s => { const [t, p] = art(s); return {...p, text: t}; }, side = s => { const [t, p] = art(s), m = t.match(/^([^:：]{1,18})[:：]\s*(.+)$/); return m ? {label: m[1].trim(), text: m[2], ...p} : {text: t, ...p}; };
    const lines = String(text).split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));
    return lines.map((line, i) => {
      if (/\s\|\s/.test(line)) return {type: 'words', text: art(line)[0]};
      const vs = cut(line, /\s(?:مقابل|vs\.?|VS)\s/); if (vs.length === 2) return {type: 'compare', a: side(vs[0]), b: side(vs[1])};
      const q = line.match(/^[«"“](.+?)[»"”]\s*(?:[-–—]\s*(.+))?$/); if (q) return {type: 'quote', text: q[1].trim(), ...(q[2] ? {by: q[2].trim()} : {})};
      const head = line.match(/^([^:：]{1,40})[:：]\s+(.+)$/), body = head ? head[2] : line, st = cut(body, /\s(?:>|→|←|<)\s/); if (st.length > 1) return {type: 'steps', ...(head ? {text: head[1].trim()} : {}), items: st.map(item)};
      if (head) { const it = cut(head[2], /[،,؛;]/); if (it.length > 1) return {type: 'list', text: head[1].trim(), items: it.map(item)}; }
      const [bare, pic] = art(line), [main, ...rest] = bare.split(/\s+\/\s+/), sub = rest.join(' '), n = main.match(/^([+\-−$€£]?[\d\u0660-\u0669][\d\u0660-\u0669.,٬٫]*\s?[%٪xX$€+]?[KMk]?)\s+(\D.*)$/); if (n) return {type: 'number', value: n[1].trim(), text: n[2], ...(sub ? {sub} : {}), ...pic};
      if (!main) return {type: 'picture', ...pic}; return {type: i === lines.length - 1 && i ? 'end' : 'title', text: main, ...(sub ? {sub} : {}), ...pic};
    });
  };

  /** counting: keeps the sign, the thousands mark and the digits the user typed (123 or ١٢٣) */
  CB.counter = value => {
    const s = String(value), ar = /[\u0660-\u0669]/.test(s), west = s.replace(/[\u0660-\u0669]/g, ch => ch.charCodeAt(0) - 0x660), m = west.match(/\d[\d,.]*/); if (!m) return () => s;
    const dec = (m[0].match(/\.(\d+)$/) || [, ''])[1].length, group = m[0].includes(','), end = +m[0].replace(/,/g, ''), pre = west.slice(0, m.index), post = west.slice(m.index + m[0].length);
    return p => { if (p >= 1) return s; let n = (end * p).toFixed(dec); if (group) n = n.replace(/\B(?=(\d{3})+(?!\d))/g, ','); const t = pre + n + post; return ar ? t.replace(/\d/g, d => String.fromCharCode(0x660 + +d)) : t; };
  };

  /** plan → {dur, draw(ctx, seconds), cues()} */
  CB.film = plan => {
    const S = CB.styles[plan.style]; if (!S) throw Error(`no style called "${plan.style}"`);
    const [W, H] = plan.W ? [plan.W, plan.H] : CB.sizes[plan.size || '9:16'], fps = plan.fps || 30, u = min(W, H) / 1080, port = H > W * 1.12, speed = +plan.speed || 1;
    const look = plan.look && S.looks[plan.look] ? plan.look : Object.keys(S.looks)[0], p = {...S.looks[look].p, ...(plan.colors || {})}, all = JSON.stringify(plan.scenes), rtl = plan.rtl ?? CB.isAr(all), cut = plan.scenes.length > 1 || plan.loop ? S.cut / speed : 0;
    let clock = 0; const scenes = plan.scenes.map((d, i) => { const dur = (+d.dur || CB.autoDur(d, S.pace) / speed), r = {d, i, at: clock, dur}; clock += dur; return r; }), dur = clock;
    const box = port ? {x: W * .095, y: H * .125, w: W * .81, h: H * .665} : W > H * 1.12 ? {x: W * .075, y: H * .1, w: W * .85, h: H * .8} : {x: W * .08, y: H * .09, w: W * .84, h: H * .82}; box.cx = box.x + box.w / 2; box.cy = box.y + box.h / 2;
    let cueList = null; const stepped = t => S.step ? floor(t * S.step + 1e-4) / S.step : t;

    function ctx(c, r, t, T) {
      const s = {c, W, H, u, port, wide: W > H * 1.12, T, t, d: r.d, i: r.i, n: scenes.length, dur: r.dur, q: clamp(t / r.dur), p, S, rtl, dir: rtl ? -1 : 1, fps, film: {scenes, dur, plan, look}, font: plan.font || S.fonts[0], boil: floor(T * (S.boil || 8) + 1e-4) % 6};
      s.box = S.room ? S.room(box, s) : box; const bx = s.box;
      s.at = (t0, d = .5, e = 'out') => E[e](seg(t, t0, t0 + d)); s.cue = (at, name, g = 1) => { if (cueList && at >= -.01 && at < r.dur + .2) cueList.set([r.i, at.toFixed(2), name].join(), {t: r.start + at, name, g}); };
      s.L = (text, o = {}) => CB.layout(text, {font: s.font, size: 150 * u, maxW: bx.w, ...o});
      /** art and words: stacked in a tall frame, side by side in a wide one (words on the reading side) */
      s.duo = (k = .48, gap = .05) => { if (!s.wide) { const h = bx.h * k; return {art: {cx: bx.cx, cy: bx.y + h / 2, w: bx.w, h}, txt: {cx: bx.cx, cy: bx.y + h + bx.h * gap + (bx.h * (1 - k - gap)) / 2, w: bx.w, h: bx.h * (1 - k - gap)}}; } const w = bx.w * .42, g = bx.w * .05, tw = bx.w - w - g, a = rtl ? bx.x + w / 2 : bx.x + bx.w - w / 2, x = rtl ? bx.x + w + g + tw / 2 : bx.x + tw / 2; return {art: {cx: a, cy: bx.cy, w, h: bx.h}, txt: {cx: x, cy: bx.cy, w: tw, h: bx.h}}; };
      for (const k of ['say', 'pic', 'fig', 'tag', 'plate', 'link', 'badge']) s[k] = (...a) => S[k](s, ...a);
      return s;
    }
    const scene = (c, r, T) => {
      r.start = r.i ? r.at - cut / 2 + S.lead / speed * (cut ? 1 : 0) : 0; const t = stepped((T - r.start) * 1), s = ctx(c, r, t, stepped(T));
      c.save(); if (S.ground) S.ground(s); (S.scenes?.[r.d.type] || BASE[r.d.type])(s); if (S.over) S.over(s); c.restore();
    };
    function frame(c, T) {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); let i = scenes.length - 1; while (i > 0 && T < scenes[i].at) i--;
      const r = scenes[i], end = r.at + r.dur, next = scenes[i + 1] || (plan.loop ? scenes[0] : null), prev = i ? scenes[i - 1] : null; let a, b, q;
      if (cut && next && T >= end - cut / 2) { a = r; b = next; q = (T - end + cut / 2) / cut; } else if (cut && prev && T < r.at + cut / 2) { a = prev; b = r; q = (T - r.at + cut / 2) / cut; }
      if (a) {
        // the last cut of a loop ends exactly on the first frame of the film
        const wrap = b.i === 0 && a.i > 0; if (wrap) q = clamp((T - dur + cut) / cut); if (wrap && T < dur - cut) scene(c, a, T);
        else S.join(ctx(c, a, stepped(T - (a.start || 0)), stepped(T)), S.step ? floor(q * cut * S.step + .5) / max(1, round(cut * S.step)) : q, x => scene(x || c, a, T), x => scene(x || c, b, wrap ? 0 : T), {a: a.d, b: b.d, wrap});
      } else if (plan.loop && T >= dur - cut) S.join(ctx(c, r, stepped(T - r.start), stepped(T)), clamp((T - dur + cut) / cut), x => scene(x || c, r, T), x => scene(x || c, scenes[0], 0), {a: r.d, b: scenes[0].d, wrap: true});
      else scene(c, r, T);
      if (S.lens) S.lens(ctx(c, r, stepped(T - (r.start || 0)), stepped(T))); if (plan.mark) signature(c); c.restore();
    }
    // the user's own small signature, when the plan asks for one
    function signature(c) { c.save(); c.globalCompositeOperation = 'difference'; c.globalAlpha = .8; CB.label(c, plan.mark, W / 2, port ? H * .845 : H - 34 * u, {size: 30 * u, color: '#ffffff'}); c.restore(); }
    let sum, one, held = -1;
    return {
      dur, scenes, W, H, fps, S, look, cut, p,
      draw(c, T, blur = plan.blur ?? S.blur) {
        if (S.step) { const k = floor(T * S.step + 1e-4); if (!one) one = CB.canvas(W, H); if (k !== held) { frame(one.getContext('2d'), T); held = k; } c.drawImage(one, 0, 0); return; }
        const n = max(1, blur | 0); if (n === 1) return frame(c, T);
        if (!sum) { sum = CB.canvas(W, H); sum.getContext('2d', {colorType: 'float16', pixelFormat: 'float16'}); one = CB.canvas(W, H); } const x = sum.getContext('2d'), o = one.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 / n;
        for (let i = 0; i < n; i++) { frame(o, clamp(T + ((i + .5) / n - .5) * .5 / fps, 0, dur)); x.drawImage(one, 0, 0); } c.drawImage(sum, 0, 0);
      },
      /** what is heard, in seconds: collected by running each scene once with the pen on scrap paper */
      cues() { cueList = new Map(); const cv = CB.canvas(W, H), c = cv.getContext('2d'); for (const r of scenes) scene(c, r, r.at + r.dur - .02); const out = [...cueList.values()]; cueList = null; if (cut && S.cutCue) for (let i = 1; i < scenes.length + (plan.loop ? 1 : 0); i++) out.push({t: max(0, (i < scenes.length ? scenes[i].at - cut / 2 : dur - cut) + (S.cutCueAt || 0)), name: S.cutCue, g: 1}); cv.width = cv.height = 0; return out.filter(x => x.t < dur).sort((a, b) => a.t - b.t); },
      free() { for (const x of [sum, one]) if (x) x.width = x.height = 0; sum = one = null; },
    };
  };
  CB.loadPictures = async plan => { const get = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('this picture could not be opened: ' + src)); i.src = src; }); for (const d of plan.scenes) for (const o of [d, d.a, d.b, ...CB.items(d.items)]) if (o?.image && !o.img) o.img = await get(o.image); return plan; };

  /* ---------- the nine scenes, built from the style's hands ---------- */
  const what = o => o.img || o.icon || null, below = (s, y) => y + 26 * s.u;
  const BASE = CB.base = {
    title(s) {
      const {d, u, box} = s, w = what(d); if (w) { const {art, txt} = s.duo(); s.pic(w, art.cx, art.cy, min(art.w, art.h) * .86, .05); const e = s.say(d.text, txt.cx, txt.cy - (d.sub ? txt.h * .13 : 0), txt.w, txt.h * (d.sub ? .68 : .92), {t: .3}); if (d.sub) s.say(d.sub, txt.cx, txt.cy + txt.h * .38, txt.w, txt.h * .22, {t: e, role: 'sub'}); return; }
      const e = s.say(d.text, box.cx, box.cy - (d.sub ? box.h * .07 : 0), box.w, box.h * .56, {t: .08, role: 'big'}); if (d.sub) s.say(d.sub, box.cx, box.cy + box.h * .3, box.w * .92, box.h * .14, {t: e, role: 'sub'});
    },
    words(s) { const {d, box} = s, b = CB.beats(d.text), k = (s.dur - .5) / b.length, i = clamp(floor(s.t / k), 0, b.length - 1); b.forEach((_, j) => s.cue(j * k, 'pop', .7)); const t = s.t; s.t = t - i * k; s.say(b[i], box.cx, box.cy, box.w, box.h * .5, {t: 0, role: 'big', seed: i, quick: true}); s.t = t; },
    picture(s) { const {d, box} = s, {art, txt} = s.duo(d.text ? .68 : 1, d.text ? .04 : 0); s.pic(what(d), art.cx, art.cy, min(art.w, art.h) * .96, .05, {large: true, w: art.w, h: art.h}); if (d.text) { const e = s.say(d.text, txt.cx, txt.cy - (d.sub ? txt.h * .16 : 0), txt.w, txt.h * (d.sub ? .6 : .9), {t: .45}); if (d.sub) s.say(d.sub, txt.cx, txt.cy + txt.h * .36, txt.w, txt.h * .24, {t: e, role: 'sub'}); } },
    list(s) {
      const {d, u, box} = s, it = CB.items(d.items), top = d.text ? box.h * (s.wide ? .24 : .2) : 0; if (d.text) s.say(d.text, box.cx, box.y + top * .4, box.w, top * .8, {t: .05}); const area = box.h - top, cols = s.wide && it.length > 3 ? 2 : 1, rows = Math.ceil(it.length / cols), gap = 26 * u, h = min((area - gap * (rows - 1)) / rows, 250 * u), w = (box.w - gap * (cols - 1)) / cols, y0 = box.y + top + (area - h * rows - gap * (rows - 1)) / 2, step = clamp((s.dur - 1.5) / it.length, .28, .75);
      it.forEach((o, i) => { const cx = cols === 1 ? box.cx : s.rtl === (i % 2 === 0) ? box.x + box.w - w / 2 : box.x + w / 2, cy = y0 + floor(i / cols) * (h + gap) + h / 2, t = .4 + i * step, k = min(h * .72, w * .24), side = s.dir * -1; s.plate(cx - w / 2, cy - h / 2, w, h, t, {i, n: it.length}); const px = cx + side * (w / 2 - k * .5 - h * .16); if (what(o)) s.pic(what(o), px, cy, k, t + .1, {small: true, i}); else s.badge(String(i + 1), px, cy, k * .8, t + .1, {i}); const tw = w - k - h * .52; s.say(o.text, px - side * (k / 2 + h * .16 + tw / 2), cy, tw, h * .76, {t: t + .16, role: 'item', align: 'start', i}); });
    },
    number(s) {
      const {d, box} = s, w = what(d), e = 1.2; if (w && s.wide) { const {art, txt} = s.duo(); s.pic(w, art.cx, art.cy, min(art.w, art.h) * .84, .05, {w: art.w, h: art.h}); s.fig(d.value, txt.cx, txt.cy - txt.h * (d.text ? .14 : 0), txt.w, txt.h * .42, .2); if (d.text) s.say(d.text, txt.cx, txt.cy + txt.h * .24, txt.w, txt.h * .2, {t: .55}); if (d.sub) s.say(d.sub, txt.cx, txt.cy + txt.h * .43, txt.w, txt.h * .11, {t: e, role: 'sub'}); return; }
      const y = w ? box.y + box.h * .56 : box.cy - box.h * .08; if (w) s.pic(w, box.cx, box.y + box.h * .2, min(box.w, box.h) * .4, .05); s.fig(d.value, box.cx, y, box.w, box.h * (w ? .3 : .36), .2); if (d.text) s.say(d.text, box.cx, y + box.h * (w ? .25 : .3), box.w * .9, box.h * .16, {t: .55}); if (d.sub) s.say(d.sub, box.cx, y + box.h * (w ? .385 : .455), box.w * .9, box.h * .08, {t: e, role: 'sub'});
    },
    compare(s) {
      const {d, u, box} = s, top = d.text ? box.h * .17 : 0; if (d.text) s.say(d.text, box.cx, box.y + top * .4, box.w, top * .8, {t: .05}); const area = {x: box.x, y: box.y + top, w: box.w, h: box.h - top}, side = s.wide || !s.port || area.h < 700 * u, g = 34 * u;
      [d.a, d.b].forEach((o, k) => { const t = .25 + k * min(1.1, s.dur * .28), w = side ? (area.w - g) / 2 : area.w, h = side ? area.h : (area.h - g) / 2, x = side ? (s.rtl === (k === 0) ? area.x + w + g : area.x) : area.x, y = side ? area.y : area.y + k * (h + g), cx = x + w / 2; s.plate(x, y, w, h, t, {i: k, n: 2, tone: k ? 'good' : 'bad'}); const m = what(o); if (side) { if (o.label) s.tag(o.label, cx, y + h * .13, t + .12, {tone: k ? 'good' : 'bad'}); if (m) s.pic(m, cx, y + h * .43, min(w * .56, h * .42), t + .1, {tone: k ? 'good' : 'bad'}); s.say(o.text, cx, y + h * (m ? .8 : .55), w * .84, h * (m ? .26 : .5), {t: t + .3, role: 'item', on: 'plate', i: k}); } else { const ps = min(h * .62, w * .34), px = cx - s.dir * (w / 2 - ps / 2 - w * .06), tw = w - ps - w * .2, tx = px + s.dir * (ps / 2 + w * .05 + tw / 2); if (m) s.pic(m, px, y + h * .54, ps, t + .1, {tone: k ? 'good' : 'bad'}); if (o.label) s.tag(o.label, m ? tx : cx, y + h * .2, t + .12, {tone: k ? 'good' : 'bad'}); s.say(o.text, m ? tx : cx, y + h * (o.label ? .6 : .5), m ? tw : w * .84, h * .52, {t: t + .3, role: 'item', on: 'plate', i: k}); } });
    },
    quote(s) { const {d, box} = s, e = s.say(d.text, box.cx, box.cy - box.h * .03, box.w * .96, box.h * .56, {t: .2, role: 'quote'}); if (d.by) s.tag(d.by, box.cx, box.cy + box.h * .37, e, {}); },
    steps(s) {
      const {d, u, box} = s, it = CB.items(d.items), top = d.text ? box.h * .18 : 0, n = it.length; if (d.text) s.say(d.text, box.cx, box.y + top * .42, box.w, top * .8, {t: .05}); const a = {y: box.y + top + box.h * .02, h: box.h - top - box.h * .04}, step = clamp((s.dur - 1.2) / n, .4, 1.1);
      const at = s.wide ? it.map((_, i) => { const f = (i + .5) / n; return [s.rtl ? box.x + box.w * (1 - f) : box.x + box.w * f, a.y + a.h * (.4 + (i % 2 ? .07 : -.07))]; }) : it.map((_, i) => [box.cx + s.dir * box.w * (i % 2 ? .27 : -.27), a.y + a.h * (n === 1 ? .5 : (i + .5) / n)]), r = s.wide ? min(a.h * .36, box.w / n * .62) : min(a.h / n * .8, box.w * .3);
      s.link(at, .3, step * (n - 1) + .3, {r}); it.forEach((o, i) => { const t = .35 + i * step, [x, y] = at[i]; if (what(o)) s.pic(what(o), x, y, r * .9, t, {small: true, i, plate: true}); else s.badge(String(i + 1), x, y, r * .62, t, {i}); if (s.wide) s.say(o.text, x, y + r * .5 + a.h * .15, box.w / n * .92, a.h * .22, {t: t + .15, role: 'item', i}); else { const w = box.w - r - 30 * u, side = i % 2 ? -1 : 1; s.say(o.text, x + s.dir * side * (r * .5 + 24 * u + w / 2) * 1, y, w * .92, r * .82, {t: t + .15, role: 'item', align: side > 0 ? 'start' : 'end', i}); } });
    },
    end(s) {
      const {d, box} = s, w = what(d); if (w && s.wide) { const {art, txt} = s.duo(); s.pic(w, art.cx, art.cy, min(art.w, art.h) * .84, .05, {w: art.w, h: art.h}); const e = s.say(d.text, txt.cx, txt.cy - (d.sub ? txt.h * .13 : 0), txt.w, txt.h * .5, {t: .15, role: 'big'}); if (d.sub) s.tag(d.sub, txt.cx, txt.cy + txt.h * .32, e, {button: true, w: txt.w}); return; }
      if (w) s.pic(w, box.cx, box.y + box.h * .24, min(box.w, box.h) * .44, .05); const y = w ? box.y + box.h * .6 : box.cy - box.h * .08, e = s.say(d.text, box.cx, y, box.w, box.h * (w ? .26 : .42), {t: .15, role: 'big'}); if (d.sub) s.tag(d.sub, box.cx, w ? box.y + box.h * .87 : box.cy + box.h * .28, e, {button: true});
    },
  };

  /** the usual size of each kind of line, before it is fitted to its box */
  CB.roleSize = {big: 290, title: 200, sub: 72, item: 104, quote: 150};
  /** per-word helper for say(): draws each word through fn(word, progress, layout) and returns when the line has landed */
  CB.speak = (s, text, cx, cy, w, h, o, {font, gap = .09, d = .45, lead, scale = 1, minGap = .03, space}, fn) => {
    const role = o.role || 'title', L = s.L(text, {font: font || s.font, size: CB.roleSize[role] * s.u * scale * (o.k || 1), maxW: w, maxH: h, align: o.align, leading: lead, space}), n = L.words.length, g = o.quick ? .02 : max(minGap, min(gap, 1.1 / n)); const x0 = o.align === 'start' ? cx - s.dir * w / 2 : o.align === 'end' ? cx + s.dir * w / 2 : cx;
    // start and end are the reading edges, so an English line inside an Arabic film still hangs from the right place
    const fix = o.align && L.rtl !== s.rtl ? (o.align === 'start' ? (s.rtl ? -L.w : 0) - (L.rtl ? -L.w : 0) : (s.rtl ? 0 : -L.w) - (L.rtl ? 0 : -L.w)) : 0;
    s.c.save(); s.c.translate(x0 + fix, cy); for (const wd of L.words) fn(wd, seg(s.t, o.t + wd.i * g, o.t + wd.i * g + d), L, o.t + wd.i * g); s.c.restore(); return o.t + n * g + d * .8;
  };
})();
