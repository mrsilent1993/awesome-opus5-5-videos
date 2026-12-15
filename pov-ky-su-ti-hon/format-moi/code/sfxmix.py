# Place sfx-kit sounds on the ATM HUD timeline: start = moment - sync.at/rate; duck by under_voiceover_db while the voice runs.
import json, sys, numpy as np, soundfile as sf
KIT = '/home/user/wyzowl/sfx-kit/'
S = {x['id']: x for x in json.load(open(KIT + 'sounds.json'))['sounds']}
SR = 48000; D = 44.0; VOICE = (0.0, 40.0)
bed, sr = sf.read(sys.argv[1]); assert sr == SR
if bed.ndim > 1: bed = bed.mean(1)
out = np.zeros(int(D * SR)); log = []
def cue(t, sid, rate=1.0, gain=0.0, note=''):
    x = S[sid]; a, r = sf.read(KIT + x['file'])
    if a.ndim > 1: a = a.mean(1)
    if rate != 1.0:
        lo, hi = x['adapt']['rate']; assert lo <= rate <= hi, (sid, rate)
        n = int(len(a) / rate); a = np.interp(np.arange(n) * rate, np.arange(len(a)), a)
    g = gain + (x['under_voiceover_db'] if VOICE[0] <= t <= VOICE[1] else 0)
    st = t - x['sync']['at'] / rate
    if st < 0: a = a[int(-st * SR):]; st = 0
    i = int(st * SR); a = a[: len(out) - i]
    out[i:i + len(a)] += a * 10 ** (g / 20)
    log.append(f'{t:6.2f}s  {sid:28s} start {st:6.3f}  {g:+.0f} dB  {note}')
H = json.load(open(sys.argv[2]))
cue(0.02, 'impact-heavy-firm', note='hook: 0.1 mm lands'); cue(0.02, 'data-number-land')
for c, name in H['chapters'][:4]: cue(c + 0.15, 'whoosh-medium-soft', note=f'chapter card: {name}')
cue(31.5, 'riser-2s-soft', note='build into ALL TOGETHER'); cue(31.5, 'impact-heavy-hard', note='ALL TOGETHER')
for t, lab in H['speed'][1:6]: cue(t, 'faller-1s-soft', note=f'speed badge: {lab}')
cue(27.0, 'reverse-whoosh-short-soft', note='back to REAL SPEED')
cue(13.93, 'foley-paper-slide', 0.9, note='bill A peeled (slow-mo)'); cue(15.13, 'foley-paper-slide', 0.9, note='bill B peeled')
cue(23.6, 'digital-denied', note='DOUBLE detected'); cue(23.6, 'notification-error-soft', gain=-3)
for t in (27.07, 29.14): cue(t, 'mechanical-latch-heavy', note='diverter flap')
for t, _ in H['stamps']: cue(t, 'impact-heavy-hard', note='REJECTED stamp')
for t in (31.6, 32.4, 33.2, 34.0): cue(t, 'money-notes', note='notes streaming / stacking')
cue(35.8, 'data-number-land', note='counter lands at 40')
cue(36.3, 'mechanical-slider-light', note='shutter opens'); cue(36.4, 'foley-paper-slide', 0.9, note='bundle glides out'); cue(38.0, 'notification-success-soft', note='cash out')
cue(44.0, 'reverse-whoosh-medium-soft', note='suck back to the first frame (loop)')
mix = bed * 0.5 + out
sf.write(sys.argv[3], mix.astype(np.float32), SR); open(sys.argv[3] + '.cues.txt', 'w').write('\n'.join(log)); print('\n'.join(log))
