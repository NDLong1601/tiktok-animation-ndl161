"""timeline.json (pipeline/transcribe.py) -> karaoke ASS subtitles for a 1080x1920 paper film.

    python papercraft/scripts/subtitles.py projects/<ten>/timeline.json out.ass [--y 0.665] [--size 70]
Burn in:  ffmpeg -i film.mp4 -vf "ass=out.ass:fontsdir=papercraft/kit/fonts" -c:a copy out.mp4
Each spoken line is shown whole; the word being spoken turns butter-yellow (\\k tags)."""
import argparse, json

ap = argparse.ArgumentParser()
ap.add_argument('timeline'); ap.add_argument('out')
ap.add_argument('--y', type=float, default=0.665, help='middle of the subtitle block, share of the height from the top')
ap.add_argument('--size', type=int, default=70)
a = ap.parse_args()
t = json.load(open(a.timeline, encoding='utf-8'))
W, H = 1080, 1920

def ts(s):
    cs = max(0, round(s * 100)); h, cs = divmod(cs, 360000); m, cs = divmod(cs, 6000); sec, cs = divmod(cs, 100)
    return f'{h}:{m:02d}:{sec:02d}.{cs:02d}'

head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,BVPSub,{a.size},&H005CC9F2,&H00FFFFFF,&H002A2A3B,&H64000000,0,0,0,0,100,100,1,0,1,9,3,5,130,130,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
W_ = t['words']; rows = []
for ln in t['lines']:
    ws = [W_[i] for i in ln['words']]
    if not ws: continue
    s0, e0 = ln['s'], ln['e']
    parts, cur = [], s0
    for w in ws:
        k = max(1, round((w['e'] if 'e' in w else w['s'] + 0.2) * 100 - cur * 100)); cur = cur + k / 100
        parts.append(f'{{\\k{k}}}{w["w"].upper()}')
    # break into two rows near the middle when long
    if len(ws) > 5:
        mid = (len(parts) + 1) // 2; parts[mid] = '\\N' + parts[mid]
    rows.append(f'Dialogue: 0,{ts(s0)},{ts(e0)},Sub,,0,0,0,,{{\\pos({W // 2},{round(H * a.y)})\\fad(60,40)}}' + ' '.join(parts))
open(a.out, 'w', encoding='utf-8').write(head + '\n'.join(rows) + '\n')
print(f'{len(rows)} lines -> {a.out}')
