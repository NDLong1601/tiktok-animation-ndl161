#!/usr/bin/env python3
"""Fast path for step 7 (render): the film in N segments rendered side by side at a smaller size, joined and scaled back
to 1080x1920, with the voice. The output is a drop-in replacement for capture.py's film.mp4 (same size, fps, audio).

  python3 papercraft/scripts/fast.py papercraft/films/<ten> projects/<ten>/voice.wav film.mp4 [--jobs 4] [--size 720x1280] [--fps 30]

Measured in the cloud (CPU, SwiftShader), 33 s film: normal 1080x1920 ~38 min; fast (720x1280, 4 jobs) ~6-8 min.
The picture is a little softer (scaled up 1.5x with lanczos); TikTok re-encodes to about this sharpness anyway.
--fps 15 halves the time again and gives a stop-motion look (each frame shown twice).
"""
import argparse, json, os, shutil, subprocess, sys, tempfile, time

ap = argparse.ArgumentParser()
ap.add_argument('film_dir'); ap.add_argument('voice'); ap.add_argument('out')
ap.add_argument('--jobs', type=int, default=min(4, os.cpu_count() or 2))
ap.add_argument('--size', default='720x1280')
ap.add_argument('--fps', type=int, default=30)
a = ap.parse_args()

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)                                    # papercraft/
film_dir = os.path.abspath(a.film_dir)
page = os.path.relpath(os.path.join(film_dir, 'index.html'), root)
F = json.load(open(os.path.join(film_dir, 'film.json'), encoding='utf-8'))
total = max(s['end'] for s in F['shots'])

# segments cut on shot boundaries near the even split, so a cut hides any seam
n = max(1, a.jobs)
cuts = [0.0]
bounds = sorted({round(s['start'], 3) for s in F['shots']} - {0.0})
for k in range(1, n):
    want = total * k / n
    c = min(bounds, key=lambda b: abs(b - want)) if bounds else want
    if c > cuts[-1] + 1: cuts.append(c)
cuts.append(total)
# whole frames per segment, so the joined film keeps the timing exactly
fr = [round(c * a.fps) for c in cuts]

tmp = tempfile.mkdtemp(prefix='fast-')
env = dict(os.environ)
env.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
if not shutil.which('nvidia-smi'): env.setdefault('PAPERCRAFT_SWIFTSHADER', '1')
t0 = time.time(); procs = []
for i in range(len(fr) - 1):
    start, sec = fr[i] / a.fps, (fr[i + 1] - fr[i]) / a.fps
    cmd = [sys.executable, '-I', os.path.join(here, 'capture.py'), root, '--page', page, '--out', os.path.join(tmp, f's{i}'),
           '--size', a.size, f'seg:timeline={sec:.4f},{a.fps},{start:.4f}']
    procs.append(subprocess.Popen(cmd, env=env, stdout=open(os.path.join(tmp, f's{i}.log'), 'w'), stderr=subprocess.STDOUT))
print(f'fast: {len(procs)} segments at {a.size} {a.fps} fps, cuts {cuts}', flush=True)
for i, p in enumerate(procs):
    if p.wait(): sys.exit(f'fast: segment {i} failed, see {tmp}/s{i}.log')
print(f'fast: rendered in {time.time() - t0:.0f} s', flush=True)

lst = os.path.join(tmp, 'list.txt')
with open(lst, 'w') as f:
    for i in range(len(procs)): f.write(f"file '{os.path.join(tmp, f's{i}', 'seg.mp4')}'\n")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-i', a.voice,
                '-map', '0:v', '-map', '1:a', '-vf', 'scale=1080:1920:flags=lanczos,fps=30,format=yuv420p',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-profile:v', 'high', '-color_primaries', 'bt709',
                '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', f'{total:.3f}',
                '-movflags', '+faststart', a.out], check=True)
shutil.rmtree(tmp, ignore_errors=True)
print(f'fast: {a.out} in {time.time() - t0:.0f} s total')
