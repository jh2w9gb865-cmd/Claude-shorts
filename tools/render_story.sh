#!/usr/bin/env bash
# Render the full YouTube package for one story:
#   publishing/<slug>/<slug>-short.mp4, -16x9.mp4, phone-size copies, cover, thumbnail, .srt, .md
# Usage: tools/render_story.sh <slug>
set -euo pipefail
slug="$1"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
P="$ROOT/publishing/$slug"
mkdir -p "$P"
cd "$ROOT/cartoon"
id=$(python3 -I -c "import json;print(json.load(open('src/stories/$slug.json'))['id'])")
# still frame: shortly after the big "light up" moment
still=$(cd "$ROOT" && python3 -I - "$slug" <<'PY'
import sys
sys.path.insert(0, "tools")
import story
s = story.load(sys.argv[1]); t = story.timeline(s)
best = None
for _, _, ls in t["shots"]:
    for a, b, l in ls:
        if l.get("lightup"):
            best = a + 45
print(s.get("stillFrame") or best or t["end"] // 2)
PY
)
common=(--is-production=false --browser-executable="$B" --log=error)
vq=(--jpeg-quality=95 --audio-bitrate=320k)
for v in Short:short Wide:16x9; do
  comp="${v%%:*}"; name="${v##*:}"
  npx remotion render "${id}${comp}" "$P/raw-$name.mp4" "${common[@]}" "${vq[@]}" --crf=14 --concurrency=4
  ffmpeg -v error -y -i "$P/raw-$name.mp4" -c:v libx264 -preset slow -crf 18 -profile:v high -pix_fmt yuv420p -c:a copy -movflags +faststart "$P/$slug-$name.mp4"
  rm -f "$P/raw-$name.mp4"
done
# phone-size copies (easy to download on a phone)
ffmpeg -v error -y -i "$P/$slug-short.mp4" -c:v libx264 -preset slow -crf 24 -maxrate 3M -bufsize 6M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$P/$slug-short-phone.mp4"
ffmpeg -v error -y -i "$P/$slug-16x9.mp4" -c:v libx264 -preset slow -crf 26 -maxrate 3M -bufsize 6M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$P/$slug-16x9-phone.mp4"
npx remotion still "${id}Cover" "$P/$slug-cover.jpg" --frame="$still" --image-format=jpeg --jpeg-quality=95 "${common[@]}"
npx remotion still "${id}Thumb" "$P/$slug-thumbnail-1280x720.jpg" --frame="$still" --scale=0.6667 --image-format=jpeg --jpeg-quality=95 "${common[@]}"
cd "$ROOT" && python3 -I tools/story.py package "$slug"
echo "DONE $slug $(du -sh "$P" | cut -f1)"
