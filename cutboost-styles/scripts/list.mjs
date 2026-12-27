#!/usr/bin/env node
// node scripts/list.mjs [words]        styles and looks, filtered by any Arabic or English word
// node scripts/list.mjs icons [word]   the built-in pictures · node scripts/list.mjs scenes   how to write each scene
// --json for machines · --write rebuilds references/styles.md and references/pictures.md
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {args, loadEngine, ROOT} from './lib.mjs';
const o = args(process.argv.slice(2)), CB = loadEngine(), S = CB.order.map(id => CB.styles[id]), I = Object.values(CB.icons), [what, ...rest] = o._, q = (['icons', 'scenes'].includes(what) ? rest : o._).join(' ').toLowerCase();
if (o.write) {
  const md = ['# The ten styles · الستايلات العشرة', '', 'What each one looks like, what it suits and how to write for it. The live version is `guide.html`. Use the id with `--style`, the look with `--look`, and any colour name with `"colors"` in a plan.', ''];
  for (const s of S) { const a = CB.about[s.id]; md.push(`## ${s.n}. ${s.en} · ${s.ar} · \`${s.id}\``, '', `${a.lookEn}.`, '', `${a.look}.`, '', '| | |', '|---|---|', `| **Best for** · الأنسب لـ | ${a.useEn}<br>${a.use} |`, `| **Writing for it** · طريقة الكتابة له | ${a.tipEn}.<br>${a.tip}. |`, `| **Looks** · الألوان الجاهزة | ${Object.entries(s.looks).map(([k, l]) => `\`${k}\` ${l.en} · ${l.ar}`).join('<br>')} |`, `| **Your own colours** · ألوانك | ${Object.entries(a.keys).map(([k, [ar, en]]) => `\`${k}\` ${en} · ${ar}`).join('<br>')} |`, ''); }
  writeFileSync(join(ROOT, 'references/styles.md'), md.join('\n'));
  writeFileSync(join(ROOT, 'references/pictures.md'), ['# The built-in pictures · الصور الجاهزة', '', `${I.length} pictures, drawn for this skill. Every style repaints them in its own material. Write the name or any of the words, in Arabic or English: \`[bulb]\`, \`[لمبة]\`, \`[فكرة]\`.`, '', '| Name | الاسم | Also answers to · كلمات أخرى |', '|---|---|---|', ...I.map(i => `| \`${i.id}\` | ${i.ar} | ${i.words} |`), ''].join('\n')); console.log('references/styles.md\nreferences/pictures.md'); process.exit();
}
if (what === 'icons') { const L = I.filter(i => !q || [i.id, i.ar, i.words].some(s => s.toLowerCase().includes(q))); if (o.json) console.log(JSON.stringify(L.map(({id, ar, words}) => ({id, ar, words})), null, 1)); else { for (const i of L) console.log(`${i.id.padEnd(10)} ${i.ar} · ${i.words}`); console.log(`${L.length} pictures`); } }
else if (what === 'scenes') for (const [id, ar, en, exAr, exEn, how, howEn] of CB.scenesAbout) console.log(`${id.padEnd(8)} ${en} · ${ar}: ${howEn}. ${how}\n         ${exEn}\n         ${exAr}`);
else { const L = S.filter(s => !q || [s.id, s.ar, s.en, ...Object.values(CB.about[s.id]).filter(v => typeof v === 'string')].some(x => x.toLowerCase().includes(q))); if (o.json) console.log(JSON.stringify(L.map(s => ({id: s.id, n: s.n, en: s.en, ar: s.ar, looks: Object.keys(s.looks), colors: Object.keys(CB.about[s.id].keys), look: CB.about[s.id].lookEn, best: CB.about[s.id].useEn})), null, 1)); else { for (const s of L) console.log(`${String(s.n).padStart(2)}  ${s.id.padEnd(8)} ${s.en} · ${s.ar}: ${CB.about[s.id].useEn}\n              looks: ${Object.keys(s.looks).join(' ')} · colours: ${Object.keys(CB.about[s.id].keys).join(' ')}`); console.log(`${L.length} styles`); } }
