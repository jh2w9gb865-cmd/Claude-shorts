#!/usr/bin/env python3
"""Narrated story videos (Sunny Sprouts Stories).

  python3 -I tools/story.py tts <slug>      # voice every line that has no audio yet (ElevenLabs TTS)
  python3 -I tools/story.py env <slug>      # mouth envelopes + count timings (free)
  python3 -I tools/story.py music <slug>    # one soft instrumental bed for the whole story (ElevenLabs Music)
  python3 -I tools/story.py sfx <slug>      # synthesize wind / sparkle / dig / magic effects with ffmpeg (free)
  python3 -I tools/story.py package <slug>  # .srt + .md

Specs live in cartoon/src/stories/<slug>.json, audio in cartoon/public/stories/<slug>/.
Line timing comes from the real length of each voiced line, so subtitles are exact.
"""
import hashlib
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPECS = os.path.join(ROOT, "cartoon", "src", "stories")
PUB = os.path.join(ROOT, "cartoon", "public")
FPS = 30
MODEL = "eleven_multilingual_v2"

# keep these in sync with cartoon/src/engine/StoryVideo.tsx
INTRO_MS = 1500
SHOT_LEAD_MS = 2200
GAP_MS = 900
OUTRO_MS = 6000
SHORT_OUTRO_MS = 5000


def load(slug):
    with open(os.path.join(SPECS, f"{slug}.json")) as fh:
        return json.load(fh)


def save(slug, spec):
    with open(os.path.join(SPECS, f"{slug}.json"), "w") as fh:
        json.dump(spec, fh, indent=2, ensure_ascii=False)
        fh.write("\n")


def dur_ms(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path])
    return int(round(float(out.decode().strip()) * 1000))


def mean_db(path):
    out = subprocess.run(["ffmpeg", "-i", path, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(out.split("mean_volume:")[1].split("dB")[0])


def post(url, body):
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            data = r.read()
    except urllib.error.HTTPError as e:
        raise SystemExit(f"HTTP {e.code}: {e.read()[:600]!r}")
    if len(data) < 2000:
        raise SystemExit(f"unexpected response: {data[:300]!r}")
    return data


def settings(who):
    if who == "narrator":
        return {"stability": 0.5, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": 0.95}
    return {"stability": 0.35, "similarity_boost": 0.8, "style": 0.6, "use_speaker_boost": True, "speed": 1.0}


def say(voice, text, who, prev=None, nxt=None):
    body = {"text": text, "model_id": MODEL, "voice_settings": settings(who)}
    if prev:
        body["previous_text"] = prev
    if nxt:
        body["next_text"] = nxt
    return post(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_192", body)


def lines(spec):
    return [l for sh in spec["shots"] for l in sh["lines"]]


def tts(slug):
    spec = load(slug)
    d = os.path.join(PUB, "stories", slug)
    os.makedirs(d, exist_ok=True)
    allv = lines(spec)
    narr = [l for l in allv if l["who"] == "narrator"]
    for i, l in enumerate(allv):
        if l.get("song"):
            continue
        h = hashlib.sha1(l["text"].encode()).hexdigest()[:8]
        name = f"{l['who']}-{h}.mp3"
        path = os.path.join(d, name)
        if not os.path.exists(path):
            if l["who"] == "all":
                # every character says it, slightly staggered, mixed into one cheer
                parts = []
                for k, c in spec["cast"].items():
                    if k == "narrator" or ("voices" in l and k not in l["voices"]):
                        continue
                    p = os.path.join(d, f"all-{h}-{k}.mp3")
                    if not os.path.exists(p):
                        open(p, "wb").write(say(c["voice"], l["text"], k))
                    parts.append(p)
                args = ["ffmpeg", "-v", "error", "-y"]
                for p in parts:
                    args += ["-i", p]
                delays = "".join(f"[{j}]adelay={j * 60}|{j * 60}[a{j}];" for j in range(len(parts)))
                mixin = "".join(f"[a{j}]" for j in range(len(parts)))
                args += ["-filter_complex", f"{delays}{mixin}amix=inputs={len(parts)}:normalize=0,volume=0.55", "-b:a", "192k", path]
                subprocess.check_call(args)
            else:
                prev = nxt = None
                if l["who"] == "narrator":
                    j = narr.index(l)
                    prev = narr[j - 1]["text"] if j > 0 else None
                    nxt = narr[j + 1]["text"] if j + 1 < len(narr) else None
                open(path, "wb").write(say(spec["cast"][l["who"]]["voice"], l["text"], l["who"], prev, nxt))
            print(f"voiced {name}")
        l["file"] = f"stories/{slug}/{name}"
        l["ms"] = dur_ms(path)
        # balance loudness between voices (target mean -22.5 dB)
        l["gain"] = round(min(1.6, 10 ** ((-22.5 - mean_db(path)) / 20)), 3)
    t = timeline(spec)
    spec["durationFrames"] = t["end"]
    save(slug, spec)
    print(f"{slug}: {len(allv)} lines, {t['end'] / FPS:.1f}s")


def f(ms):
    return round(ms / 1000 * FPS)


def timeline(spec):
    """Frame ranges per shot and per line. Mirrors timeline() in StoryVideo.tsx."""
    at = f(INTRO_MS) - f(SHOT_LEAD_MS)
    shots = []
    for sh in spec["shots"]:
        start = at
        at += f(SHOT_LEAD_MS)
        ls = []
        for l in sh["lines"]:
            ls.append((at, at + f(l.get("ms", 2000)), l))
            at += f(l.get("ms", 2000)) + f(GAP_MS + l.get("pauseAfter", 0))
        shots.append((start, at, ls))
    short = next((b for sh in shots for _, b, l in sh[2] if l.get("shortEnd")), None)
    return {"shots": shots, "end": at + f(OUTRO_MS), "shortEnd": (short + f(SHORT_OUTRO_MS)) if short else at + f(OUTRO_MS)}


def envelope(path):
    """Speech loudness per video frame, 0..1 (drives the talking mouths)."""
    import numpy as np

    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "12000", "-f", "s16le", "-"])
    a = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
    hop = 12000 // FPS
    n = len(a) // hop
    rms = np.sqrt((a[: n * hop].reshape(n, hop) ** 2).mean(axis=1))
    top = np.percentile(rms, 95) or 1
    return [round(float(x), 2) for x in np.clip(rms / top, 0, 1)]


def onsets(path):
    out = subprocess.run(["ffmpeg", "-i", path, "-af", "silencedetect=n=-38dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
    ends = [int(float(x.split("silence_end:")[1].split("|")[0]) * 1000) for x in out.splitlines() if "silence_end:" in x]
    return [e for e in ends if e < dur_ms(path) - 250]


def env(slug):
    spec = load(slug)
    data = {}
    for l in lines(spec):
        path = os.path.join(PUB, l["file"])
        data[l["file"]] = envelope(path)
        if l.get("count"):
            l["countAt"] = onsets(path)[-3:]
        if l.get("pops"):
            ons = onsets(path)[-len(l["pops"]):]
            while len(ons) < len(l["pops"]):
                ons.insert(0, max(0, (ons[0] if ons else 1200) - 1150))
            l["popAt"] = ons
    with open(os.path.join(SPECS, f"{slug}.env.json"), "w") as fh:
        json.dump(data, fh, separators=(",", ":"))
    save(slug, spec)
    print(f"envelopes for {len(data)} lines")


def music(slug):
    spec = load(slug)
    total = timeline(spec)["end"] * 1000 // FPS + 1500
    style = spec.get(
        "musicStyle",
        ["gentle magical Christmas music box and celesta", "soft pizzicato strings", "warm and cozy", "children's bedtime story background music", "quiet, sits under narration"],
    )
    neg = ["vocals", "singing", "choir", "drums", "loud", "dark", "sad"]
    moods = spec.get("musicMoods") or ["curious, gently playful", "a little adventurous and bouncy", "warm, magical and sparkly", "joyful, then a soft gentle ending"]
    n = -(-int(total) // 110000)
    size = int(total) // n
    chunks = []
    for i in range(n):
        ms = size if i < n - 1 else int(total) - size * (n - 1)
        pos = (style if i == 0 else ["same instruments and melody"]) + ["instrumental only", moods[min(i, len(moods) - 1) if i < n - 1 else -1]]
        chunks.append({"text": "[Instrumental]", "duration_ms": ms, "positive_styles": pos, "negative_styles": neg, "context_adherence": "high"})
    body = {"model_id": "music_v2_5", "composition_plan": {"chunks": chunks}}
    data = post("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192", body)
    out = os.path.join(PUB, "stories", slug, "music.mp3")
    raw = out + ".raw.mp3"
    open(raw, "wb").write(data)
    # even loudness so the ducking levels in StoryVideo.tsx work for every story
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-b:a", "192k", out])
    os.remove(raw)
    print(f"music: {dur_ms(out) / 1000:.1f}s -> {out}")


SFX = {
    # gentle rain shower
    "rain": "anoisesrc=d=4:c=pink:a=0.35,highpass=f=900,lowpass=f=7000,afade=t=in:d=0.8,afade=t=out:st=2.6:d=1.4",
    # soft wind gust: filtered noise swelling in and out
    "wind": "anoisesrc=d=3.2:c=pink:a=0.5,bandpass=f=500:width_type=o:w=1.6,afade=t=in:d=1.2,afade=t=out:st=1.6:d=1.6,volume=0.9",
    # little rising chime arpeggio
    "sparkle": "aevalsrc='0.25*sin(2*PI*(1568+800*floor(t*12))*t)*exp(-6*mod(t,1/12)*4)':d=0.9,afade=t=out:st=0.5:d=0.4,aecho=0.8:0.6:120:0.4",
    # three soft thumps
    "dig": "aevalsrc='0.6*sin(2*PI*90*t)*exp(-18*mod(t,0.42))':d=1.3,lowpass=f=600",
    # long shimmer
    "magic": "aevalsrc='0.18*(sin(2*PI*1046*t)+sin(2*PI*1318*t)+sin(2*PI*1568*t)+sin(2*PI*2093*t*(1+0.003*sin(9*t))))*exp(-1.1*t)':d=3,aecho=0.8:0.7:90|180:0.5|0.3",
}


def sfx(slug):
    d = os.path.join(PUB, "stories", slug)
    os.makedirs(d, exist_ok=True)
    for name, graph in SFX.items():
        out = os.path.join(d, f"sfx-{name}.mp3")
        subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", graph, "-ac", "2", "-ar", "44100", "-b:a", "192k", out])
        print(f"sfx {name}: {dur_ms(out)} ms")


SONG_STYLES = [
    "happy children's song", "upbeat kids pop", "bright cheerful female lead vocal", "116 bpm",
    "clear simple lyrics, every word easy to hear", "ukulele, glockenspiel and hand claps", "great production quality",
]


def song(slug):
    """ONE ElevenLabs Music request for the sung line(s) of a story (line with "song": {sections})."""
    spec = load(slug)
    d = os.path.join(PUB, "stories", slug)
    for l in lines(spec):
        if not l.get("song"):
            continue
        secs = l["song"]["sections"]
        chunks = []
        for i, sec in enumerate(secs):
            name = sec["kind"].capitalize()
            text = f"[{name}]" + ("\n" + "\n".join(sec.get("lines", [])) if sec.get("lines") else "")
            pos = (SONG_STYLES + l["song"].get("styles", [])) if i == 0 else ["same lead vocal and melody"]
            pos = pos + {"intro": ["short instrumental intro before the vocals start"], "chorus": ["catchy sing-along chorus", "kids choir backing vocals"],
                         "verse": ["playful verse"], "outro": ["short happy ending, big final shout"]}[sec["kind"]]
            chunks.append({"text": text, "duration_ms": sec["ms"], "positive_styles": pos, "negative_styles": ["sad", "dark", "explicit"],
                           "context_adherence": "high" if i else "medium"})
        data = post("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192", {"model_id": "music_v2_5", "composition_plan": {"chunks": chunks}})
        out = os.path.join(d, "song.mp3")
        raw = out + ".raw.mp3"
        open(raw, "wb").write(data)
        subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "44100", "-b:a", "256k", out])
        os.remove(raw)
        l["file"] = f"stories/{slug}/song.mp3"
        l["ms"] = dur_ms(out)
        l["gain"] = 1.0
        # lyric timing: lines spread evenly through each sung section
        lyr, at = [], 0
        for sec in secs:
            ls = sec.get("lines", [])
            for j, t in enumerate(ls):
                lyr.append([int(at + 250 + j * (sec["ms"] - 300) / len(ls)), t])
            at += sec["ms"]
        l["lyrics"] = lyr
        l["text"] = " ".join(t for _, t in lyr)
        print(f"song: {l['ms'] / 1000:.1f}s")
    spec["durationFrames"] = timeline(spec)["end"]
    save(slug, spec)


def ts(frames):
    ms = int(round(frames * 1000 / FPS))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def mmss(frames):
    s = int(frames // FPS)
    return f"{s // 60}:{s % 60:02d}"


def srt(spec, until=None):
    out = []
    n = 0
    for _, _, ls in timeline(spec)["shots"]:
        for a, b, l in ls:
            if until is not None and a >= until:
                continue
            if l.get("lyrics"):
                for j, (ms, txt) in enumerate(l["lyrics"]):
                    end = l["lyrics"][j + 1][0] if j + 1 < len(l["lyrics"]) else l["ms"]
                    n += 1
                    out.append(f"{n}\n{ts(a + f(ms))} --> {ts(a + f(end))}\n♪ {txt} ♪\n")
                continue
            n += 1
            who = spec["cast"].get(l["who"], {}).get("name", "Everyone")
            text = l["text"] if l["who"] == "narrator" else f"{who}: {l['text']}"
            out.append(f"{n}\n{ts(a)} --> {ts(b)}\n{text}\n")
    return "\n".join(out)


def story_text(spec):
    paras = []
    for sh in spec["shots"]:
        ps = []
        for l in sh["lines"]:
            if l.get("lyrics"):
                ps.append("🎵 Song:\n" + "\n".join(t for _, t in l["lyrics"]))
            elif l["who"] == "narrator":
                ps.append(l["text"])
            else:
                who = spec["cast"].get(l["who"], {}).get("name", "Everyone")
                ps.append(f'{who}: "{l["text"]}"')
        paras.append("\n".join(ps))
    return "\n\n".join(paras)


def package(slug):
    spec = load(slug)
    t = timeline(spec)
    pdir = os.path.join(ROOT, "publishing", slug)
    os.makedirs(pdir, exist_ok=True)
    open(os.path.join(pdir, f"{slug}.en.srt"), "w").write(srt(spec))
    open(os.path.join(pdir, f"{slug}-short.en.srt"), "w").write(srt(spec, t["shortEnd"]))
    m = spec["meta"]
    cast = [(k, c) for k, c in spec["cast"].items() if k != "narrator"]
    emoji_cast = ", ".join(f"{c.get('emoji', '')} {c['name']}".strip() for _, c in cast)
    keep = m.get("keyChapters", list(range(len(m["chapters"]))))
    chapters = "\n".join(f"{mmss(a)} {title}" for i, ((a, _, _), title) in enumerate(zip(t["shots"], m["chapters"])) if i in keep)
    chapters = chapters.replace(mmss(t["shots"][0][0]), "0:00", 1)
    dur = mmss(t["end"])
    learn = "\n".join(f"✔ {x}" for x in m["learn"])
    # descriptions are kept short on purpose (the owner asked for compact copy)
    desc_long = f"""{m.get('hookShort', m['hook'])}

{m.get('oneLiner', m['summary'])}

⏱ Chapters:
{chapters}

👍 Subscribe to Sunny Sprouts for new stories every week!

{' '.join(m['hashtags'][:3])}"""
    desc_short = f"""{m.get('hookShort', m['hook'])}
▶ Watch the full {dur} story on our channel!

{' '.join(m['hashtags'][:2])} #shorts"""
    tags = ", ".join(m.get("tagsShort", m["tags"]))
    assert len(tags) <= 500, len(tags)
    md = f"""# {m['title']}

| File | What it is |
|---|---|
| `{slug}-short.mp4` | **Short**: 9:16, 1080×1920, {mmss(t['shortEnd'])} (the beginning of the story, ends on a cliffhanger) |
| `{slug}-cover.jpg` | Short cover (9:16) |
| `{slug}-short.en.srt` | English subtitles for the Short |
| `{slug}-16x9.mp4` | **Regular video**: 16:9, 1920×1080, **{dur}** |
| `{slug}-thumbnail-1280x720.jpg` | Regular video thumbnail |
| `{slug}.en.srt` | English subtitles for the regular video |

Voices: ElevenLabs text-to-speech. Background music: ElevenLabs Music (instrumental).

---

## Story

**Characters**
""" + "\n".join(f"- {c.get('emoji', '')} **{c['name']}**: {c['about']}" for _, c in cast) + f"""

```
{story_text(spec)}
```

---

## YouTube Shorts

**Title:**
```
{m['shortTitle']}
```

**Description:**
```
{desc_short}
```

**Tags:**
```
{tags}
```

**Settings:** Made for kids = **Yes** · Category: **Education** · Language: **English** · Subtitles: upload `{slug}-short.en.srt` · Cover: `{slug}-cover.jpg` · Once the regular video is live, set it as this Short's **Related video**.

---

## YouTube — regular video (16:9)

**Title:**
```
{m['longTitle']}
```

**Description:**
```
{desc_long}
```

**Tags:**
```
{tags}
```

**Settings:** Made for kids = **Yes** · Category: **Education** · Language: **English** · Thumbnail: `{slug}-thumbnail-1280x720.jpg` · Subtitles: upload `{slug}.en.srt` · Playlist: **{m['playlist']}** · The **0:00 …** chapter list in the description becomes YouTube chapters automatically, so keep it exactly as written.
"""
    open(os.path.join(pdir, f"{slug}.md"), "w").write(md)
    print(f"packaged {slug}: {dur}")


if __name__ == "__main__":
    cmd, slug = sys.argv[1], sys.argv[2]
    {"tts": tts, "env": env, "music": music, "sfx": sfx, "song": song, "package": package}[cmd](slug)
