#!/usr/bin/env python3
"""A batch of paper videos for one product: one product image + several voice files -> one video per voice.

Input folder (e.g. C:\\Users\\PC\\Downloads\\<ngay>\\<san-pham>\\): 1 product image (.png/.webp/.jpg) and N voices
(.wav/.mp3/.m4a, any names). Each voice becomes item <ten>-01, <ten>-02 ... in the order of its file name.

  # 1. prepare every item: voice -> projects/<ten>-NN/voice.wav + timeline.json, film folder with index.html
  python papercraft/scripts/batch.py prep <thu-muc-dau-vao> --name <ten>
  # 2. render all items that have a film.json, one after another, and deliver each into <out>/<voice-name>/
  python papercraft/scripts/batch.py render <thu-muc-dau-vao> --name <ten> [--fast] [--fps 30] [--theme auto] [--themes tet,he]
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
PC = os.path.join(REPO, 'papercraft')
AUDIO = ('.wav', '.mp3', '.m4a', '.aac', '.ogg', '.flac')
if not shutil.which('nvidia-smi'):
    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
    os.environ.setdefault('PAPERCRAFT_SWIFTSHADER', '1')
IMAGE = ('.png', '.webp', '.jpg', '.jpeg')


def items(src, name):
    voices = sorted(f for f in os.listdir(src) if f.lower().endswith(AUDIO))
    if not voices:
        sys.exit(f'batch: no voice file in {src}')
    return [(f'{name}-{i:02d}', os.path.join(src, v), os.path.splitext(v)[0]) for i, v in enumerate(voices, 1)]


def product(src):
    imgs = sorted(f for f in os.listdir(src) if f.lower().endswith(IMAGE))
    if not imgs:
        sys.exit(f'batch: no product image in {src}')
    return os.path.join(src, imgs[0])


def run(cmd, log):
    t0 = time.time()
    log.write('$ ' + ' '.join(cmd) + '\n')
    log.flush()
    r = subprocess.run(cmd, stdout=log, stderr=subprocess.STDOUT, cwd=REPO)
    if r.returncode:
        raise RuntimeError(f'failed ({r.returncode}): {" ".join(cmd[:3])}')
    return time.time() - t0


def prep(a):
    img = product(a.src)
    for key, voice, stem in items(a.src, a.name):
        pj = os.path.join(REPO, 'projects', key)
        os.makedirs(pj, exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', voice, '-ac', '1', '-ar', '16000', os.path.join(pj, 'voice.wav')], check=True)
        shutil.copy(img, os.path.join(pj, 'product' + os.path.splitext(img)[1].lower()))
        fd = os.path.join(PC, 'films', key)
        os.makedirs(fd, exist_ok=True)
        html = open(os.path.join(PC, 'films', 'awsooyor', 'index.html'), encoding='utf-8').read().replace('awsooyor', key)
        open(os.path.join(fd, 'index.html'), 'w', encoding='utf-8').write(html)
        if not os.path.exists(os.path.join(pj, 'timeline.json')):
            subprocess.run([sys.executable, os.path.join(REPO, 'pipeline', 'transcribe.py'), pj], check=True, cwd=REPO)
        T = json.load(open(os.path.join(pj, 'timeline.json'), encoding='utf-8'))
        dur = T.get('duration') or (T['words'][-1]['e'] if T.get('words') else 0)
        print(f'{key}: {stem} ({dur:.1f} s) -> projects/{key}/timeline.json, papercraft/films/{key}/ (film.json: {"có" if os.path.exists(os.path.join(fd, "film.json")) else "chưa có"})')


def render(a):
    out_root = a.out or os.path.join(a.src, 'video-giay')
    os.makedirs(out_root, exist_ok=True)
    log = open(os.path.join(out_root, 'batch-log.txt'), 'a', encoding='utf-8')
    its = items(a.src, a.name)
    cut = next((p for k, _, _ in its for p in [os.path.join(PC, 'films', k, 'product-cut.png')] if os.path.exists(p)), None)
    done, t_all = [], time.time()
    for key, voice, stem in its:
        fd, pj = os.path.join(PC, 'films', key), os.path.join(REPO, 'projects', key)
        dst = os.path.join(out_root, stem)
        if os.path.exists(os.path.join(dst, 'video-giay.mp4')):
            print(f'{key}: đã có, bỏ qua')
            continue
        film_json = os.path.join(fd, 'film.json')
        if not os.path.exists(film_json):
            print(f'{key}: chưa có film.json, bỏ qua')
            continue
        if cut and not os.path.exists(os.path.join(fd, 'product-cut.png')):
            shutil.copy(cut, os.path.join(fd, 'product-cut.png'))
        tmp = os.path.join(fd, 'frames')
        os.makedirs(tmp, exist_ok=True)
        film, wav, tl = os.path.join(tmp, 'film.mp4'), os.path.join(pj, 'voice.wav'), os.path.join(pj, 'timeline.json')
        t0 = time.time()
        print(f'{key}: render ...', flush=True)
        try:
            run([sys.executable, os.path.join(HERE, 'validate_film.py'), film_json], log)
            if a.fast:
                run([sys.executable, os.path.join(HERE, 'fast.py'), fd, wav, film, '--fps', str(a.fps)], log)
            else:
                dur = json.load(open(film_json, encoding='utf-8'))['duration']
                env_cmd = [
                    sys.executable, '-I', os.path.join(HERE, 'capture.py'), PC,
                    '--page', f'films/{key}/index.html', '--out', tmp,
                    '--size', 'reel', f'film:timeline={dur},30', '--audio', '--music-wav', wav,
                ]
                run(env_cmd, log)
            ass = os.path.join(tmp, 'sub.ass')
            run([sys.executable, os.path.join(HERE, 'subtitles.py'), tl, ass, '--film', film_json], log)
            # Use relative forward-slash paths inside FFmpeg ass filter so Windows drive colons (C:\) never break parsing
            rel_ass = os.path.relpath(ass, REPO).replace('\\', '/')
            rel_fonts = os.path.relpath(os.path.join(PC, 'kit', 'fonts'), REPO).replace('\\', '/')
            run([
                'ffmpeg', '-v', 'error', '-y', '-i', film,
                '-vf', f'ass={rel_ass}:fontsdir={rel_fonts}',
                '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy',
                os.path.join(tmp, 'co-phu-de.mp4'),
            ], log)
            run([sys.executable, os.path.join(HERE, 'sfx.py'), film_json, os.path.join(tmp, 'co-phu-de.mp4'), os.path.join(tmp, 'sfx.mp4')], log)
            run([sys.executable, os.path.join(HERE, 'music.py'), os.path.join(tmp, 'sfx.mp4'), os.path.join(tmp, 'nhac.mp4')], log)
            cmd = [sys.executable, os.path.join(HERE, 'deliver.py'), film_json, os.path.join(tmp, 'nhac.mp4'), tl, dst]
            if a.theme:
                cmd += ['--theme', a.theme]
            if a.themes:
                cmd += ['--themes', a.themes]
            if a.date:
                cmd += ['--date', a.date]
            run(cmd, log)
        except RuntimeError as e:
            print(f'{key}: LỖI {e} (xem {out_root}/batch-log.txt)')
            continue
        done.append(key)
        print(f'{key}: xong {time.time() - t0:.0f} s -> {dst}', flush=True)
    print(f'batch: {len(done)} video trong {(time.time() - t_all) / 60:.1f} phút -> {out_root}')


ap = argparse.ArgumentParser()
ap.add_argument('step', choices=['prep', 'render'])
ap.add_argument('src')
ap.add_argument('--name', required=True)
ap.add_argument('--out')
ap.add_argument('--fast', action='store_true')
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--theme')
ap.add_argument('--themes')
ap.add_argument('--date')
a = ap.parse_args()
prep(a) if a.step == 'prep' else render(a)
