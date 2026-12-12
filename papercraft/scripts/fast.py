#!/usr/bin/env python3
"""Fast parallel renderer for step 7 (Diorama V2):
- Splits the film on shot boundaries across N parallel workers.
- Auto-selects native `1080x1920` when a hardware GPU (`nvidia-smi`) is detected (falls back to `720x1280` on CPU SwiftShader).
- Passes `--audio` to `capture.py` so procedural cardstock flap & hinge foley (`PaperSound`) is preserved in every segment,
  then mixes the concatenated paper foley gently under `voice.wav`!

  python papercraft/scripts/fast.py papercraft/films/<ten> projects/<ten>/voice.wav film.mp4 [--jobs 4] [--size auto] [--fps 30]
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

has_gpu = bool(shutil.which('nvidia-smi'))

ap = argparse.ArgumentParser()
ap.add_argument('film_dir')
ap.add_argument('voice')
ap.add_argument('out')
ap.add_argument('--jobs', type=int, default=min(3 if has_gpu else 4, os.cpu_count() or 2))
ap.add_argument('--size', default='auto', help='auto = 1080x1920 on GPU, 720x1280 on CPU')
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--no-paper-audio', action='store_true', help='disable procedural PaperSound flap foley')
a = ap.parse_args()

render_size = ('1080x1920' if has_gpu else '720x1280') if a.size == 'auto' else a.size

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)  # papercraft/
film_dir = os.path.abspath(a.film_dir)
page = os.path.relpath(os.path.join(film_dir, 'index.html'), root).replace('\\', '/')
F = json.load(open(os.path.join(film_dir, 'film.json'), encoding='utf-8'))
total = max(s['end'] for s in F['shots'])

# Cut segments on shot boundaries near the even split so a cut hides any seam
n = max(1, a.jobs)
cuts = [0.0]
bounds = sorted({round(s['start'], 3) for s in F['shots']} - {0.0})
for k in range(1, n):
    want = total * k / n
    c = min(bounds, key=lambda b: abs(b - want)) if bounds else want
    if c > cuts[-1] + 1.0:
        cuts.append(c)
cuts.append(total)
fr = [round(c * a.fps) for c in cuts]

tmp = tempfile.mkdtemp(prefix='fast-')
env = dict(os.environ)
if not has_gpu:
    env.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
    env.setdefault('PAPERCRAFT_SWIFTSHADER', '1')

t0 = time.time()
procs = []
for i in range(len(fr) - 1):
    start, sec = fr[i] / a.fps, (fr[i + 1] - fr[i]) / a.fps
    cmd = [
        sys.executable, '-I', os.path.join(here, 'capture.py'), root,
        '--page', page, '--out', os.path.join(tmp, f's{i}'),
        '--size', render_size, f'seg:timeline={sec:.4f},{a.fps},{start:.4f}',
    ]
    if not a.no_paper_audio:
        cmd.append('--audio')
    procs.append(subprocess.Popen(cmd, env=env, stdout=open(os.path.join(tmp, f's{i}.log'), 'w', encoding='utf-8'), stderr=subprocess.STDOUT))

print(f'fast: {len(procs)} segments at {render_size} {a.fps} fps (GPU={has_gpu}), cuts {cuts}', flush=True)
for i, p in enumerate(procs):
    if p.wait():
        log_txt = open(os.path.join(tmp, f's{i}.log'), encoding='utf-8', errors='replace').read()[-1200:]
        sys.exit(f'fast: segment {i} failed:\n{log_txt}')
print(f'fast: segments rendered in {time.time() - t0:.1f} s', flush=True)

# Check if all segments carry an audio track (PaperSound foley)
def has_audio_stream(mp4_path: str) -> bool:
    r = subprocess.run(
        ['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', mp4_path],
        capture_output=True, text=True,
    )
    return bool(r.stdout.strip())

seg_paths = [os.path.join(tmp, f's{i}', 'seg.mp4') for i in range(len(procs))]
all_have_paper_audio = (not a.no_paper_audio) and all(has_audio_stream(sp) for sp in seg_paths)

lst = os.path.join(tmp, 'list.txt')
with open(lst, 'w', encoding='utf-8') as f:
    for sp in seg_paths:
        safe_p = sp.replace('\\', '/')
        f.write(f"file '{safe_p}'\n")

os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
vf = 'fps=30,format=yuv420p' if render_size == '1080x1920' else 'scale=1080:1920:flags=lanczos,fps=30,format=yuv420p'

if all_have_paper_audio:
    # Mix subtle procedural paper-flap foley (+4 dB over quiet kit baseline) underneath clear normalized voice
    af = '[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=4dB[pa];[1:a]aformat=sample_rates=48000:channel_layouts=stereo[va];[va][pa]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95:latency=1[aout]'
    ff_cmd = [
        'ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-i', a.voice,
        '-filter_complex', af, '-map', '0:v', '-map', '[aout]', '-vf', vf,
    ]
else:
    ff_cmd = [
        'ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-i', a.voice,
        '-map', '0:v', '-map', '1:a', '-vf', vf,
    ]

ff_cmd += [
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-profile:v', 'high',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-t', f'{total:.3f}', '-movflags', '+faststart', a.out,
]
subprocess.run(ff_cmd, check=True)
shutil.rmtree(tmp, ignore_errors=True)
print(f'fast: {a.out} (paper_foley={all_have_paper_audio}) in {time.time() - t0:.1f} s total')
