"""film.json -> a cinematic sound-effect track for a 3D paper film, mixed under the film's own audio (voice + paper foley).

    python papercraft/scripts/sfx.py papercraft/films/<ten>/film.json film.mp4 out.mp4 [--sfx public/sfx] [--gain 0.5]

Upgrades (Diorama V2):
- Maps all new 3D mechanical constructions (pedestal, gateBox, barbell, pullupBar, callusHand, scourPad, scrubBrush,
  cushionStack, stretchRig, crossOut, banner), curtain wipes, star bursts, and puppet acts (recoil/shock/shy/cheer)
  using the full sound library in public/sfx/*.wav.
"""
import argparse
import json
import os
import subprocess

UP = {
    'label': 'pop',
    'banner': 'pop_in',
    'sparkle': 'twinkle',
    'product': 'ding',
    'pedestal': 'rise',
    'gateBox': 'impact',
    'barbell': 'place',
    'pullupBar': 'place',
    'callusHand': 'sad',
    'scourPad': 'wrong',
    'scrubBrush': 'wrong',
    'cushionStack': 'squish',
    'stretchRig': 'swoosh_air',
    'crossOut': 'impact',
    'bubble': 'bubble',
    'foam': 'squish',
    'dirt': 'pop',
    'drop': 'drip',
    'heart': 'boing',
    'badge': 'cash',
    'cart': 'click',
    'sun': 'shimmer',
    'moon': 'shimmer',
    'house': 'pop',
    'mirror': 'pop',
    'lipstick': 'pop',
    'compact': 'pop',
    'boy': 'pop_in',
    'girl': 'pop_in',
}
MOOD = {'shy': 'slide_down', 'oily': 'sad', 'sad': 'sad', 'pain': 'sad', 'shock': 'gasp', 'glow': 'shimmer'}
ACT_SFX = {'recoil': 'gasp', 'shy': 'slide_down', 'cheer': 'boing', 'flex': 'impact', 'inspectHand': 'pop'}
DOWN = {'dirt': 'swoosh_air', 'foam': 'bubble', 'callusHand': 'swoosh_air', 'scourPad': 'swoosh_air', 'scrubBrush': 'swoosh_air'}
VOL = {
    'whoosh': 0.52, 'swipe': 0.62, 'pop': 0.65, 'pop_in': 0.65, 'twinkle': 0.58,
    'ding': 0.78, 'chime': 0.72, 'rise': 0.66, 'impact': 0.72, 'boom': 0.68,
    'place': 0.65, 'wrong': 0.6, 'gasp': 0.68, 'shimmer': 0.55, 'bubble': 0.58,
    'squish': 0.68, 'swoosh_air': 0.72, 'spray': 0.65, 'drip': 0.68, 'boing': 0.68,
    'cash': 0.8, 'click': 0.8, 'slide_down': 0.58, 'sad': 0.52,
}

ap = argparse.ArgumentParser()
ap.add_argument('film')
ap.add_argument('video')
ap.add_argument('out')
ap.add_argument('--sfx', default='public/sfx')
ap.add_argument('--gain', type=float, default=0.5)
a = ap.parse_args()

F = json.load(open(a.film, encoding='utf-8'))
kind = {p['id']: p for p in F['props']}
wipe_times = [float(w['t']) for w in F.get('wipes', [])]

hits = []
for s in F['shots'][1:]:
    st = float(s['start'])
    if any(abs(st - wt) < 0.35 for wt in wipe_times):
        hits.append((max(0.0, st - 0.18), 'swipe'))
    else:
        hits.append((max(0.0, st - 0.12), 'whoosh'))
    if s.get('shake'):
        sh_t = float(s.get('shakeAt', st))
        hits.append((max(0.0, sh_t), 'impact'))

for ev in F['events']:
    if 'sfx' in ev:
        hits += [(float(ev['t']), n) for n in ev['sfx']]
        continue
    names = []
    for pid in ev.get('up', []):
        p = kind.get(pid, {'type': 'label'})
        n = MOOD.get(p.get('mood')) if p['type'] in ('girl', 'boy') else None
        names.append(n or UP.get(p['type'], 'pop'))
        if p['type'] == 'product' and p.get('height', 8) > 5:
            names.append('shimmer')
    for pid in ev.get('down', []):
        p = kind.get(pid, {'type': ''})
        n = DOWN.get(p['type'])
        if n:
            names.append(n)
    for n in dict.fromkeys(names):
        hits.append((float(ev['t']) + 0.04, n))

for act in F.get('acts', []):
    n = act.get('sfx') or ACT_SFX.get(act.get('pose', '')) or MOOD.get(act.get('mood', ''))
    if n:
        hits.append((float(act['t']), n))

for b in F.get('bursts', []):
    hits.append((float(b['t']), b.get('sfx', 'chime')))

# Deduplicate near-simultaneous identical sounds (< 0.18s apart) & filter to existing wav files
hits.sort()
clean_hits = []
last_by_name = {}
for t_hit, name in hits:
    wav_path = os.path.join(a.sfx, name + '.wav')
    if not os.path.isfile(wav_path):
        continue
    if name in last_by_name and t_hit - last_by_name[name] < 0.18:
        continue
    last_by_name[name] = t_hit
    clean_hits.append((max(0.0, t_hit), name, wav_path))

if not clean_hits:
    import shutil
    shutil.copy(a.video, a.out)
    print(f'0 sound effects -> {a.out}')
    raise SystemExit(0)

ins, flt = [], []
for i, (t_hit, name, wav_path) in enumerate(clean_hits):
    ins += ['-i', wav_path]
    d = max(0, round(t_hit * 1000))
    flt.append(f'[{i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={VOL.get(name, 0.6) * a.gain:.4f},adelay={d}|{d}[s{i}]')
mix = ''.join(f'[s{i}]' for i in range(len(clean_hits)))
flt.append(f'{mix}amix=inputs={len(clean_hits)}:normalize=0[fx]')
flt.append('[0:a][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95:latency=1[aout]')
cmd = [
    'ffmpeg', '-v', 'error', '-y', '-i', a.video, *ins,
    '-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[aout]',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', a.out,
]
subprocess.run(cmd, check=True)
print(f'{len(clean_hits)} sound effects -> {a.out}')
for t_hit, name, _ in clean_hits:
    print(f'  {t_hit:6.2f}s {name}')
