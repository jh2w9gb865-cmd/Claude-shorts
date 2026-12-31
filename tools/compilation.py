#!/usr/bin/env python3
"""Long compilation videos ("sbornik") made from finished songs and stories, no new audio.

  python3 -I tools/compilation.py render <slug>   # Wide renders of missing parts, then the joined video
  python3 -I tools/compilation.py art <slug>      # thumbnail 1280x720 + 9:16 cover
  python3 -I tools/compilation.py short <slug>    # a ~40 s Short from the new songs' Shorts
  python3 -I tools/compilation.py package <slug>  # .srt (shifted per part) + chapters + metadata .md

Compilations are listed in tools/compilations.json. Each song is cut so that the singing starts
about 1 s into its part (the old 6-8 s intros are skipped).
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CART = os.path.join(ROOT, "cartoon")
B = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
LEAD = 1.2  # seconds of music left before the first sung line


def comp(slug):
    return json.load(open(os.path.join(ROOT, "tools", "compilations.json")))[slug]


def part_spec(p):
    for kind in ("songs", "stories"):
        f = os.path.join(CART, "src", kind, f"{p}.json")
        if os.path.exists(f):
            return kind, json.load(open(f))
    raise SystemExit(f"no spec for {p}")


def dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).decode())


def wide(p):
    return os.path.join(ROOT, "publishing", p, f"{p}-16x9.mp4")


def trim_start(p):
    kind, s = part_spec(p)
    if kind != "songs":
        return 0.0
    sec = s["sections"]
    if sec[0]["kind"] != "intro" or sec[0]["ms"] <= 3000:
        return 0.0
    first = next(x for x in sec if x.get("lines") and x["kind"] not in ("intro", "outro"))
    return max(0.0, sec[0]["ms"] / 1000 + first.get("delayMs", 0) / 1000 - LEAD)


def parts(slug):
    out, t = [], 0.0
    for p in comp(slug)["parts"]:
        a = trim_start(p)
        d = (dur(wide(p)) if os.path.exists(wide(p)) else part_spec(p)[1]["durationFrames"] / 30) - a
        out.append({"slug": p, "trim": a, "start": t, "dur": d})
        t += d
    return out


def prep(slug):
    """Wide renders of the parts whose audio already exists (no joining)."""
    render(slug, join=False)


def render(slug, join=True):
    os.makedirs(os.path.join(ROOT, "publishing", slug), exist_ok=True)
    for p in comp(slug)["parts"]:
        if os.path.exists(wide(p)):
            continue
        kind, s = part_spec(p)
        audio = os.path.join(CART, "public", s.get("audio", "")) if kind == "songs" else None
        if audio and not os.path.exists(audio):
            print("skip (no audio yet)", p, flush=True)
            continue
        os.makedirs(os.path.dirname(wide(p)), exist_ok=True)
        raw = wide(p) + ".raw.mp4"
        subprocess.run(["npx", "remotion", "render", f"{s['id']}Wide", raw, "--is-production=false", f"--browser-executable={B}", "--log=error",
                        "--jpeg-quality=95", "--audio-bitrate=320k", "--crf=14", "--concurrency=4"], cwd=CART, check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy",
                        "-movflags", "+faststart", wide(p)], check=True)
        os.remove(raw)
        print("rendered", p, flush=True)
    if not join:
        return
    ps = parts(slug)
    args, fl = [], []
    for i, x in enumerate(ps):
        args += ["-ss", f"{x['trim']:.3f}", "-i", wide(x["slug"])]
        d = x["dur"]
        fl.append(f"[{i}:v]settb=AVTB,setpts=PTS-STARTPTS,fps=30,format=yuv420p,fade=t=in:st=0:d=0.25,fade=t=out:st={d - 0.35:.3f}:d=0.35[v{i}];"
                  f"[{i}:a]asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:st=0:d=0.25,afade=t=out:st={d - 0.5:.3f}:d=0.5[a{i}]")
    fl.append("".join(f"[v{i}][a{i}]" for i in range(len(ps))) + f"concat=n={len(ps)}:v=1:a=1[v][a]")
    out = os.path.join(ROOT, "publishing", slug, f"{slug}-16x9.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", ";".join(fl), "-map", "[v]", "-map", "[a]",
                    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-profile:v", "high", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True)
    phone = out.replace("-16x9.mp4", "-16x9-phone.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-vf", "scale=1280:720", "-c:v", "libx264", "-preset", "medium", "-crf", "26",
                    "-maxrate", "1500k", "-bufsize", "3M", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", phone], check=True)
    print("joined", slug, round(dur(out) / 60, 1), "min", flush=True)


def ts(t, sep=","):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02}{sep}{ms:03}"


def mmss(t):
    t = int(t)
    return f"{t // 3600}:{t // 60 % 60:02}:{t % 60:02}" if t >= 3600 else f"{t // 60}:{t % 60:02}"


def read_srt(path):
    blocks = open(path, encoding="utf-8").read().strip().split("\n\n")
    out = []
    for b in blocks:
        ls = b.strip().split("\n")
        if len(ls) < 3:
            continue

        def sec(x):
            h, m, r = x.strip().split(":")
            s, ms = r.split(",")
            return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000

        a, b2 = ls[1].split("-->")
        out.append((sec(a), sec(b2), "\n".join(ls[2:])))
    return out


def title_of(p):
    kind, s = part_spec(p)
    t = s.get("meta", {}).get("song") if kind == "songs" else None
    return t or " ".join(s["title"]["landscape"])


def package(slug):
    c = comp(slug)
    ps = parts(slug)
    lines = []
    for x in ps:
        f = os.path.join(ROOT, "publishing", x["slug"], f"{x['slug']}.en.srt")
        for a, b, txt in read_srt(f):
            a2, b2 = a - x["trim"] + x["start"], b - x["trim"] + x["start"]
            if b - x["trim"] <= 0.2 or a - x["trim"] >= x["dur"]:
                continue
            lines.append((max(a2, x["start"]), min(b2, x["start"] + x["dur"]), txt))
    P = os.path.join(ROOT, "publishing", slug)
    with open(os.path.join(P, f"{slug}.en.srt"), "w", encoding="utf-8") as fh:
        for i, (a, b, txt) in enumerate(lines, 1):
            fh.write(f"{i}\n{ts(a)} --> {ts(b)}\n{txt}\n\n")
    total = ps[-1]["start"] + ps[-1]["dur"]
    c = {k: (v.replace("{MIN}", str(round(total / 60))) if isinstance(v, str) else v) for k, v in c.items()}
    chapters = "\n".join(f"{mmss(x['start'])} {title_of(x['slug'])}" for x in ps)
    tags_r = ", ".join(c["tags"] + ["sunny sprouts"])
    tags_s = ", ".join(c["tags"] + ["shorts"])
    md = f"""# {c['title']} — compilation package

Length: {mmss(total)} · {len(ps)} parts · made from finished Sunny Sprouts songs and stories.

## YouTube — regular video (16:9)

**Title**
```
{c['longTitle']}
```

**Description**
```
{c['hook']}
{c['about']} Ages {c.get('ages', '2–6')}.

⏱ CHAPTERS
{chapters}

👍 Subscribe to Sunny Sprouts for new songs every week!
{' '.join(c['hashtags'] + ['#kidssongs'])}
```

**Tags**
```
{tags_r}
```

**Settings:** Made for kids: Yes · Category: Education · Language: English · Playlist: {c['playlist']} · Thumbnail: `{slug}-thumbnail-1280x720.jpg` · Subtitles: `{slug}.en.srt`

## YouTube Shorts

**Title**
```
{c['shortTitle']} #shorts
```

**Description**
```
{c['hook']}
▶ Watch the full {round(total / 60)}-minute video on our channel!

👍 Subscribe to Sunny Sprouts for new songs every week!
{' '.join(c['hashtags'] + ['#shorts'])}
```

**Tags**
```
{tags_s}
```

**Settings:** Made for kids: Yes · Category: Education · Language: English · Cover frame: `{slug}-cover.jpg` · Subtitles: `{slug}-short.en.srt` · Related video: the regular compilation
"""
    open(os.path.join(P, f"{slug}.md"), "w", encoding="utf-8").write(md)
    print(md)


def chorus_at(p):
    """Seconds into the part where its first chorus is sung (the best bit for a Short)."""
    kind, s = part_spec(p)
    if "sections" not in s:  # a story: start at its 3rd spoken line, after the title card
        lines = read_srt(os.path.join(ROOT, "publishing", p, f"{p}.en.srt"))
        return max(0.0, lines[min(2, len(lines) - 1)][0] - 0.3)
    t = 0.0
    for x in s["sections"]:
        if x["kind"] == "chorus":
            return t + x.get("delayMs", 0) / 1000 - 0.4
        t += x["ms"] / 1000
    return 2.0


def short(slug):
    """Joins the first chorus of three songs, rendered 9:16 from their Short compositions, with subtitles."""
    c = comp(slug)
    picks = c["shortFrom"]
    P = os.path.join(ROOT, "publishing", slug)
    os.makedirs(P, exist_ok=True)
    d = c.get("shortLen", 16.0)
    args, fl, srt, t = [], [], [], 0.0
    for i, p in enumerate(picks):
        kind, s = part_spec(p)
        a = chorus_at(p)
        clip = os.path.join(P, f".{p}-chorus.mp4")
        f0 = int(a * 30)
        subprocess.run(["npx", "remotion", "render", f"{s['id']}Short", clip, f"--frames={f0}-{f0 + int(d * 30) - 1}", f"--browser-executable={B}", "--log=error",
                        "--jpeg-quality=95", "--audio-bitrate=320k", "--crf=14", "--concurrency=4"], cwd=CART, check=True)
        args += ["-i", clip]
        fl.append(f"[{i}:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,fade=t=in:st=0:d=0.2,fade=t=out:st={d - 0.3}:d=0.3[v{i}];"
                  f"[{i}:a]asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:st=0:d=0.2,afade=t=out:st={d - 0.5}:d=0.5[a{i}]")
        a = f0 / 30
        for s0, s1, txt in read_srt(os.path.join(ROOT, "publishing", p, f"{p}.en.srt")):
            if s1 <= a or s0 >= a + d:
                continue
            if min(s1, a + d) - max(s0, a) >= 0.8:
                srt.append((t + max(s0, a) - a, t + min(s1, a + d) - a, txt))
        t += d
    fl.append("".join(f"[v{i}][a{i}]" for i in range(len(picks))) + f"concat=n={len(picks)}:v=1:a=1[v][a]")
    out = os.path.join(P, f"{slug}-short.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", ";".join(fl), "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow",
                    "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-maxrate", "3M", "-bufsize", "6M",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out.replace(".mp4", "-phone.mp4")], check=True)
    for p in picks:
        os.remove(os.path.join(P, f".{p}-chorus.mp4"))
    with open(os.path.join(P, f"{slug}-short.en.srt"), "w", encoding="utf-8") as fh:
        for i, (a, b, txt) in enumerate(srt, 1):
            fh.write(f"{i}\n{ts(a)} --> {ts(b)}\n{txt}\n\n")
    print("short", slug, round(t, 1), "s", flush=True)


ART = r"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:N;src:url('file://%(font)s') format('woff2');font-weight:900}
*{margin:0;box-sizing:border-box}
body{width:%(w)dpx;height:%(h)dpx;overflow:hidden;font-family:N;background:%(bg)s;position:relative}
.grid{position:absolute;inset:0;display:grid;grid-template-columns:repeat(%(cols)d,1fr);gap:%(gap)dpx;padding:%(gap)dpx}
.grid div{background-size:cover;background-position:center;border-radius:%(rad)dpx;border:%(bw)dpx solid #2b1a3d}
.shade{position:absolute;inset:0;background:radial-gradient(ellipse at 50%% %(sy)s,rgba(20,15,60,.55),rgba(20,15,60,0) 70%%)}
.t{position:absolute;left:0;right:0;top:%(ty)s;text-align:center;font-size:%(fs)dpx;line-height:1.02;letter-spacing:1px}
.t span{-webkit-text-stroke:%(st)dpx #fff;paint-order:stroke fill;text-shadow:0 %(sh)dpx 0 #2b1a3d}
.b{position:absolute;left:50%%;transform:translateX(-50%%) rotate(-3deg);top:%(by)s;background:#ffc300;color:#2b1a3d;font-size:%(bfs)dpx;
padding:%(bp)s;border-radius:999px;border:%(bw)dpx solid #2b1a3d;box-shadow:0 %(sh)dpx 0 #2b1a3d;white-space:nowrap}
</style></head><body><div class="grid">%(tiles)s</div><div class="shade"></div><div class="t">%(title)s</div><div class="b">%(badge)s</div></body></html>"""

COLORS = ["#ff3b3b", "#ff8a1f", "#ffc300", "#3ec43e", "#2fa8ff", "#8e5bff", "#ff4f9a"]


def rainbow(text):
    out, k = [], 0
    for line in text:
        s = ""
        for ch in line:
            if ch == " ":
                s += " "
                continue
            s += f'<span style="color:{COLORS[k % len(COLORS)]}">{ch}</span>'
            k += 1
        out.append(s)
    return "<br>".join(out)


def art(slug):
    c = comp(slug)
    P = os.path.join(ROOT, "publishing", slug)
    os.makedirs(P, exist_ok=True)
    total = sum(x["dur"] for x in parts(slug))
    badge = c.get("badge", f"{round(total / 60)} MIN NON-STOP")
    font = os.path.join(CART, "public", "fonts", "nunito-900-latin.woff2")
    thumbs = [os.path.join(ROOT, "publishing", p, f"{p}-thumbnail-1280x720.jpg") for p in c["artFrom"]]
    covers = [os.path.join(ROOT, "publishing", p, f"{p}-cover.jpg") for p in c["artFrom"]]
    jobs = []
    for name, w, h, imgs, cols, extra in (
        (f"{slug}-thumbnail-1280x720.jpg", 1280, 720, thumbs[:4], 2, dict(fs=104, ty="30%", by="66%", bfs=46, bp="10px 34px", gap=10, rad=18, bw=5, st=16, sh=7, sy="45%")),
        (f"{slug}-cover.jpg", 1080, 1920, covers[:2], 1, dict(fs=150, ty="33%", by="58%", bfs=64, bp="14px 44px", gap=14, rad=28, bw=7, st=22, sh=10, sy="42%")),
    ):
        tiles = "".join(f'<div style="background-image:url(\'file://{i}\')"></div>' for i in imgs)
        html = ART % dict(font=font, w=w, h=h, bg=c.get("bg", "#2c2a7a"), cols=cols, tiles=tiles, title=rainbow(c["artTitle"]), badge=badge, **extra)
        hp = os.path.join(P, f".{name}.html")
        open(hp, "w").write(html)
        jobs.append((hp, os.path.join(P, name), w, h))
    js = "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();for(const [h,o,w,hh] of %s){await p.setViewportSize({width:w,height:hh});await p.goto('file://'+h);await p.waitForTimeout(400);await p.screenshot({path:o,type:'jpeg',quality:92});}await b.close();})();" % json.dumps(jobs)
    subprocess.run(["node", "-e", js], check=True)
    for hp, *_ in jobs:
        os.remove(hp)
    print("art", slug)


if __name__ == "__main__":
    {"prep": prep, "render": render, "package": package, "short": short, "art": art}[sys.argv[1]](sys.argv[2])
