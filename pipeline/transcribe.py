#!/usr/bin/env python3
"""Bóc lời thoại tiếng Việt kèm mốc thời gian từng từ + đường biên độ giọng (để nhép miệng).

Cách dùng:
    python3 pipeline/transcribe.py projects/<ten-du-an>

Đầu vào : projects/<ten>/voice.(wav|mp3|m4a)
Đầu ra  : projects/<ten>/timeline.json
          { duration, fps, words:[{w,s,e}], lines:[{s,e,words:[i..]}], env:[0..1 mỗi khung hình] }

Mô hình: sherpa-onnx zipformer tiếng Việt (tải tự động từ GitHub release lần đầu, ~250 MB).
Cài đặt: pip install sherpa-onnx numpy   (cần ffmpeg trong PATH)
"""
import json, os, subprocess, sys, tarfile, tempfile, urllib.request, wave
from pathlib import Path

import numpy as np

FPS = 30
MODEL = "sherpa-onnx-zipformer-vi-2025-04-20"
URL = f"https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/{MODEL}.tar.bz2"
CACHE = Path(os.environ.get("TTA_CACHE", Path.home() / ".cache" / "tiktok-anim"))


def ensure_model() -> Path:
    d = CACHE / MODEL
    if (d / "tokens.txt").exists():
        return d
    CACHE.mkdir(parents=True, exist_ok=True)
    tmp = CACHE / f"{MODEL}.tar.bz2"
    print(f"Đang tải mô hình nhận dạng giọng nói: {URL}")
    urllib.request.urlretrieve(URL, tmp)
    with tarfile.open(tmp) as t:
        t.extractall(CACHE)
    tmp.unlink()
    return d


def find_voice(proj: Path) -> Path:
    for ext in ("wav", "mp3", "m4a", "aac", "ogg", "flac"):
        for p in proj.glob(f"*.{ext}"):
            if p.stem.lower() in ("voice", "giong", "audio") or ext == "wav":
                return p
    sys.exit(f"Không thấy file voice trong {proj}")


def load_16k(src: Path) -> np.ndarray:
    with tempfile.TemporaryDirectory() as td:
        out = Path(td) / "a.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-ac", "1", "-ar", "16000", str(out)], check=True)
        with wave.open(str(out)) as w:
            return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def recognize(x: np.ndarray, d: Path):
    import sherpa_onnx
    r = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=str(d / "encoder-epoch-12-avg-8.onnx"), decoder=str(d / "decoder-epoch-12-avg-8.onnx"),
        joiner=str(d / "joiner-epoch-12-avg-8.onnx"), tokens=str(d / "tokens.txt"),
        num_threads=os.cpu_count() or 2, decoding_method="modified_beam_search")
    words = []
    # chia đoạn 25 giây có chồng lấp nhỏ để xử lý được voice dài 2 phút
    seg, step = 25 * 16000, 25 * 16000
    for off in range(0, len(x), step):
        s = r.create_stream()
        s.accept_waveform(16000, x[off: off + seg])
        r.decode_stream(s)
        res = s.result
        for tok, t in zip(res.tokens, res.timestamps):
            t = t + off / 16000
            if tok.startswith(" ") or tok.startswith("▁") or not words:
                words.append({"w": tok.strip(" ▁"), "s": round(t, 3)})
            else:
                words[-1]["w"] += tok
    return words


def finish(words, dur):
    for i, w in enumerate(words):
        nxt = words[i + 1]["s"] if i + 1 < len(words) else dur
        w["e"] = round(min(nxt, w["s"] + 0.35), 3)
        w["w"] = w["w"].lower()
    # chia câu: ngắt khi khoảng cách giữa 2 lần bắt đầu từ > 0.42s (có chỗ nghỉ) hoặc quá 10 từ
    lines, cur = [], []
    for i, w in enumerate(words):
        if cur and (w["s"] - words[cur[-1]]["s"] > 0.42 or len(cur) >= 10):
            lines.append(cur); cur = []
        cur.append(i)
    if cur:
        lines.append(cur)
    return [{"s": words[l[0]]["s"], "e": words[l[-1]]["e"], "words": l} for l in lines]


def envelope(x: np.ndarray, dur: float):
    n = int(np.ceil(dur * FPS))
    hop = 16000 / FPS
    env = []
    for f in range(n):
        a = x[int(f * hop): int((f + 1) * hop)]
        env.append(float(np.sqrt((a ** 2).mean())) if len(a) else 0.0)
    env = np.array(env)
    p = np.percentile(env, 95) or 1
    return [round(float(v), 3) for v in np.clip(env / p, 0, 1)]


def main():
    proj = Path(sys.argv[1])
    voice = find_voice(proj)
    x = load_16k(voice)
    dur = round(len(x) / 16000, 3)
    words = recognize(x, ensure_model())
    lines = finish(words, dur)
    out = {"duration": dur, "fps": FPS, "voice": voice.name, "words": words, "lines": lines, "env": envelope(x, dur)}
    (proj / "timeline.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"{dur}s, {len(words)} từ, {len(lines)} câu -> {proj/'timeline.json'}")
    for l in lines:
        print(f"[{l['s']:6.2f}-{l['e']:6.2f}] " + " ".join(words[i]["w"] for i in l["words"]))


if __name__ == "__main__":
    main()
