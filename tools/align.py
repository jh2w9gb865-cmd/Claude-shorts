#!/usr/bin/env python3
"""Find where the vocals really start in each sung section and store it as delayMs.

  python3 -I tools/align.py <slug> [--write]
"""
import json, os, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def energy(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
    x = np.frombuffer(raw, dtype=np.float32)
    sr, hop, win = 16000, 160, 1024
    n = (len(x) - win) // hop
    fr = np.lib.stride_tricks.as_strided(x, (n, win), (x.strides[0] * hop, x.strides[0]))
    S = np.abs(np.fft.rfft(fr * np.hanning(win), axis=1))
    f = np.fft.rfftfreq(win, 1 / sr)

    def medfilt(a, k, axis):
        pad = k // 2
        a2 = np.pad(a, [(pad, pad) if i == axis else (0, 0) for i in range(2)], mode="edge")
        return np.median(np.lib.stride_tricks.sliding_window_view(a2, k, axis=axis), axis=-1)

    H = medfilt(S, 17, 0)
    P = medfilt(S, 17, 1)
    Hs = S * (H**2 / (H**2 + P**2 + 1e-9))
    e = Hs[:, (f > 500) & (f < 2500)].sum(1)
    step = 10  # 0.1 s
    ee = e[: len(e) // step * step].reshape(-1, step).mean(1)
    return ee / np.percentile(ee, 95)


def main():
    slug = sys.argv[1]
    p = os.path.join(ROOT, "cartoon", "src", "songs", f"{slug}.json")
    spec = json.load(open(p))
    e = energy(os.path.join(ROOT, "songs", f"{slug}.mp3"))
    on = e > 0.45
    at = 0.0
    out = []
    for s in spec["sections"]:
        a = at
        at += s["ms"] / 1000
        if not s.get("lines") or s["kind"] in ("intro", "outro"):
            continue
        i0 = int(max(0, a - 0.3) * 10)
        delay = 0.0
        for i in range(i0, int((a + 3.5) * 10)):
            if i + 3 < len(on) and on[i : i + 3].all():
                delay = max(0.0, i / 10 - a - 0.1)
                break
        d = int(round(delay * 4)) * 250
        s.pop("delayMs", None)
        if d >= 750:
            s["delayMs"] = min(d, 3000)
        out.append(f"{s['kind'][0]}{a:.0f}:{d}")
    sung = [x for x in spec["sections"] if x.get("lines") and x["kind"] not in ("intro", "outro")]
    ds = sorted(int(o.split(":")[1]) for o in out)
    med = ds[len(ds) // 2]
    if "--global" in sys.argv:
        # single per-song offset: robust against tails of the previous line and instrumental hits
        for x in sung:
            x.pop("delayMs", None)
            if med >= 1000:
                x["delayMs"] = med
    print(slug, "median", med, " ".join(out))
    if "--write" in sys.argv:
        with open(p, "w") as fh:
            json.dump(spec, fh, indent=2, ensure_ascii=False)
            fh.write("\n")


main()
