"""Mix narration + synthesized ambient beat + whoosh/ding SFX.
usage: python mix.py config.json out.wav
config: {"duration": s, "voices": [[path, start], ...], "whoosh": [t,...], "ding": [t,...]}
"""
import json, sys
import numpy as np
import soundfile as sf

SR = 48000
cfg = json.load(open(sys.argv[1]))
N = int(cfg["duration"] * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(3)

# --- ambient beat: soft pad chords + kick + hat at 100 bpm ---
bpm = 100; beat = 60 / bpm
chords = [[220.0, 277.18, 329.63], [196.0, 246.94, 293.66], [174.61, 220.0, 261.63], [196.0, 246.94, 329.63]]
pad = np.zeros(N)
bar = beat * 4
for i, start in enumerate(np.arange(0, cfg["duration"], bar)):
    a, b = int(start * SR), min(N, int((start + bar + 0.6) * SR))
    tt = np.arange(b - a) / SR
    env = np.minimum(1, tt / 0.8) * np.minimum(1, np.maximum(0, (bar + 0.6 - tt) / 0.8))
    for f in chords[i % 4]:
        pad[a:b] += env * (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.003 * tt)) / 3
kick = np.zeros(N); hat = np.zeros(N)
for start in np.arange(0, cfg["duration"], beat):
    a = int(start * SR); L = min(int(0.25 * SR), N - a)
    tt = np.arange(L) / SR
    kick[a:a + L] += np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14)
    h = int((start + beat / 2) * SR); Lh = min(int(0.05 * SR), N - h)
    if Lh > 0:
        hat[h:h + Lh] += rng.standard_normal(Lh) * np.exp(-np.arange(Lh) / SR * 80) * 0.3
hat = np.diff(np.concatenate([[0], hat]))  # crude high-pass
music = 0.5 * pad + 0.55 * kick + 0.5 * hat
music *= np.minimum(1, t / 1.5) * np.minimum(1, np.maximum(0, (cfg["duration"] - t) / 1.5))

# --- narration ---
voice = np.zeros(N)
for path, start in cfg["voices"]:
    v, sr = sf.read(path)
    if v.ndim > 1: v = v.mean(1)
    if sr != SR: v = np.interp(np.arange(int(len(v) * SR / sr)) * sr / SR, np.arange(len(v)), v)
    a = int(start * SR); voice[a:a + len(v)] += v[: N - a]

# duck music under voice
envv = np.convolve(np.abs(voice), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
duck = 1 - 0.7 * np.clip(envv / (envv.max() * 0.15 + 1e-9), 0, 1)

# --- sfx ---
sfx = np.zeros(N)
for w in cfg.get("whoosh", []):
    a = int(w * SR); L = min(int(0.7 * SR), N - a); tt = np.arange(L) / SR
    noise = rng.standard_normal(L)
    lp = np.convolve(noise, np.ones(30) / 30, mode="same")
    sfx[a:a + L] += lp * np.sin(np.pi * tt / 0.7) ** 2 * 1.4
for d in cfg.get("ding", []):
    a = int(d * SR); L = min(int(1.0 * SR), N - a); tt = np.arange(L) / SR
    sfx[a:a + L] += (np.sin(2 * np.pi * 1318.5 * tt) + 0.5 * np.sin(2 * np.pi * 2637 * tt)) * np.exp(-tt * 6) * 0.18

def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
voice_n = voice / (np.abs(voice).max() + 1e-9) * 0.8
music_n = music / rms(music) * rms(voice_n[np.abs(voice_n) > 0.01]) * 0.22
mix = voice_n + music_n * duck + sfx * 0.35
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(sys.argv[2], mix.astype(np.float32), SR)
print("wrote", sys.argv[2])
