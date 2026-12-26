#!/usr/bin/env bash
# Batch 4 (bedtime + animal songs that start singing at once): generate songs one ElevenLabs request each,
# set the vocal delay from audio analysis, then render with batch2.sh.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export SLUGS="${SLUGS:-twinkle-little-star counting-sheep goodnight-farm sleepy-animals teddy-bear old-macdonald five-little-ducks animal-moves guess-the-animal}"
case "$1" in
gen)
  for s in $SLUGS; do
    [ -f "songs/$s.mp3" ] && continue
    for try in 1 2; do python3 -I tools/song.py generate "$s" && break; sleep 20; done
    python3 -I tools/align.py "$s" --global --write || true
    touch "songs/.$s.aligned"
  done ;;
render)
  ALIGN_MARK=1 bash tools/batch2.sh some "${2:-99}" ;;
esac
