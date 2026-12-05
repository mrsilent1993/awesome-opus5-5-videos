// usage: node render.mjs <videoId> [--stills 1,5,12] [--out file.mp4]
import { chromium } from '/root/.claude/skills/teardown/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const id = process.argv[2];
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1]; };
const nm = (p) => path.join(HERE, 'node_modules', p);
const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000}canvas{display:block}</style></head><body><canvas id="c" width="1080" height="1920"></canvas></body></html>`;

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', (e) => console.error('PAGE ERROR', e.message));
await page.setContent(html);
await page.addScriptTag({ path: nm('d3-array/dist/d3-array.min.js') });
await page.addScriptTag({ path: nm('d3-geo/dist/d3-geo.min.js') });
await page.addScriptTag({ path: nm('topojson-client/dist/topojson-client.min.js') });
await page.addScriptTag({ content: 'window.TOPO=' + fs.readFileSync(nm('world-atlas/countries-50m.json'), 'utf8') });
await page.evaluate(() => document.fonts.load('900 60px Inter'));
await page.addScriptTag({ path: path.join(HERE, 'engine.js') });
await page.addScriptTag({ path: path.join(HERE, 'videos', id + '.js') });
const dur = await page.evaluate(() => window.VIDEO.duration);

const stills = arg('stills');
if (stills) {
  const ts = stills.split(',').map(Number);
  const dir = path.join(HERE, 'out', id + '-stills'); fs.mkdirSync(dir, { recursive: true });
  for (const t of ts) {
    const b64 = await page.evaluate((t) => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.85).split(',')[1]; }, t);
    fs.writeFileSync(path.join(dir, `t${String(t).padStart(5, '0')}.jpg`), Buffer.from(b64, 'base64'));
  }
  console.log('stills ->', dir);
} else {
  const fps = 30, n = Math.round(dur * fps);
  const out = arg('out') || path.join(HERE, 'out', id + '-silent.mp4');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const b64 = await page.evaluate((t) => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93).split(',')[1]; }, i / fps);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  console.log('video ->', out);
}
await browser.close();
