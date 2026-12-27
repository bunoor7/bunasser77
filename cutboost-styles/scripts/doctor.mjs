#!/usr/bin/env node
// Checks what the renderer needs. Changes nothing.
import {spawnSync} from 'node:child_process';
import {findBrowser, has, loadEngine} from './lib.mjs';
let bad = 0; const line = (ok, what, fix) => { console.log(`${ok ? '✓' : '✗'} ${what}${ok ? '' : '\n    ' + fix}`); if (!ok) bad++; };
line(+process.versions.node.split('.')[0] >= 22, `Node ${process.versions.node}`, 'Install Node 22 or newer: https://nodejs.org');
const ff = has('ffmpeg'); line(ff, ff || 'ffmpeg', 'Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg · Linux: sudo apt install ffmpeg'); line(has('ffprobe'), 'ffprobe', 'It comes with ffmpeg');
if (ff) { const e = spawnSync('ffmpeg', ['-hide_banner', '-encoders'], {encoding: 'utf8'}).stdout; for (const [n, w] of [['libx264', 'MP4'], ['aac', 'sound'], ['prores_ks', 'MOV'], ['libvpx-vp9', 'WebM']]) line(e.includes(n), `${n} (${w})`, 'Install a full ffmpeg build'); }
const b = findBrowser(); line(b, b || 'Chrome or Edge', 'Install Google Chrome, or set CUTBOOST_STYLES_BROWSER to its path'); const CB = loadEngine(); line(true, `${CB.order.length} styles, ${Object.keys(CB.icons).length} pictures`);
process.exitCode = bad ? 1 : 0;
