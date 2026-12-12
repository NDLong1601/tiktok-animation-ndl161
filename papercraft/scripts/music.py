"""Lay a background-music bed under a finished paper film: looped with a crossfade to the film's length, about 17 dB
under the mix, ducked further while the voice speaks (sidechain), faded in and out.

    python papercraft/scripts/music.py video-giay.mp4 out.mp4 [--music papercraft/kit/music/energetic.mp3] [--db -17] [--xfade 1.5]
Run it last (after subtitles.py and sfx.py): the voice in the film's audio keys the ducking."""
import argparse, json, math, subprocess

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('out')
ap.add_argument('--music', default='papercraft/kit/music/energetic.mp3')
ap.add_argument('--db', type=float, default=-11.0, help='music gain in dB (the tracks are mastered loud, about -10 LUFS)')
ap.add_argument('--xfade', type=float, default=1.5, help='crossfade at each loop seam, seconds')
a = ap.parse_args()
dur = lambda f: float(json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', f], capture_output=True, text=True).stdout)['format']['duration'])
V, M = dur(a.video), dur(a.music)
n = max(1, math.ceil((V + a.xfade) / max(0.1, M - a.xfade)))       # copies needed to cover the film, seams overlapping
ins = sum((['-i', a.music] for _ in range(n)), [])
f, last = [], '[1:a]'
for i in range(1, n):
    f.append(f'{last}[{i + 1}:a]acrossfade=d={a.xfade}:c1=tri:c2=tri[x{i}]'); last = f'[x{i}]'
f.append(f'{last}atrim=0:{V:.3f},asetpts=N/SR/TB,volume={a.db}dB,afade=t=in:d=0.4,afade=t=out:st={max(0, V - 1.2):.3f}:d=1.2[m]')
f.append('[0:a]asplit[v][key]')
f.append('[m][key]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[md]')
f.append('[v][md]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95:latency=1[a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.video, *ins, '-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', a.out], check=True)
print(f'music {a.music} ({M:.1f} s x{n}, crossfade {a.xfade} s, {a.db} dB, ducked under the voice) -> {a.out}')
