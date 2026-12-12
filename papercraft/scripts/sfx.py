"""film.json -> a sound-effect track for a paper film, mixed under the film's own audio (voice + paper).

    python papercraft/scripts/sfx.py papercraft/films/<ten>/film.json film.mp4 out.mp4 [--sfx public/sfx] [--gain 0.5]
Sounds come from the repo's public/sfx (pipeline/make_sfx.py). Each cut gets a whoosh, each piece that rises the sound
of its kind (one per kind per event); an event may set "sfx": ["name", ...] to choose its own, or [] for none."""
import argparse, json, os, subprocess

UP = {'label': 'pop', 'sparkle': 'twinkle', 'product': 'ding', 'bubble': 'bubble', 'foam': 'squish', 'dirt': 'pop',
      'drop': 'drip', 'heart': 'boing', 'badge': 'cash', 'cart': 'click', 'sun': 'shimmer', 'moon': 'shimmer',
      'house': 'pop', 'mirror': 'pop', 'lipstick': 'pop', 'compact': 'pop', 'boy': 'pop', 'girl': 'pop'}
MOOD = {'shy': 'slide_down', 'oily': 'sad', 'sad': 'sad', 'glow': 'shimmer'}
DOWN = {'dirt': 'swoosh_air', 'foam': 'bubble'}
VOL = {'whoosh': 0.55, 'pop': 0.7, 'twinkle': 0.6, 'ding': 0.8, 'shimmer': 0.55, 'bubble': 0.6, 'squish': 0.7, 'swoosh_air': 0.8,
       'drip': 0.7, 'boing': 0.7, 'cash': 0.8, 'click': 0.8, 'slide_down': 0.6, 'sad': 0.55}

ap = argparse.ArgumentParser()
ap.add_argument('film'); ap.add_argument('video'); ap.add_argument('out')
ap.add_argument('--sfx', default='public/sfx'); ap.add_argument('--gain', type=float, default=0.5)
a = ap.parse_args()
F = json.load(open(a.film, encoding='utf-8')); kind = {p['id']: p for p in F['props']}
hits = [(s['start'] - 0.12, 'whoosh') for s in F['shots'][1:]]
for ev in F['events']:
    if 'sfx' in ev: hits += [(ev['t'], n) for n in ev['sfx']]; continue
    names = []
    for id in ev.get('up', []):
        p = kind[id]; n = MOOD.get(p.get('mood')) if p['type'] in ('girl', 'boy') else None
        names.append(n or UP.get(p['type'], 'pop'))
        if p['type'] == 'product' and p.get('height', 8) > 5: names.append('shimmer')
    for id in ev.get('down', []):
        n = DOWN.get(kind[id]['type'])
        if n: names.append(n)
    for n in dict.fromkeys(names): hits.append((ev['t'] + 0.05, n))
hits.sort()
ins, flt = [], []
for i, (t, n) in enumerate(hits):
    ins += ['-i', os.path.join(a.sfx, n + '.wav')]
    d = max(0, round(t * 1000))
    flt.append(f'[{i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={VOL.get(n, 0.6) * a.gain},adelay={d}|{d}[s{i}]')
mix = ''.join(f'[s{i}]' for i in range(len(hits)))
flt.append(f'{mix}amix=inputs={len(hits)}:normalize=0[fx]')
flt.append('[0:a][fx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[aout]')
cmd = ['ffmpeg', '-v', 'error', '-y', '-i', a.video, *ins, '-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[aout]',
       '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', a.out]
subprocess.run(cmd, check=True)
print(f'{len(hits)} sound effects -> {a.out}')
for t, n in hits: print(f'  {t:6.2f}s {n}')
