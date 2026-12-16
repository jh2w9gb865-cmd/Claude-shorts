#!/usr/bin/env python3
"""Print the short copy-paste YouTube texts (Short + regular) for one engine song."""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = json.load(open(os.path.join(ROOT, "cartoon", "src", "songs", f"{sys.argv[1]}.json")))
m = s["meta"]
chorus = next(x["lines"] for x in s["sections"] if x["kind"] == "chorus")
cast = ", ".join(f"{c['emoji']} {c['name']}" for c in s["cast"])
tags = [t for t in m["tags"] if t not in ("nursery rhymes", "children's songs", "sing along songs for kids", "preschool songs")]
short_tags = ", ".join(tags[:8] + ["shorts"])
long_tags = ", ".join(tags[:8] + ["sunny sprouts"])
h3 = " ".join(m["hashtags"][:2])
one = m["about"].split(". ")[0].rstrip(".") + "."
ch = "\n".join(chorus)
print(f"""### SHORT
Title: {m['shortTitle']} #shorts
Description:
{m['hook']}

🎵 {ch}

👍 Subscribe to Sunny Sprouts for new songs every week!
{h3} #shorts
Tags: {short_tags}

### REGULAR
Title: {m['longTitle']}
Description:
{m['hook']}
{one} Ages 2–6.

🎵 {ch}

👍 Subscribe to Sunny Sprouts for new songs every week!
{' '.join(m['hashtags'][:3])}
Tags: {long_tags}
Playlist: {m['playlist']}
Cast: {cast}""")
