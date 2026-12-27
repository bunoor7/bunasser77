#!/usr/bin/env node
// CutBoost Styles: a plan in, a finished video out.
import {spawn, spawnSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, rmSync, statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {basename, extname, join, resolve} from 'node:path';
import {args, openBrowser, serve} from './lib.mjs';
import {CB, PlanError, readPlan} from './plan.mjs';
import {mix, writeWav} from './sound.mjs';

const HELP = `CutBoost Styles
  node scripts/render.mjs film.txt --style paper          a film written as lines, one scene a line
  node scripts/render.mjs film.json                       a plan with every detail
  node scripts/render.mjs film.json --style ink           the same film in another style
  node scripts/render.mjs film.json --styles paper,studio one file per style (--styles all for the ten)
  node scripts/render.mjs --text "فكرتك تستاهل *فيديو*" --style beat    one line, no plan

  --style --look    ${CB.order.join(' ')}   (node scripts/list.mjs shows the looks)
  --size            9:16 (default) 16:9 1:1 4:5 or 1200x628 · --sizes 9:16,1:1 makes one file each
  --res             1080 (default) 720 1440 2160: the short side
  --fps             30 (default) 24 25 60
  --formats         mp4 (default) mov webm gif png, separated by commas
  --sfx off         no sound effects · --music file.mp3 · --voice file.wav (the music steps back under the voice)
  --draft           small and fast, to check the timing
  --still 2.5       one PNG at that second
  --speed 1.2       the whole film faster or slower · --loop  the end leads back into the start
  --out --name      folder (out) and file name · --workers 1..5`;
const o = args(process.argv.slice(2)), die = m => { console.error('✗ ' + m); process.exit(1); }, list = v => String(v).split(',').map(s => s.trim()).filter(Boolean);
if (o.help || (!o._[0] && !o.text)) { console.log(HELP); process.exit(o.help ? 0 : 1); }
const num = (k, d) => { if (o[k] === undefined) return d; const v = Number(o[k]); return Number.isFinite(v) && v >= 0 ? v : die(`--${k} needs a number, not "${o[k]}"`); };
const formats = o.still !== undefined ? ['still'] : list(o.formats || 'mp4'); for (const f of formats) if (!['mp4', 'mov', 'webm', 'gif', 'png', 'still'].includes(f)) die('unknown format ' + f + '. Use mp4 mov webm gif png');
const over = {}; for (const k of ['look', 'mark', 'font']) if (o[k] !== undefined) over[k] = o[k]; for (const k of ['speed', 'bpm']) if (o[k] !== undefined) over[k] = num(k); if (o.loop) over.loop = true;
const source = o._[0] || {scenes: [{type: 'title', text: String(o.text), ...(o.sub ? {sub: o.sub} : {}), ...(o.icon ? {icon: o.icon} : {}), ...(o.image ? {image: o.image} : {})}]};
const styles = o.styles ? (o.styles === 'all' ? CB.order : list(o.styles)) : [o.style || null], sizes = o.sizes ? list(o.sizes) : [o.size || null], jobs = [];
try { for (const style of styles) for (const size of sizes) { const assets = [], r = readPlan(source, {...over, ...(style ? {style} : {}), ...(size ? {size} : {}), ...(styles.length > 1 && !o.look ? {look: undefined, colors: undefined} : {})}, assets); if (!jobs.length) for (const n of r.notes) console.log('! ' + n); jobs.push({...r, assets, size: size || r.plan.size || ''}); } } catch (e) { if (e instanceof PlanError) die(e.message); throw e; }

const even = n => Math.max(2, Math.round(n / 2) * 2), dir = resolve(o.out || 'out'), base = String(o.name || (o._[0] ? basename(o._[0], extname(o._[0])) : 'styles')).replace(/[^\p{L}\p{N}._-]+/gu, '-'), res = num('res', o.draft ? 540 : 1080), tmp = mkdtempSync(join(tmpdir(), 'cutboost-styles-audio-')); mkdirSync(dir, {recursive: true});
const length = f => { const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], {encoding: 'utf8'}); return +r.stdout || 0; };
const browser = await openBrowser();
try {
  for (const [k, job] of jobs.entries()) {
    const {plan} = job, [w0, h0] = plan.W ? [plan.W, plan.H] : CB.sizes[plan.size || '9:16'], z = plan.W && !o.res && !o.draft ? 1 : res / Math.min(w0, h0), W = plan.W = even(w0 * z), H = plan.H = even(h0 * z); if (Math.max(W, H) > 4096) throw new PlanError('the largest side is 4096 px'); plan.fps = num('fps', o.draft ? 15 : plan.fps || 30); if (plan.fps < 1 || plan.fps > 60) throw new PlanError('--fps goes from 1 to 60'); if (o.draft) plan.blur = 1;
    const parts = [base]; if (styles.length > 1 || (!o.name && o.style)) parts.push(plan.style); if (sizes.length > 1) parts.push(job.size.replace(':', 'x')); await render(job, parts.join('-'), W, H, k);
  }
} catch (e) { console.error('\n✗ ' + (e instanceof PlanError ? e.message : e.message || e)); process.exitCode = 1; } finally { await browser.close(); rmSync(tmp, {recursive: true, force: true}); }

async function render({plan, assets}, name, W, H, turn) {
  const t0 = Date.now(), fps = plan.fps, still = o.still !== undefined; let write = null, ff, failed = ''; const server = await serve((d, n) => write(d, n), assets);
  for (const d of plan.scenes) for (const x of [d, d.a, d.b, ...(d.items || [])]) if (x?.image) x.image = server.base + '/' + x.image;
  try {
    const first = await browser.page(server.base + '/engine/page.html'), film = await first.run(`measure(${JSON.stringify(plan)})`), total = Math.max(1, Math.round(film.dur * fps)); let frames = Array.from({length: total}, (_, i) => i); if (still) frames = [Math.min(total - 1, Math.round(num('still', 0) * fps))];
    const files = [], file = e => { const f = join(dir, name + e); files.push(f); return f; }, cmd = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(fps), '-i', 'pipe:0'], heard = !still && formats.some(f => ['mp4', 'mov', 'webm'].includes(f)), dur = total / fps, music = o.music && o.music !== true ? resolve(o.music) : plan.music, voice = o.voice && o.voice !== true ? resolve(o.voice) : plan.voice, sfx = o.sfx !== 'off' && plan.sfx !== false; let audio = '';
    // sound: effects on the picture's own moments, then music, then the voice on top of both
    if (heard && (sfx || music || voice)) {
      const chains = [], ins = []; let n = 1; if (sfx) { const wav = join(tmp, `sfx-${turn}.wav`); writeWav(wav, mix(film.cues, dur, {wrap: !!plan.loop, gain: voice ? .6 : music ? .8 : 1})); cmd.push('-i', wav); chains.push(`[${n++}:a]anull[fx]`); ins.push('[fx]'); }
      const fit = 'aresample=48000,aformat=channel_layouts=stereo'; if (voice) { const l = length(voice); if (!l) throw new PlanError('the voice file could not be read: ' + voice); if (l > dur + .1) console.log(`! the voice is ${l.toFixed(1)} s and the film is ${dur.toFixed(1)} s: the rest of the voice is cut. Give the scenes more time with "dur"`); cmd.push('-i', voice); chains.push(`[${n++}:a]${fit},apad,atrim=0:${dur},asplit=2[vo][key]`); ins.push('[vo]'); }
      if (music) { if (!length(music)) throw new PlanError('the music file could not be read: ' + music); cmd.push('-stream_loop', '-1', '-i', music); chains.push(`[${n++}:a]${fit},atrim=0:${dur},volume=${voice ? .5 : .55}${plan.loop ? '' : `,afade=t=out:st=${Math.max(0, dur - 1.2)}:d=${Math.min(1.2, dur)}`}[mu]`); if (voice) { chains.push('[mu][key]sidechaincompress=threshold=.03:ratio=6:attack=30:release=420[mus]'); ins.push('[mus]'); } else ins.push('[mu]'); } else if (voice) chains[chains.length - 1] = chains[chains.length - 1].replace(',asplit=2[vo][key]', '[vo]');
      audio = chains.join(';') + `;${ins.join('')}amix=inputs=${ins.length}:normalize=0:duration=first,atrim=0:${dur},alimiter=limit=.89:level=false`;
    }
    const v709 = 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int', tag = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'], loud = audio ? formats.filter(f => ['mp4', 'mov', 'webm'].includes(f)) : []; if (audio) { audio += loud.length > 1 ? `,asplit=${loud.length}${loud.map(f => `[a_${f}]`).join('')}` : `[a_${loud[0]}]`; cmd.push('-filter_complex', audio); }
    const snd = (f, ...codec) => audio ? ['-map', `[a_${f}]`, ...codec] : [];
    if (still) cmd.push('-map', '0:v', '-frames:v', '1', '-update', '1', file('.png')); else for (const f of formats) {
      if (f === 'mp4') cmd.push('-map', '0:v', ...snd('mp4', '-c:a', 'aac', '-b:a', '192k'), '-vf', v709 + ',format=yuv420p', '-c:v', 'libx264', '-preset', o.preset || (o.draft ? 'veryfast' : 'medium'), '-crf', String(o.crf || (o.draft ? 24 : 17)), ...tag, '-movflags', '+faststart', file('.mp4'));
      if (f === 'mov') cmd.push('-map', '0:v', ...snd('mov', '-c:a', 'pcm_s16le'), '-vf', v709 + ',format=yuv422p10le', '-c:v', 'prores_ks', '-profile:v', '3', '-vendor', 'apl0', ...tag, file('.mov'));
      if (f === 'webm') cmd.push('-map', '0:v', ...snd('webm', '-c:a', 'libopus', '-b:a', '128k'), '-vf', v709 + ',format=yuv420p', '-c:v', 'libvpx-vp9', '-crf', '27', '-b:v', '0', '-row-mt', '1', '-cpu-used', '3', ...tag, file('.webm'));
      if (f === 'gif') cmd.push('-map', '0:v', '-vf', `fps=15,scale='min(540,iw)':-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3`, file('.gif'));
      if (f === 'png') { mkdirSync(join(dir, name), {recursive: true}); files.push(join(dir, name)); cmd.push('-map', '0:v', join(dir, name, name + '_%05d.png')); }
    }
    ff = spawn('ffmpeg', cmd, {stdio: ['pipe', 'inherit', 'pipe']}); ff.stderr.on('data', d => failed += d); ff.on('error', e => failed += e.message); ff.stdin.on('error', () => {}); const done = new Promise(r => ff.on('close', r)); let seen = 0, sent = 0, counts = [1];
    write = async (d, n) => { if (ff.exitCode !== null) throw Error('ffmpeg stopped'); if (d.length !== W * H * 4) throw Error('a frame arrived with the wrong size'); for (let go = 0; go < counts[n]; go++) if (!ff.stdin.write(d)) { let timer; const quiet = new Promise((_, no) => timer = setTimeout(() => no(Error('ffmpeg stopped reading')), 120000)); try { await Promise.race([new Promise(r => ff.stdin.once('drain', r)), done, quiet]); } finally { clearTimeout(timer); } } sent += counts[n]; const p = Math.floor(sent / frames.length * 10); if (p > seen && process.stdout.isTTY) process.stdout.write(`\r  ${name} ${p * 10}%`); seen = p; };
    // a style that holds each drawing for several frames draws and sends it once; the renderer repeats it
    const step = CB.styles[plan.style].step, runs = []; frames.forEach((f, n) => { const key = step ? Math.floor(Math.min(f / fps, film.dur - 1e-4) * step + 1e-4) : n, last = runs[runs.length - 1]; if (last && last.key === key) last.count++; else runs.push({key, f, count: 1}); }); counts = runs.map(r => r.count);
    const N = Math.max(1, Math.min(5, runs.length, num('workers', W * H > 4e6 ? 2 : 4))), pages = [first]; while (pages.length < N) pages.push(await browser.page(server.base + '/engine/page.html'));
    await Promise.all(pages.map((p, k) => p.run(`run(${JSON.stringify({plan, frames: runs.map((r, n) => [r.f, n]).filter(([, n]) => n % N === k), sink: server.base + '/frame'})})`)));
    ff.stdin.end(); const code = await done; if (code !== 0) throw Error('ffmpeg: ' + failed.trim()); for (const p of pages) await p.close();
    console.log(`${process.stdout.isTTY ? '\r' : ''}✓ ${name} · ${plan.style}/${plan.look || Object.keys(CB.styles[plan.style].looks)[0]} · ${W}x${H} · ${fps} fps · ${(frames.length / fps).toFixed(1)} s · made in ${((Date.now() - t0) / 1000).toFixed(0)} s`); for (const f of files) console.log(`  ${f}${statSync(f).isFile() ? `  ${(statSync(f).size / 1e6).toFixed(2)} MB` : ''}`);
  } catch (e) { ff?.kill(); throw failed && !(e instanceof PlanError) ? Error((e.message || e) + '\n' + failed.trim()) : e; } finally { server.close(); }
}
