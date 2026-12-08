"""Package a finished paper film into the delivery folder, the same layout every time:

    <out>/video-giay.mp4            the film (subtitles, sound effects, music)
    <out>/anh-bia.jpg               1080x1920 cover: the film's frame at cover.t with the title on a cut-paper card
    <out>/xem-truoc/01.jpg ...      3 preview frames (hook, product, call to action)
    <out>/kich-ban/film.json        the script the film was built from
    <out>/kich-ban/loi-thoai.txt    the spoken lines with their times

    python papercraft/scripts/deliver.py papercraft/films/<ten>/film.json video-giay-nhac.mp4 projects/<ten>/timeline.json <out>
film.json "cover": { "t": seconds, "title": "2-5 words", "sub": "optional line" } (default: the first product shot)."""
import argparse, json, os, shutil, subprocess
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument('film'); ap.add_argument('video'); ap.add_argument('timeline'); ap.add_argument('out')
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

# the cover: the frame, a soft cream glow at the top, the title cut from paper (cream card, coral letters, soft shadow)
tmp = os.path.join(a.out, 'kich-ban', '_cover.jpg'); frame(ct, tmp)
im = Image.open(tmp).convert('RGB').resize((1080, 1920)); os.remove(tmp)
title = cv.get('title') or next((p['text'] for p in F['props'] if p['type'] == 'label'), 'Review')
sub = cv.get('sub', '')
d0 = ImageDraw.Draw(im)
def fit(text, maxw, size):
    while size > 40:
        f = ImageFont.truetype(FONT, size)
        if d0.textlength(text, font=f) <= maxw: return f
        size -= 4
    return ImageFont.truetype(FONT, size)
ft = fit(title.upper(), 860, 128); w = d0.textlength(title.upper(), font=ft)
bw, bh = int(w + 110), 128 + 90; x0, y0 = (1080 - bw) // 2, 250
sh = Image.new('L', im.size, 0); ImageDraw.Draw(sh).rounded_rectangle([x0 + 10, y0 + 16, x0 + bw + 10, y0 + bh + 16], 46, fill=150)
im.paste(Image.new('RGB', im.size, (80, 40, 30)), (0, 0), sh.filter(ImageFilter.GaussianBlur(14)))
d = ImageDraw.Draw(im)
d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], 46, fill=(251, 244, 228), outline=(90, 52, 30), width=5)
d.rounded_rectangle([x0 + 14, y0 + 14, x0 + bw - 14, y0 + bh - 14], 36, outline=(236, 214, 186), width=3)
d.text((540, y0 + bh // 2 + 4), title.upper(), font=ft, fill=(232, 112, 95), anchor='mm', stroke_width=2, stroke_fill=(150, 60, 45))
if sub:
    fs = fit(sub, 900, 64)
    d.text((540, y0 + bh + 70), sub, font=fs, fill=(255, 255, 255), anchor='mm', stroke_width=7, stroke_fill=(42, 42, 59))
im.save(os.path.join(a.out, 'anh-bia.jpg'), quality=92)

hook = F['shots'][0]['end'] * 0.75
for i, t in enumerate([hook, ct, F['duration'] - 0.6], 1): frame(t, os.path.join(a.out, 'xem-truoc', f'{i:02d}.jpg'))
shutil.copy(a.film, os.path.join(a.out, 'kich-ban', 'film.json'))
W = T['words']
with open(os.path.join(a.out, 'kich-ban', 'loi-thoai.txt'), 'w', encoding='utf-8') as f:
    for ln in T['lines']: f.write(f"[{ln['s']:6.2f} - {ln['e']:6.2f}] " + ' '.join(W[i]['w'] for i in ln['words']) + '\n')
print(f'delivered -> {a.out}: video-giay.mp4, anh-bia.jpg (t={ct:.1f}s, "{title}"), xem-truoc/01-03.jpg, kich-ban/')
