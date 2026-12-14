// node render.mjs <hud.json> <framesDir> [--stills 1,5]
import { chromium } from '/root/.claude/skills/teardown/node_modules/playwright/index.mjs';
import fs from 'node:fs'; import path from 'node:path';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const [, , J, OUT] = process.argv; const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1]; };
fs.mkdirSync(OUT, { recursive: true });
const head = 'data:image/png;base64,' + fs.readFileSync(path.join(HERE, '../pdf/neutral.png')).toString('base64');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.error('PAGE', e.message));
await p.setContent('<html><body style="margin:0;background:transparent"><canvas id="c" width="1080" height="1920"></canvas></body></html>');
await p.evaluate(async ([hud, head]) => { window.HUD = hud; const i = new Image(); i.src = head; await i.decode(); window.HEAD = i; await document.fonts.load('900 60px Inter'); await document.fonts.load('700 40px "DejaVu Sans Mono"'); }, [JSON.parse(fs.readFileSync(J, 'utf8')), head]);
await p.addScriptTag({ path: path.join(HERE, 'hud.js') });
const D = await p.evaluate(() => HUD.duration);
const ts = arg('stills') ? arg('stills').split(',').map(Number) : Array.from({ length: Math.round(D * 30) }, (_, i) => i / 30);
const t0 = Date.now();
for (let i = 0; i < ts.length; i++) {
  const b64 = await p.evaluate((t) => { renderFrame(t); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, ts[i]);
  fs.writeFileSync(path.join(OUT, arg('stills') ? `s${ts[i]}.png` : `f${String(i).padStart(5, '0')}.png`), Buffer.from(b64, 'base64'));
  if (i % 300 === 0) console.log(i, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
console.log('done', ts.length, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
await b.close();
