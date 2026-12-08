"""Package a finished paper film into the delivery folder, the same layout every time:

    <out>/video-giay.mp4            the film (subtitles, sound effects, music)
    <out>/anh-bia.jpg               1080x1920 cover: the film's frame at cover.t with the title on a cut-paper card
    <out>/xem-truoc/01.jpg ...      3 preview frames (hook, product, call to action)
    <out>/kich-ban/film.json        the script the film was built from
    <out>/kich-ban/loi-thoai.txt    the spoken lines with their times

    python papercraft/scripts/deliver.py papercraft/films/<ten>/film.json video-giay-nhac.mp4 projects/<ten>/timeline.json <out>
film.json "cover": { "t": seconds, "title": "2-5 words", "sub": "optional line", "theme": "auto" | key, "themes": [keys],
 "badge": "-30%" } (t default: the first product shot). Themes: python papercraft/scripts/cover.py --list
    <out>/anh-bia/anh-bia-<theme>.jpg   extra covers when cover.themes / --themes is given"""
import argparse, json, os, shutil, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument('film'); ap.add_argument('video'); ap.add_argument('timeline'); ap.add_argument('out')
ap.add_argument('--theme', help='cover theme (cover.py --list), default film.json cover.theme or auto')
ap.add_argument('--themes', help='extra covers, comma list, into anh-bia/')
ap.add_argument('--date', help='posting date YYYY-MM-DD for theme auto')
a = ap.parse_args()
F = json.load(open(a.film, encoding='utf-8')); T = json.load(open(a.timeline, encoding='utf-8'))
FONT = os.path.join(os.path.dirname(__file__), '..', 'kit', 'fonts', 'BVPSub.ttf')
os.makedirs(os.path.join(a.out, 'xem-truoc'), exist_ok=True); os.makedirs(os.path.join(a.out, 'kich-ban'), exist_ok=True)

def frame(t, path):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', a.video, '-frames:v', '1', '-q:v', '2', path], check=True)

ups = {p: e['t'] for e in F['events'] for p in e.get('up', [])}
prod = [ups[p['id']] for p in F['props'] if p['type'] == 'product' and p['id'] in ups and p.get('height', 8) > 5]
cv = F.get('cover', {})
ct = cv.get('t', (prod[0] + 1.6) if prod else F['duration'] * 0.45)
shutil.copy(a.video, os.path.join(a.out, 'video-giay.mp4'))

# the cover (scripts/cover.py): the frame at cover.t, a theme (season, holiday, sale day; "auto" = by today's date),
# the title on a cut-paper card. cover.themes adds more covers into anh-bia/ (one per theme) to pick from.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cover as C
title = cv.get('title') or next((p['text'] for p in F['props'] if p['type'] == 'label'), 'Review')
sub = cv.get('sub', '')
day = C.datetime.date.fromisoformat(a.date) if a.date else C.today()
key = a.theme or cv.get('theme', 'auto'); key = C.auto_theme(day) if key == 'auto' else key
tmp = os.path.join(a.out, 'kich-ban', '_cover.jpg'); frame(ct, tmp)
C.make(tmp, title, sub, key, os.path.join(a.out, 'anh-bia.jpg'), cv.get('badge'), cv.get('ribbon'))
extra = [k for k in (a.themes.split(',') if a.themes else cv.get('themes', [])) if k]
for k in extra:
    k = C.auto_theme(day) if k == 'auto' else k
    C.make(tmp, title, sub, k, os.path.join(a.out, 'anh-bia', f'anh-bia-{k}.jpg'), cv.get('badge'), None)
os.remove(tmp)

hook = F['shots'][0]['end'] * 0.75
for i, t in enumerate([hook, ct, F['duration'] - 0.6], 1): frame(t, os.path.join(a.out, 'xem-truoc', f'{i:02d}.jpg'))
shutil.copy(a.film, os.path.join(a.out, 'kich-ban', 'film.json'))
W = T['words']
with open(os.path.join(a.out, 'kich-ban', 'loi-thoai.txt'), 'w', encoding='utf-8') as f:
    for ln in T['lines']: f.write(f"[{ln['s']:6.2f} - {ln['e']:6.2f}] " + ' '.join(W[i]['w'] for i in ln['words']) + '\n')
print(f'delivered -> {a.out}: video-giay.mp4, anh-bia.jpg (t={ct:.1f}s, "{title}", {key}{" + " + str(len(extra)) + " more" if extra else ""}), xem-truoc/01-03.jpg, kich-ban/')
