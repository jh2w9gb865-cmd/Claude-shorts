#!/usr/bin/env bash
# Builds compilations end to end: art, chorus Short, part renders, joined video, package.
set -e
cd "$(dirname "$0")/.."
for c in "$@"; do
  python3 -I tools/compilation.py art "$c"
  [ -f "publishing/$c/$c-short.mp4" ] || python3 -I tools/compilation.py short "$c"
  python3 -I tools/compilation.py render "$c"
  python3 -I tools/compilation.py package "$c" > /dev/null
  echo "READY $c $(date +%H:%M)"
done
