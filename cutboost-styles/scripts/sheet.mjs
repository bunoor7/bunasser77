#!/usr/bin/env node
// Moments of a film on one picture, to judge it without watching it.
// node scripts/sheet.mjs plan.json [--style paper] [--styles a,b | --styles all] [--looks] [--times 0.5,2,3.4 | --at .3,.8] [--size 9:16] [--cols 9] [--zoom .25] [--out out/sheet.jpg]
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {args, openBrowser, serve} from './lib.mjs';
import {CB, readPlan} from './plan.mjs';
const o = args(process.argv.slice(2));
if (!o._[0]) { console.error('✗ give it a plan file: node scripts/sheet.mjs film.json'); process.exit(1); }
const ids = String(o.styles || o.style || '').split(',').filter(Boolean), assets = [], one = (style, look) => readPlan(o._[0], {...(style ? {style} : {}), ...(look ? {look} : {}), ...(o.size ? {size: o.size} : {})}, assets).plan;
const plans = (ids[0] === 'all' ? CB.order : ids.length ? ids : [null]).flatMap(style => { if (!o.looks) return [one(style, o.look)]; const p = one(style); return Object.keys(CB.styles[p.style].looks).map(look => one(style, look)); });
if (o.scenes) for (const p of plans) p.scenes = String(o.scenes).split(',').map(i => p.scenes[i - 1]).filter(Boolean);
const b = await openBrowser(), s = await serve(() => {}, assets);
try {
  for (const p of plans) for (const d of p.scenes) for (const x of [d, d.a, d.b, ...(d.items || [])]) if (x?.image) x.image = s.base + '/' + x.image;
  const page = await b.page(s.base + '/engine/page.html');
  const url = await page.run(`sheet(${JSON.stringify({plans, times: o.times ? String(o.times).split(',').map(Number) : null, at: o.at ? String(o.at).split(',').map(Number) : null, cols: +o.cols || 0, zoom: +(o.zoom || .25)})})`);
  const file = resolve(String(o.out || 'out/sheet.jpg')); mkdirSync(dirname(file), {recursive: true}); writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); console.log(file);
} catch (e) { console.error('✗ ' + (e.message || e)); process.exitCode = 1; } finally { s.close(); await b.close(); }
