// Reads a plan, checks every field and says in plain words what is wrong and how to fix it.
import {existsSync, readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {loadEngine} from './lib.mjs';

export const CB = loadEngine();
export class PlanError extends Error {}
const near = (q, list) => { q = String(q).toLowerCase(); return list.filter(x => x.toLowerCase().includes(q.slice(0, 3)) || q.includes(x.toLowerCase())).slice(0, 6); };

/** file (or plan object) + overrides → {plan, notes}. Local pictures are pushed to `assets` and referred to as asset/N */
export function readPlan(file, over = {}, assets = []) {
  let j, base = process.cwd();
  if (typeof file === 'string') { if (!existsSync(file)) throw new PlanError('no such plan: ' + file); base = dirname(resolve(file)); const raw = readFileSync(file, 'utf8').replace(/^\uFEFF/, ''); if (/\.(txt|md)$/i.test(file)) j = {scenes: CB.script(raw)}; else try { j = JSON.parse(raw); } catch (e) { throw new PlanError(`the plan is not valid JSON: ${e.message}`); } } else j = structuredClone(file);
  if (Array.isArray(j)) j = {scenes: j}; const plan = {...j, ...over}, notes = [], bad = [];
  if (!plan.style) bad.push(`choose a style with --style, or "style" in the plan. Styles: ${CB.order.join(' ')}`); else if (!CB.styles[plan.style]) bad.push(`no style called "${plan.style}". Styles: ${CB.order.join(' ')}`);
  const S = CB.styles[plan.style]; if (S && plan.look && !S.looks[plan.look]) bad.push(`"${plan.style}" has no look "${plan.look}". Looks: ${Object.keys(S.looks).join(' ')}`);
  const dims = String(plan.size || '9:16').match(/^(\d+)x(\d+)$/); if (dims) { plan.W = +dims[1] & ~1; plan.H = +dims[2] & ~1; delete plan.size; } else if (!CB.sizes[plan.size || '9:16']) bad.push(`unknown size "${plan.size}". Use ${Object.keys(CB.sizes).join(' ')} or 1200x628`);
  for (const [k, v] of Object.entries(plan.colors || {})) { if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) bad.push(`colors.${k} must be a hex colour like "#C6FF3D"`); if (S && !(k in Object.values(S.looks)[0].p)) bad.push(`"${plan.style}" has no colour called "${k}". It has: ${Object.keys(Object.values(S.looks)[0].p).join(' ')}`); }
  if (!Array.isArray(plan.scenes) || !plan.scenes.length) bad.push('"scenes" is empty');
  (plan.scenes || []).forEach((d, i) => {
    const at = `scene ${i + 1}`, kind = CB.kinds[d.type]; if (!kind) { bad.push(`${at}: unknown type "${d.type}". Types: ${Object.keys(CB.kinds).join(' ')}`); return; }
    for (const k of kind.needs) if (!k.split('|').some(x => d[x] !== undefined && d[x] !== '')) bad.push(`${at} (${d.type}): needs ${k.replace('|', ' or ')}`);
    if (d.dur !== undefined && !(+d.dur >= .8)) bad.push(`${at}: "dur" is in seconds and must be 0.8 or more`);
    if (d.items) { d.items = CB.items(d.items); if (d.items.length < 2 || d.items.length > 6) bad.push(`${at}: give it 2 to 6 items, it has ${d.items.length}`); if (d.type === 'steps' && d.items.length > 5) notes.push(`${at}: more than 5 steps get small, split it in two`); }
    for (const [n, x] of [['', d], [' a', d.a], [' b', d.b], ...(d.items || []).map((x, k) => [` item ${k + 1}`, x])]) {
      if (!x) continue; if (typeof x !== 'object') { bad.push(`${at}${n}: write it as {"text": "...", "icon": "..."}`); continue; }
      if (n && !x.text) bad.push(`${at}${n}: needs text`);
      if (x.icon) { const id = CB.findIcon(x.icon); if (id) x.icon = id; else bad.push(`${at}${n}: no picture called "${x.icon}".${near(x.icon, Object.keys(CB.icons)).length ? ' Close: ' + near(x.icon, Object.keys(CB.icons)).join(' ') : ''} (node scripts/list.mjs icons)`); }
      if (x.image) { const f = resolve(base, x.image); if (!existsSync(f)) bad.push(`${at}${n}: this picture is not there: ${x.image}`); else { x.image = 'asset/' + assets.length; assets.push(f); } }
    }
    // reading time: about a third of a second a word, plus the entrance
    if (d.dur && +d.dur < CB.autoDur(d) * .6) notes.push(`${at}: ${d.dur} s is short for its words, ${CB.autoDur(d)} s is comfortable`);
    const words = CB.count(d.text || ''); if (['title', 'end'].includes(d.type) && words > 9) notes.push(`${at}: ${words} words is a lot for one screen, 2 to 6 land better`);
  });
  for (const k of ['music', 'voice']) if (plan[k]) { const f = resolve(base, plan[k]); if (!existsSync(f)) bad.push(`"${k}" is not there: ${plan[k]}`); else plan[k] = f; }
  if (bad.length) throw new PlanError(bad.join('\n  ')); return {plan, notes};
}
