import '@fontsource/be-vietnam-pro/500.css'; import '@fontsource/be-vietnam-pro/600.css'; import '@fontsource/be-vietnam-pro/700.css'; import '@fontsource/be-vietnam-pro/800.css'; import '@fontsource/jetbrains-mono/500.css'; import '@fontsource/jetbrains-mono/700.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { renderAudio } from './audio';
import { DURATION, FPS, HEIGHT, PHASES, WIDTH } from './battle.config';
import { Hud, loadFonts } from './hud';
import { record } from './record';
import { fxTex } from './shared';
import { Sim } from './sim';
import { Units } from './units';
import { View } from './view';
import { buildWorld } from './world';
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T, Q = new URLSearchParams(location.search), LEVELS = [1, .666, .416];
const gl = $<HTMLCanvasElement>('gl'), hudC = $<HTMLCanvasElement>('hud'), ren = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
ren.setPixelRatio(1); ren.setSize(WIDTH, HEIGHT, false); ren.toneMapping = THREE.ACESFilmicToneMapping; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), marks = PHASES.map(p => p.t * FPS), LAST = DURATION * FPS - 1;
let level = Number(Q.get('q') ?? 0), sim: Sim, units: Units, view: View, hud: Hud, orbit: OrbitControls, playing = false, free = false, now = 0, busy = false, audio: AudioBuffer | null = null, actx: AudioContext | null = null, src: AudioBufferSourceNode | null = null, muted = true;
const comp = document.createElement('canvas'); comp.width = WIDTH; comp.height = HEIGHT; const cc = comp.getContext('2d')!;
function build(q: number) { units?.dispose(); level = q; sim = new Sim(LEVELS[q]); units = new Units(scene, sim, ren); }
/** draws time t; the simulation state depends only on the step number */
function draw(t: number) { const step = Math.min(LAST, Math.floor(t * FPS + 1e-4)); sim.seek(step, marks); const ex = Math.max(0, Math.min(1 / FPS, t - step / FPS)), e = ex < 1e-5 ? 0 : ex; view.update(sim, step / FPS + e, free, ren); sim.writeFx(); units.update(view.cam, view.focal, e, view.night, view.mist); fxTex.needsUpdate = true; ren.render(scene, view.cam); hud.draw(sim, view, step / FPS + e, step); }
function frame(i: number) { draw(i / FPS); cc.drawImage(gl, 0, 0); cc.drawImage(hudC, 0, 0); return comp; }
const sound = () => { src?.stop(); src = null; if (playing && !muted && actx && audio) { src = actx.createBufferSource(); src.buffer = audio; src.connect(actx.destination); src.start(0, now); } };
const play = (p: boolean) => { if (now >= DURATION - .05 && p) now = 0; playing = p; $('bPlay').textContent = p ? 'Dừng' : 'Phát'; sound(); };
const go = (t: number) => { now = Math.max(0, Math.min(DURATION - 1 / FPS, t)); sound(); dirty = true; };
let dirty = true, last = 0, acc = 0, cnt = 0, slow = 0;
function loop(ts: number) {
  requestAnimationFrame(loop); if (busy) return; const dt = Math.min(.1, (ts - last) / 1000); last = ts; if (playing) { now += dt; if (now >= DURATION - 1 / FPS) { now = DURATION - 1 / FPS; play(false); } } if (free) { orbit.update(); dirty = true; }
  if (playing || dirty) { draw(now); dirty = false; $<HTMLInputElement>('seek').value = String(now); acc += dt; cnt++; if (acc > 1.5) { const f = cnt / acc, i = ren.info.render; $('info').textContent = `${f.toFixed(0)} fps · ${i.calls} lệnh vẽ · ${sim.N} quân (mức ${level + 1}/3)\nPhím: cách · ← → · F · H · R`; if (playing && f < 28 && level < 2 && !Q.has('q')) { if (++slow >= 2) { build(level + 1); slow = 0; } } else slow = 0; acc = cnt = 0; } }
}
async function rec() { if (busy) return; busy = true; play(false); free = false; document.body.classList.add('clean'); if (level) build(0); const lod = [units.lodPx, units.billPx]; units.lodPx = 9; units.billPx = 4; try { audio ??= await renderAudio(); const { blob, ext } = await record(frame, audio, k => { $('prog').textContent = `Đang ghi ${(k * 100).toFixed(0)}%`; }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `binh-le-nguyen-1258.${ext}`; a.click(); $('prog').textContent = ''; } catch (e) { $('prog').textContent = 'Lỗi ghi hình: ' + (e as Error).message; } [units.lodPx, units.billPx] = lod; document.body.classList.remove('clean'); busy = false; }
const jump = (d: number) => { let k = 0; while (k < PHASES.length - 1 && now >= PHASES[k + 1].t - 1e-3) k++; if (d < 0 && now > PHASES[k].t + 1) d = 0; go(PHASES[Math.max(0, Math.min(PHASES.length - 1, k + d))].t); };
const setFree = () => { free = !free; if (free) { orbit.target.copy(view.look); } orbit.enabled = free; $('bFree').textContent = free ? 'Theo kịch bản' : 'Xoay tự do'; dirty = true; };
const mute = async () => { muted = !muted; $('bMute').textContent = muted ? 'Bật tiếng' : 'Tắt tiếng'; if (!muted) { actx ??= new AudioContext(); audio ??= await renderAudio(); } sound(); };
(async () => {
  await loadFonts(); buildWorld(scene); view = new View(scene); hud = new Hud(hudC); build(level); orbit = new OrbitControls(view.cam, hudC); orbit.enabled = false; orbit.maxPolarAngle = 1.5;
  $('bPlay').onclick = () => play(!playing); $('bPrev').onclick = () => jump(-1); $('bNext').onclick = () => jump(1); $('bMute').onclick = mute; $('bFree').onclick = setFree; $('bRec').onclick = rec; $<HTMLInputElement>('seek').oninput = e => go(Number((e.target as HTMLInputElement).value)); $('marks').innerHTML = PHASES.map(p => `<i style="left:${p.t / DURATION * 100}%"></i>`).join('');
  addEventListener('keydown', e => { if (busy) return; const k = e.key.toLowerCase(); if (k === ' ') play(!playing); else if (k === 'arrowleft') jump(-1); else if (k === 'arrowright') jump(1); else if (k === 'f') setFree(); else if (k === 'h') $('panel').hidden = !$('panel').hidden; else if (k === 'r') rec(); else return; e.preventDefault(); });
  // hooks for tools/render.mjs
  Object.assign(window, { SIM: () => sim, HUD: () => hud, INFO: () => ({ calls: ren.info.render.calls, tris: ren.info.render.triangles }), HQ: () => { busy = true; units.lodPx = 9; units.billPx = 4; }, SHOT: (i: number, q = .95) => frame(i).toDataURL(q >= 1 ? 'image/png' : 'image/jpeg', q), WAV: async () => { const b = await renderAudio(), n = b.length, o = new Int16Array(n * 2); for (let k = 0; k < 2; k++) { const x = b.getChannelData(k); for (let i = 0; i < n; i++) o[i * 2 + k] = Math.max(-1, Math.min(1, x[i])) * 32767; } const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, RECTEST: async (a: number, b: number) => { busy = true; const r = await record(frame, await renderAudio(), () => { }, a, b); return { ext: r.ext, size: r.blob.size }; }, READY: true });
  if (Q.has('shot')) return; requestAnimationFrame(loop);
})().catch(e => { $('prog').textContent = 'Lỗi: ' + e.message; throw e; });
