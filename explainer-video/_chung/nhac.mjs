// nhac.mjs <score.abc> <out.f32> <seconds> '<{"mark":seconds}>': perform a written score with huashu-motion's composer
// on recorded instruments. Tails that ring past the end are folded back onto the start, so the music loops.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const H = process.env.HUASHU || '/home/user/alchaincyf/huashu-motion';
const { renderComposed } = await import(pathToFileURL(H + '/cli/lib/composed.js'));
const [abc, out, secs, marks] = process.argv.slice(2), D = Number(secs), n = Math.round(D * 48000);
const { music, report } = renderComposed(readFileSync(abc, 'utf8'), { marks: JSON.parse(marks), duration: D + 6 });
const o = new Float32Array(n * 2);
for (let i = 0; i < music.L.length; i++) { const j = (i % n) * 2; o[j] += music.L[i]; o[j + 1] += music.R[i]; }
writeFileSync(out, Buffer.from(o.buffer));
console.log(report.notes, 'notes |', report.marks.join(' · '), '|', report.stretches.map((s) => `${s.from}→${s.to} ${s.qpm.toFixed(0)}bpm ${(s.bend * 100).toFixed(1)}%`).join(' · '), report.unmatched.length ? 'UNMATCHED ' + report.unmatched : '', report.warnings.join(' ; '));
