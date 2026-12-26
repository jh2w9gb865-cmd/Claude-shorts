#!/usr/bin/env bash
# Second song batch. gen: make missing songs (one ElevenLabs request each). render: full package + phone copies.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SLUGS="${SLUGS:-beep-beep jungle-jamboree busy-bugs blast-off little-band opposites pet-friends little-seed party-time freeze-dance pancake-breakfast dig-dig-diggers feelings ice-cream-colors stop-look-listen magic-words bundle-up four-seasons monster-dance abc-parade}"
cd "$ROOT"
case "$1" in
gen)
  for s in $SLUGS; do
    [ -f "songs/$s.mp3" ] && continue
    for try in 1 2; do python3 -I tools/song.py generate "$s" && break; sleep 20; done
  done ;;
render|some)
  left="${2:-99}"
  for s in $SLUGS; do
    [ "$left" -le 0 ] && break
    P="publishing/$s"
    [ -f "$P/$s-16x9-phone.mp4" ] && continue
    while [ ! -f "songs/$s.mp3" ] || { [ -n "${ALIGN_MARK:-}" ] && [ ! -f "songs/.$s.aligned" ]; }; do sleep 30; done
    sleep 5
    bash tools/render_song.sh "$s" || { echo "FAIL $s"; continue; }
    ffmpeg -v error -y -i "$P/$s-short.mp4" -c:v libx264 -preset slow -crf 24 -maxrate 3M -bufsize 6M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$P/$s-short-phone.mp4"
    ffmpeg -v error -y -i "$P/$s-16x9.mp4" -vf scale=1280:720 -c:v libx264 -preset slow -crf 24 -maxrate 2M -bufsize 4M -profile:v high -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$P/$s-16x9-phone.mp4"
    left=$((left - 1))
    echo "READY $s $(date +%H:%M) $(du -h "$P/$s-short-phone.mp4" "$P/$s-16x9-phone.mp4" | awk '{print $1}' | tr '\n' ' ')"
  done ;;
esac
