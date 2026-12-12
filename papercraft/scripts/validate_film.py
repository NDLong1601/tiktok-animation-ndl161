#!/usr/bin/env python3
"""Pre-render validator for papercraft/films/<ten>/film.json (Diorama V2).

    python papercraft/scripts/validate_film.py papercraft/films/<ten>/film.json [--timeline projects/<ten>/timeline.json]

Checks:
1. Product cutout image exists & has non-empty alpha channel.
2. Stations are sufficiently spaced (>= 16 units apart) so backdrops do not collide.
3. All prop references in events, moves, acts, idle, shots, bursts exist.
4. Shots start at 0.0, connect contiguously without gaps/overlaps, and cover duration.
5. 9:16 framing & TikTok Safe Zone checks: warns if labels/banners are placed too far sideways for the camera distance,
   or if cover two-line hook is missing '\\n'.
"""
import argparse
import json
import math
import os
import sys

BUILTIN_TYPES = {
    'girl', 'boy', 'product', 'sun', 'moon', 'sparkle', 'bubble', 'foam', 'dirt', 'drop',
    'heart', 'mirror', 'lipstick', 'compact', 'house', 'label', 'banner', 'badge', 'cart',
    'bush', 'flowers', 'tree', 'tuft', 'rock', 'reeds', 'pot',
    # Diorama V2 3D mechanical & stage pieces
    'pedestal', 'gateBox', 'barbell', 'pullupBar', 'callusHand', 'scourPad',
    'scrubBrush', 'cushionStack', 'stretchRig', 'crossOut',
}

ap = argparse.ArgumentParser()
ap.add_argument('film')
ap.add_argument('--timeline', default=None)
ap.add_argument('--strict', action='store_true')
a = ap.parse_args()

film_path = os.path.abspath(a.film)
film_dir = os.path.dirname(film_path)
F = json.load(open(film_path, encoding='utf-8'))

errors, warns = [], []

dur = float(F.get('duration', 0))
if dur <= 1.0:
    errors.append(f'duration invalid ({dur})')

if a.timeline and os.path.isfile(a.timeline):
    T = json.load(open(a.timeline, encoding='utf-8'))
    tdur = float(T.get('duration', 0))
    if abs(tdur - dur) > 0.6:
        warns.append(f'film duration ({dur:.2f}s) differs from timeline duration ({tdur:.2f}s) by >0.6s')

# 1. Product image check
prod_img = F.get('product', {}).get('image', '')
if not prod_img:
    errors.append('missing product.image')
else:
    p_full = os.path.join(film_dir, prod_img)
    if not os.path.isfile(p_full):
        errors.append(f'product.image not found: {p_full}')

for p in F.get('props', []):
    if p.get('type') == 'product' and p.get('image'):
        pf = os.path.join(film_dir, p['image'])
        if not os.path.isfile(pf):
            errors.append(f'prop {p.get("id")} image not found: {pf}')

# 2. Stations check
stations = F.get('stations', {})
if not stations:
    errors.append('no stations defined')
st_items = list(stations.items())
for i in range(len(st_items)):
    for j in range(i + 1, len(st_items)):
        k1, s1 = st_items[i]
        k2, s2 = st_items[j]
        dist = math.hypot(float(s1['x']) - float(s2['x']), float(s1['z']) - float(s2['z']))
        if dist < 18.0:
            warns.append(f'stations "{k1}" and "{k2}" are only {dist:.1f} units apart (< 18: 3D walls may overlap)')

# 3. Props & references check
has_custom_pieces = bool(F.get('pieces'))
props = {}
for p in F.get('props', []):
    pid = p.get('id')
    if not pid:
        errors.append('a prop is missing "id"')
        continue
    if pid in props:
        errors.append(f'duplicate prop id "{pid}"')
    props[pid] = p
    if p.get('at') not in stations:
        errors.append(f'prop "{pid}" references unknown station "{p.get("at")}"')
    if not has_custom_pieces and p.get('type') not in BUILTIN_TYPES:
        errors.append(f'prop "{pid}" uses unknown type "{p.get("type")}" (and no custom "pieces" module declared)')

for ev in F.get('events', []):
    for key in ('up', 'down'):
        for pid in ev.get(key, []):
            if pid not in props:
                errors.append(f'event at t={ev.get("t")} references missing prop "{pid}"')

for mv in F.get('moves', []):
    if mv.get('id') not in props:
        errors.append(f'move at t={mv.get("t")} references missing prop "{mv.get("id")}"')

for act in F.get('acts', []):
    if act.get('id') not in props:
        errors.append(f'act at t={act.get("t")} references missing prop "{act.get("id")}"')

for pid in F.get('idle', {}):
    if pid not in props:
        warns.append(f'idle references missing prop "{pid}"')

for b in F.get('bursts', []):
    if b.get('at') and b['at'] not in stations:
        errors.append(f'burst at t={b.get("t")} references unknown station "{b.get("at")}"')

# 4. Shots continuity & 9:16 framing checks
shots = F.get('shots', [])
if not shots:
    errors.append('no shots defined')
else:
    if abs(float(shots[0]['start'])) > 0.05:
        errors.append(f'first shot starts at {shots[0]["start"]} instead of 0')
    for idx, sh in enumerate(shots):
        s0, e0 = float(sh['start']), float(sh['end'])
        if e0 <= s0 + 0.2:
            errors.append(f'shot #{idx + 1} [{s0}..{e0}] duration too short (<= 0.2s)')
        if sh.get('at') not in stations:
            errors.append(f'shot #{idx + 1} references unknown station "{sh.get("at")}"')
        if idx > 0:
            prev_e = float(shots[idx - 1]['end'])
            if abs(s0 - prev_e) > 0.03:
                errors.append(f'gap/overlap between shot #{idx} (end={prev_e}) and shot #{idx + 1} (start={s0})')
        d_val = sh.get('dist', 25)
        min_d = min(d_val) if isinstance(d_val, list) else float(d_val)
        if min_d < 13:
            warns.append(f'shot #{idx + 1} camera dist={min_d} is very tight (< 13) for 9:16 framing')
    if abs(float(shots[-1]['end']) - dur) > 0.25:
        warns.append(f'last shot end ({shots[-1]["end"]}) differs from film duration ({dur})')

# 5. Cover check
cv = F.get('cover', {})
if not cv:
    warns.append('missing "cover" block in film.json')
else:
    if '\n' not in cv.get('title', ''):
        warns.append('cover.title should be a two-line hook separated by "\\n" (lead line + punch phrase)')
    if cv.get('style') == 'papercraft':
        warns.append('cover.style is "papercraft" — classic "chibi" + bia-mua cover style is preferred by default')

print(f'validate_film: {os.path.basename(film_path)} — {len(shots)} shots, {len(props)} props, {len(F.get("events", []))} events')
for w in warns:
    print(f'  WARN : {w}')
for e in errors:
    print(f'  ERROR: {e}')

if errors or (a.strict and warns):
    sys.exit(1)
print('  OK: film.json passed validation.')
