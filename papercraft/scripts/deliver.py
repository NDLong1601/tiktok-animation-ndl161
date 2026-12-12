"""Package a finished paper film into the delivery folder, the same layout every time:

    <out>/video-giay.mp4            the film (subtitles, sound effects, music)
    <out>/anh-bia.jpg               1080x1920 cover: character + product sticker + theme overlays + title
    <out>/xem-truoc/01.jpg ...      3 preview frames (hook, product, call to action)
    <out>/kich-ban/film.json        the script the film was built from
    <out>/kich-ban/product-cut.png  cutout product image for cover regeneration
    <out>/kich-ban/loi-thoai.txt    the spoken lines with their times

    python papercraft/scripts/deliver.py papercraft/films/<ten>/film.json video-giay-nhac.mp4 projects/<ten>/timeline.json <out>
film.json "cover": { "t": seconds, "bg_t": seconds, "title": "2-5 words", "sub": "optional line", "theme": "auto" | key,
 "themes": [keys], "badge": "-30%", "charKind": "girl" | "boy" }
    <out>/anh-bia/anh-bia-<theme>.jpg   extra covers when cover.themes / --themes is given"""
import argparse
import json
import os
import shutil
import subprocess
import sys

ap = argparse.ArgumentParser()
ap.add_argument('film')
ap.add_argument('video')
ap.add_argument('timeline')
ap.add_argument('out')
ap.add_argument('--theme', help='cover theme (cover.py --list), default film.json cover.theme or auto')
ap.add_argument('--themes', help='extra covers, comma list, into anh-bia/')
ap.add_argument('--date', help='posting date YYYY-MM-DD for theme auto')
ap.add_argument('--cover-style', choices=['chibi', 'papercraft'], default=None, help='override cover visual style')
a = ap.parse_args()
F = json.load(open(a.film, encoding='utf-8'))
T = json.load(open(a.timeline, encoding='utf-8'))
os.makedirs(os.path.join(a.out, 'xem-truoc'), exist_ok=True)
os.makedirs(os.path.join(a.out, 'kich-ban'), exist_ok=True)


def frame(t, path):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', a.video, '-frames:v', '1', '-q:v', '2', path], check=True)


ups = {p: e['t'] for e in F['events'] for p in e.get('up', [])}
downs = {p: e['t'] for e in F['events'] for p in e.get('down', [])}
big_prod_ids = [p['id'] for p in F['props'] if p['type'] == 'product' and p.get('height', 8) > 5]
prod = [ups[pid] for pid in big_prod_ids if pid in ups]
cv = F.get('cover', {})
ct = cv.get('t', (prod[0] + 1.6) if prod else F['duration'] * 0.45)


def _is_active(pid: str, t: float) -> bool:
    u = ups.get(pid, 9999)
    d = downs.get(pid, 9999)
    return u <= t <= d


def _scenic_penalty(t: float, shot_station: str) -> tuple[int, int]:
    """Score background cleanliness: avoid big products, large text signs, and centered foreground dolls."""
    penalty = 0
    for p in F['props']:
        if p.get('at') != shot_station or not _is_active(p['id'], t):
            continue
        pt = p.get('type')
        if pt == 'product' and p.get('height', 8) > 5:
            penalty += 100
        elif pt in ('label', 'cart', 'badge'):
            penalty += 25
        elif pt in ('girl', 'boy') and abs(float(p.get('dx', 0))) <= 1.5:
            penalty += 10
    st_kind = F.get('stations', {}).get(shot_station, {}).get('kind', '')
    kind_rank = {'pool': 0, 'meadow': 1, 'room': 2}.get(st_kind, 3)
    return penalty, kind_rank


# Choose the cleanest scenic frame for the sunken cover background
bg_t = cv.get('bg_t')
if bg_t is None:
    cands = []
    for s in F['shots']:
        st_name = s.get('at', '')
        for frac in (0.25, 0.5, 0.75):
            cand_t = s['start'] + frac * (s['end'] - s['start'])
            pen, krank = _scenic_penalty(cand_t, st_name)
            cands.append((pen, krank, abs(cand_t - ct), cand_t))
    bg_t = min(cands)[3] if cands else ct

film_dir = os.path.dirname(os.path.abspath(a.film))
prod_rel = F.get('product', {}).get('image', 'product-cut.png')
prod_src = os.path.join(film_dir, prod_rel)
prod_dst = os.path.join(a.out, 'kich-ban', 'product-cut.png')
if os.path.isfile(prod_src):
    shutil.copy(prod_src, prod_dst)
prod_arg = prod_dst if os.path.isfile(prod_dst) else (prod_src if os.path.isfile(prod_src) else None)

char_kind = cv.get('charKind') or next((p['type'] for p in F['props'] if p['type'] in ('girl', 'boy')), 'girl')

shutil.copy(a.video, os.path.join(a.out, 'video-giay.mp4'))

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cover as C

title = cv.get('title') or next((p['text'] for p in F['props'] if p['type'] == 'label'), 'Review')
sub = cv.get('sub', '')
day = C.datetime.date.fromisoformat(a.date) if a.date else C.today()
key = a.theme or cv.get('theme', 'auto')
key = C.auto_theme(day) if key == 'auto' else key
is_v2 = bool(F.get('acts') or F.get('wipes') or any(v.get('kind') in ('gym', 'date', 'workbench', 'hero') for v in F.get('stations', {}).values()))
# Hard-lock classic Chibi + bia-mua cover template by default regardless of cover.style in film.json;
# papercraft cover requires explicit CLI --cover-style papercraft.
cover_style = a.cover_style or 'chibi'
char_gloves = bool(cv.get('charGloves') or any(p.get('gloves') for p in F.get('props', [])))
tmp = os.path.join(a.out, 'kich-ban', '_cover.jpg')
frame(bg_t, tmp)
C.make(
    tmp,
    title,
    sub,
    key,
    os.path.join(a.out, 'anh-bia.jpg'),
    cv.get('badge'),
    cv.get('ribbon'),
    product=prod_arg,
    char_kind=char_kind,
    style=cover_style,
    char_gloves=char_gloves,
)
extra = [k for k in (a.themes.split(',') if a.themes else cv.get('themes', [])) if k]
for k in extra:
    k = C.auto_theme(day) if k == 'auto' else k
    C.make(
        tmp,
        title,
        sub,
        k,
        os.path.join(a.out, 'anh-bia', f'anh-bia-{k}.jpg'),
        cv.get('badge'),
        None,
        product=prod_arg,
        char_kind=char_kind,
        style=cover_style,
        char_gloves=char_gloves,
    )
os.remove(tmp)

hook = F['shots'][0]['end'] * 0.75
for i, t in enumerate([hook, ct, F['duration'] - 0.6], 1):
    frame(t, os.path.join(a.out, 'xem-truoc', f'{i:02d}.jpg'))
shutil.copy(a.film, os.path.join(a.out, 'kich-ban', 'film.json'))
W = T['words']
with open(os.path.join(a.out, 'kich-ban', 'loi-thoai.txt'), 'w', encoding='utf-8') as f:
    for ln in T['lines']:
        f.write(f"[{ln['s']:6.2f} - {ln['e']:6.2f}] " + ' '.join(W[i]['w'] for i in ln['words']) + '\n')
print(f'delivered -> {a.out}: video-giay.mp4, anh-bia.jpg (bg_t={bg_t:.1f}s, "{title}", {key}{" + " + str(len(extra)) + " more" if extra else ""}), xem-truoc/01-03.jpg, kich-ban/')
