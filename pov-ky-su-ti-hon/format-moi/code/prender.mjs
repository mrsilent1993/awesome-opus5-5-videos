import { chromium } from '/root/.claude/skills/teardown/node_modules/playwright/index.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
const HERE = path.dirname(new URL(import.meta.url).pathname); const [, , OUT, STILLS] = process.argv;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.error('PAGE', e.message));
await p.setContent('<canvas id="c" width="1080" height="1920"></canvas>'); await p.evaluate(() => document.fonts.load('900 40px "DejaVu Sans Mono"'));
await p.addScriptTag({ path: path.join(HERE, 'pixel.js') });
const grab = (t) => p.evaluate((t) => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92).split(',')[1]; }, t);
if (STILLS) { for (const t of STILLS.split(',').map(Number)) fs.writeFileSync(`${OUT}-${t}.jpg`, Buffer.from(await grab(t), 'base64')); }
else { const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < 450; i++) { if (!ff.stdin.write(Buffer.from(await grab(i / 30), 'base64'))) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
await b.close();
