#!/usr/bin/env python3
"""Tạo bộ hiệu ứng âm thanh (SFX) bằng tổng hợp số, không cần tải về, không lo bản quyền.

    python3 pipeline/make_sfx.py            -> public/sfx/*.wav

Chỉ cần numpy. Muốn dùng SFX thật (Freesound, Pixabay...), đặt file .wav cùng tên vào public/sfx/ để thay thế.
"""
import wave
from pathlib import Path

import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "sfx"
rng = np.random.default_rng(7)


def t_(dur):
    return np.arange(int(SR * dur)) / SR


def env_ad(n, a=0.005, d=None, curve=4.0):
    t = np.arange(n) / SR
    att = np.clip(t / max(a, 1e-4), 0, 1)
    dec = np.exp(-curve * t / (d or (n / SR)))
    return att * dec


def bandpass(x, lo, hi):
    """lọc dải bằng FFT; lo/hi có thể là mảng theo thời gian -> xử lý từng khúc"""
    if np.isscalar(lo):
        X = np.fft.rfft(x)
        f = np.fft.rfftfreq(len(x), 1 / SR)
        m = (f >= lo) & (f <= hi)
        sm = np.convolve(m.astype(float), np.hanning(31) / np.hanning(31).sum(), "same")
        return np.fft.irfft(X * sm, len(x))
    out = np.zeros_like(x)
    blk = 1024
    win = np.hanning(blk * 2)
    for i in range(0, len(x), blk):
        seg = x[max(0, i - blk // 2): i + blk + blk // 2]
        k = min(i, len(lo) - 1)
        y = bandpass(seg, lo[k], hi[k])
        start = i - max(0, i - blk // 2)
        out[i: i + blk] += y[start: start + blk][: len(out[i: i + blk])]
    return out


def bell(freq, dur, partials=((1, 1), (2.76, 0.4), (5.4, 0.2), (8.93, 0.08)), decay=5):
    t = t_(dur)
    y = sum(a * np.sin(2 * np.pi * freq * p * t) * np.exp(-decay * p ** 0.5 * t / dur) for p, a in partials)
    return y * np.clip(t / 0.003, 0, 1)


def chirp(f0, f1, dur, shape="exp"):
    t = t_(dur)
    if shape == "exp":
        f = f0 * (f1 / f0) ** (t / dur)
    else:
        f = f0 + (f1 - f0) * t / dur
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph), f


def mix(dur, *parts):
    y = np.zeros(int(SR * dur))
    for start, sig in parts:
        i = int(start * SR)
        n = min(len(sig), len(y) - i)
        if n > 0:
            y[i: i + n] += sig[:n]
    return y


def norm(y, peak=0.9):
    m = np.max(np.abs(y)) or 1
    fade = np.ones_like(y)
    k = min(len(y), int(0.01 * SR))
    fade[-k:] = np.linspace(1, 0, k)
    return y / m * peak * fade


def save(name, y, force=False):
    OUT.mkdir(parents=True, exist_ok=True)
    target = OUT / f"{name}.wav"
    if not force and target.exists():
        print(f"{name}.wav  (giữ bản Mixkit/hiện có)")
        return
    y = np.int16(np.clip(norm(y), -1, 1) * 32767)
    with wave.open(str(target), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(y.tobytes())
    print(f"{name}.wav  {len(y) / SR:.2f}s")


def whoosh(dur=0.42, lo=300, hi=4000):
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    center = lo + (hi - lo) * np.sin(np.pi * t / dur) ** 1.5
    y = bandpass(noise, center * 0.6, center * 1.6)
    return y * np.sin(np.pi * t / dur) ** 2


def main():
    # chuyển cảnh
    save("whoosh", whoosh(0.4, 400, 3200))
    save("swoosh_air", whoosh(0.8, 800, 6000) + 0.3 * whoosh(0.8, 300, 1200))
    # nhãn chữ / xuất hiện
    s, _ = chirp(900, 260, 0.11)
    click = rng.standard_normal(int(0.004 * SR)) * np.linspace(1, 0, int(0.004 * SR))
    save("pop", mix(0.14, (0, s * env_ad(len(s), 0.002, 0.11, 3)), (0, click * 0.15)))
    # lấp lánh
    notes = [2093, 2637, 3136, 4186, 3520]
    save("twinkle", mix(0.9, *[(i * 0.06, 0.6 * bell(f, 0.55, decay=6)) for i, f in enumerate(notes)]))
    # ding sản phẩm
    save("ding", mix(1.4, (0, bell(1318.5, 1.4, decay=4)), (0.0, 0.5 * bell(1975.5, 1.2, decay=5))))
    # ka-ching giá / ưu đãi
    nb = rng.standard_normal(int(0.08 * SR)) * env_ad(int(0.08 * SR), 0.001, 0.08, 6)
    save("cash", mix(1.0, (0, bandpass(nb, 2000, 9000) * 0.8), (0.07, bell(2637, 0.8, decay=5)), (0.16, bell(3520, 0.8, decay=5))))
    # bong bóng
    parts = []
    for i in range(7):
        c, _ = chirp(280 + rng.random() * 300, 900 + rng.random() * 700, 0.06)
        parts.append((i * 0.07 + rng.random() * 0.04, c * env_ad(len(c), 0.002, 0.06, 3) * (0.6 + rng.random() * 0.4)))
    save("bubble", mix(0.65, *parts))
    # bọt (xoa xoa)
    n = int(0.9 * SR)
    tt = np.arange(n) / SR
    sq = bandpass(rng.standard_normal(n), 500, 3500) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * tt)) ** 2
    pops = []
    for k in range(6):
        c, _ = chirp(500 + 120 * k, 1400 + 150 * k, 0.04)
        pops.append((0.08 + 0.13 * k, c * env_ad(len(c), 0.001, 0.04, 4) * 0.35))
    sq = sq + mix(0.9, *pops)
    save("squish", sq * np.sin(np.pi * tt / 0.9))
    # giọt nước
    parts = []
    for i, st in enumerate([0, 0.22, 0.38]):
        c, _ = chirp(700 + 150 * i, 1700 + 200 * i, 0.07)
        parts.append((st, c * env_ad(len(c), 0.001, 0.07, 4)))
    save("drip", mix(0.6, *parts))
    # boing (tim, dễ thương)
    tt = t_(0.6)
    f = 260 + 140 * np.exp(-3 * tt) * np.sin(2 * np.pi * 9 * tt) + 120 * tt
    save("boing", np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.005, 0.6, 3))
    # còi trượt xuống (xấu hổ) / lên (ngạc nhiên)
    tt = t_(0.55)
    f = 1100 * (0.38) ** (tt / 0.55) * (1 + 0.012 * np.sin(2 * np.pi * 6 * tt))
    sw = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.15 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    save("slide_down", sw * np.sin(np.pi * tt / 0.55) ** 0.5)
    f = 420 * (2.8) ** (tt / 0.55)
    sw = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.15 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    save("slide_up", sw * np.sin(np.pi * tt / 0.55) ** 0.5)
    # wah wah (buồn)
    def brass(freq, dur):
        tt = t_(dur)
        fr = freq * (1 - 0.06 * tt / dur)
        ph = 2 * np.pi * np.cumsum(fr) / SR
        saw = sum(np.sin(k * ph) / k * (0.85 ** k) for k in range(1, 12))
        wah = 0.5 + 0.5 * np.sin(2 * np.pi * 4 * tt - np.pi / 2)
        return saw * (0.4 + 0.6 * wah) * np.clip(tt / 0.03, 0, 1) * np.clip((dur - tt) / 0.06, 0, 1)
    save("sad", mix(1.5, (0, brass(311, 0.42)), (0.45, brass(293, 0.42)), (0.9, brass(262, 0.6))))
    # click giỏ hàng
    s, _ = chirp(1800, 900, 0.03)
    save("click", mix(0.25, (0, s * env_ad(len(s), 0.001, 0.03, 4)), (0.06, chirp(1200, 2400, 0.05)[0] * env_ad(int(0.05 * SR), 0.002, 0.05, 3) * 0.7)))
    # shimmer (flash, da sáng)
    n = int(1.0 * SR)
    tt = np.arange(n) / SR
    sh = bandpass(rng.standard_normal(n), 5000, 12000) * np.exp(-3 * tt) * 0.5
    sh += mix(1.0, *[(0.02 + 0.05 * i, 0.35 * bell(3000 + 400 * i, 0.5, decay=6)) for i in range(6)])
    save("shimmer", sh)


if __name__ == "__main__":
    main()
