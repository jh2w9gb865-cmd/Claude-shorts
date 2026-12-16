#!/usr/bin/env python3
"""Writes cartoon/src/songs/<slug>.json for the third batch of songs (about 2:36 each).

Form: intro 6s, verse, chorus, verse, chorus, verse, chorus, bridge (or a 4th verse), chorus, chorus, outro 6s.
Each verse/chorus/bridge is 16 s = 8 bars at 120 BPM, 4 lines of 4 s each.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "cartoon", "src", "songs")

R, O, Y, G, B, P, K, BR, D, CR = "#ff3b3b", "#ff8a1f", "#ffc300", "#3ec43e", "#2fa8ff", "#8e5bff", "#ff4f9a", "#b9773a", "#3a2a4f", "#e0b25a"


def w(word, color):
    return {"word": word, "color": color}


COMMON_TAGS = ["kids songs", "songs for kids", "toddler songs", "preschool songs", "nursery rhymes", "sing along songs for kids", "children's songs", "sunny sprouts"]


def sec(kind, x):
    out = {"kind": kind, "ms": 16000, "lines": x["lines"]}
    for k in ("focus", "words", "scene", "sky", "freeze", "weather"):
        if k in x:
            out[k] = x[k]
    return out


def song(slug, id, scene, title_p, title_l, cast, verses, chorus, meta, *, bridge=None, sky="day", mood="party", styles=(), outro=("Hooray!",), outro_text="HOORAY!", chorus_extra=None):
    ch = {"lines": chorus, **(chorus_extra or {})}
    body = [sec("verse", verses[0]), sec("chorus", ch), sec("verse", verses[1]), sec("chorus", ch), sec("verse", verses[2]), sec("chorus", ch)]
    body.append(sec("bridge", bridge) if bridge else sec("verse", verses[3]))
    body += [sec("chorus", ch), sec("chorus", ch)]
    spec = {
        "slug": slug,
        "id": id,
        "audio": f"audio/{slug}.mp3",
        "durationFrames": 4680,
        "scene": scene,
        "sky": sky,
        "mood": mood,
        "styles": list(styles),
        "title": {"portrait": title_p, "landscape": [title_l]},
        "outroText": outro_text,
        "cast": [{"kind": k, "name": n, "emoji": e, "about": a} for k, n, e, a in cast],
        "sections": [{"kind": "intro", "ms": 6000}] + body + [{"kind": "outro", "ms": 6000, "lines": list(outro)}],
        "meta": {**meta, "tags": meta["tags"] + COMMON_TAGS},
    }
    with open(os.path.join(OUT, f"{slug}.json"), "w") as fh:
        json.dump(spec, fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    return slug


SONGS = []
# 1 ---------------------------------------------------------------- things that fly
SONGS.append(song(
    "up-up-away", "UpUpAway", "city", ["Up, Up", "and Away!"], "Up, Up and Away!",
    [("airplane", "Avery Airplane", "✈️", "zooms above the clouds"),
     ("balloon", "Bobby Balloon", "🎈", "floats wherever the wind blows"),
     ("butterfly", "Flutter Butterfly", "🦋", "flaps her rainbow wings"),
     ("parrot", "Polly Parrot", "🦜", "flies and talks in bright colors"),
     ("rocket", "Rory Rocket", "🚀", "blasts all the way to space")],
    [{"lines": ["The airplane zooms above the town,", "up, up high and round and round!", "The red balloon floats light and free,", "wave hello and fly with me!"], "focus": [0, 1], "words": [w("AIRPLANE", B), None, w("BALLOON", R), None], "scene": "city"},
     {"lines": ["The butterfly goes flap, flap, flap,", "over flowers, then she naps!", "The parrot flies from tree to tree,", "squawk, squawk, hello! Copy me!"], "focus": [2, 3], "words": [w("FLAP", K), None, w("PARROT", G), None], "scene": "garden"},
     {"lines": ["Here comes the rocket, big and loud,", "zooming past the fluffy clouds!", "Five, four, three, two, one, go!", "Wave goodbye to the world below!"], "focus": [4], "words": [w("ROCKET", O), None, w("GO!", G), None], "scene": "space", "sky": "night"}],
    ["Up, up and away we go,", "flying high and flying low!", "Spread your wings and touch the sky,", "everybody, let's go fly!"],
    {"song": "Up, Up and Away!",
     "shortTitle": "Up, Up and Away! ✈️ Things That Fly Song for Kids",
     "longTitle": "Up, Up and Away! ✈️🎈🦋 Things That Fly Song for Kids | Airplane, Balloon, Rocket | Sunny Sprouts",
     "hook": "✈️🎈🦋🦜🚀 Zoom, float, flap and blast off! What can fly up in the sky?",
     "about": "Fly up high with Avery Airplane, Bobby Balloon, Flutter Butterfly, Polly Parrot and Rory Rocket.",
     "learn": ["things that fly: airplane, balloon, butterfly, parrot, rocket", "high and low", "counting down from five", "moving arms like wings"],
     "tags": ["things that fly song", "flying song for kids", "airplane song", "balloon song", "rocket song for kids", "sky song for kids", "butterfly song", "high and low for kids"],
     "hashtags": ["#thingsthatfly", "#airplanesong", "#kidssongs"], "playlist": "Vehicle Songs"},
    bridge={"lines": ["Arms out wide, like airplane wings!", "Float so soft like balloon strings!", "Flap, flap, flap, now flutter by,", "jump up high and touch the sky!"], "words": [w("WINGS", B), w("FLOAT", R), w("FLAP", K), w("JUMP", Y)], "scene": "city"},
    styles=["soaring upbeat pop with whooshing wind and airplane sound effects", "light and airy"], outro=("Up, up and away!",), outro_text="WHEEE!"))

# 2 ---------------------------------------------------------------- sharing
SONGS.append(song(
    "sharing-is-caring", "SharingIsCaring", "playroom", ["Sharing Is", "Caring!"], "Sharing Is Caring!",
    [("bunny", "Bonnie Bunny", "🐰", "shares her yummy carrots"),
     ("bear", "Benji Bear", "🐻", "learns to take turns with his ball"),
     ("puppy", "Pepper Puppy", "🐶", "shares his favorite toy"),
     ("kitten", "Mittens Kitten", "🐱", "loves to share her crayons"),
     ("hamster", "Hammy Hamster", "🐹", "shares his snacks with friends")],
    [{"lines": ["Bonnie has a carrot, crunchy and sweet,", "she breaks it in two for a friend to eat!", "One for you and one for me,", "sharing makes us happy, see?"], "focus": [0], "words": [w("SHARE", O), None, w("ONE FOR YOU", K), None]},
     {"lines": ["Benji has a ball, he wants to play,", "but Pepper wants a turn today!", "You go first and then it's mine,", "taking turns works out just fine!"], "focus": [1, 2], "words": [w("BALL", R), None, w("TAKE TURNS", B), None]},
     {"lines": ["Mittens has crayons, red and blue,", "she says, here, you can draw too!", "Hammy shares his snacks around,", "the happiest friends in all the town!"], "focus": [3, 4], "words": [w("CRAYONS", P), None, w("SNACKS", Y), None], "scene": "party"}],
    ["Sharing is caring, sharing is fun,", "there's enough for everyone!", "Take a turn and give a turn,", "sharing is the thing we learn!"],
    {"song": "Sharing Is Caring",
     "shortTitle": "Sharing Is Caring 🤝 Sharing Song for Kids",
     "longTitle": "Sharing Is Caring 🤝🐰🐻 Sharing & Taking Turns Song for Kids | Kindness Song | Sunny Sprouts",
     "hook": "🐰🐻🐶🐱🐹 One for you and one for me! Sharing makes us happy!",
     "about": "Bonnie Bunny, Benji Bear, Pepper Puppy, Mittens Kitten and Hammy Hamster learn to share and take turns.",
     "learn": ["sharing with friends", "taking turns", "saying 'your turn' and 'my turn'", "kindness and friendship"],
     "tags": ["sharing song for kids", "sharing is caring", "taking turns song", "kindness song for kids", "friendship song for kids", "good manners for kids", "social skills for kids", "preschool social emotional"],
     "hashtags": ["#sharingiscaring", "#kindness", "#kidssongs"], "playlist": "Good Manners & Feelings"},
    bridge={"lines": ["My turn! Your turn!", "Let's play together, yes we can!", "Give a hug and hold a hand,", "we're the best friends in the land!"], "words": [w("MY TURN", B), w("YOUR TURN", K), w("HUG", R), w("FRIENDS", G)], "scene": "playroom"},
    styles=["sweet bouncy pop with ukulele, glockenspiel and hand claps", "warm and friendly"], outro=("Sharing is caring!",), outro_text="SHARE!"))

print("\n".join(SONGS))
