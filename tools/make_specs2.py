#!/usr/bin/env python3
"""Writes cartoon/src/songs/<slug>.json for the second batch of 20 songs (about 2:36 each).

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

# 1 ---------------------------------------------------------------- vehicles
SONGS.append(song(
    "beep-beep", "BeepBeep", "city", ["Beep Beep,", "Here We Go!"], "Beep Beep, Here We Go!",
    [("car", "Carly Car", "🚗", "zooms down the street"),
     ("bus", "Billy Bus", "🚌", "takes the kids to school"),
     ("firetruck", "Freddie Fire Truck", "🚒", "rushes to help with his ladder"),
     ("train", "Tina Train", "🚂", "chugs along the track"),
     ("airplane", "Avery Airplane", "✈️", "flies high in the sky")],
    [{"lines": ["The little red car goes beep, beep, beep,", "zooming, zooming down the street!", "The big yellow bus goes honk, honk, honk,", "all aboard and ride along!"], "focus": [0, 1], "words": [w("CAR", R), None, w("BUS", Y), None]},
     {"lines": ["The fire truck goes nee-naw, nee-naw,", "red and shiny, hear it roar!", "Ladder up and water spray,", "firefighters save the day!"], "focus": [2], "words": [w("FIRE TRUCK", R), None, None, None]},
     {"lines": ["The choo-choo train goes choo, choo, choo,", "chugging down the track for you!", "The airplane flies up, up so high,", "zoom, zoom, zoom across the sky!"], "focus": [3, 4], "words": [w("TRAIN", B), None, w("AIRPLANE", P), None]}],
    ["Beep, beep, here we go,", "fast and slow, on the road!", "Wheels and wings and whistles too,", "let's go riding, me and you!"],
    {"song": "Beep Beep, Here We Go!",
     "shortTitle": "Beep Beep, Here We Go! 🚗 Vehicle Song for Kids",
     "longTitle": "Beep Beep, Here We Go! 🚗🚌🚒 Vehicles Song for Kids | Cars, Trucks & Trains | Sunny Sprouts",
     "hook": "🚗🚌🚒🚂✈️ Beep, beep, here we go! Ride along with the car, the bus, the fire truck, the train and the airplane!",
     "about": "A zooming sing-along about vehicles and the sounds they make: beep, honk, nee-naw, choo-choo and zoom. Kids learn vehicle names and traffic lights: red means stop, green means go!",
     "learn": ["vehicle names: car, bus, fire truck, train, airplane", "vehicle sounds", "red light stop, green light go", "buckling up for safety"],
     "tags": ["vehicles song", "vehicle song for kids", "cars song for kids", "car song", "bus song", "fire truck song", "train song for kids", "airplane song", "transportation song", "vehicle sounds for kids", "learn vehicles"],
     "hashtags": ["#vehiclesong", "#carsforkids", "#kidssongs", "#firetruck"], "playlist": "Vehicle Songs"},
    bridge={"lines": ["Red light, stop! Green light, go!", "Yellow light means take it slow!", "Buckle up and hold on tight,", "everybody ready? Alright!"], "words": [w("STOP", R), w("SLOW", Y), w("BUCKLE UP", B), None]},
    styles=["playful pop with car horn, siren and train whistle sound effects"], outro=("Beep, beep, hooray!",), outro_text="BEEP BEEP!"))

# 2 ---------------------------------------------------------------- jungle
SONGS.append(song(
    "jungle-jamboree", "JungleJamboree", "jungle", ["Jungle", "Jamboree!"], "Jungle Jamboree!",
    [("lion", "Leo Lion", "🦁", "the king of the jungle with a fluffy mane"),
     ("elephant", "Ellie Elephant", "🐘", "has a long, swingy trunk"),
     ("monkey", "Milo Monkey", "🐒", "loves to swing from tree to tree"),
     ("giraffe", "Gigi Giraffe", "🦒", "the tallest animal in the jungle"),
     ("zebra", "Ziggy Zebra", "🦓", "has black and white stripes")],
    [{"lines": ["The lion in the jungle goes roar, roar, roar,", "shake your mane and stomp the floor!", "The elephant swings her trunk up high,", "toot, toot, trumpet to the sky!"], "focus": [0, 1], "words": [w("LION", O), None, w("ELEPHANT", P), None]},
     {"lines": ["The monkey swings from tree to tree,", "ooh, ooh, ah, ah, look at me!", "Swinging left and swinging right,", "holding on with all his might!"], "focus": [2], "words": [w("MONKEY", BR), None, None, None]},
     {"lines": ["The giraffe is tall, she can reach so high,", "munching leaves up near the sky!", "The zebra's stripes are black and white,", "gallop, gallop, what a sight!"], "focus": [3, 4], "words": [w("GIRAFFE", Y), None, w("ZEBRA", D), None]}],
    ["Jungle, jungle jamboree,", "dance with all your friends and me!", "Swing and sway and jump around,", "hear the happy jungle sound!"],
    {"song": "Jungle Jamboree",
     "shortTitle": "Jungle Jamboree! 🦁 Jungle Animals Song for Kids",
     "longTitle": "Jungle Jamboree 🦁🐘🐒 Jungle Animals Song for Kids | Animal Sounds & Moves | Sunny Sprouts",
     "hook": "🦁🐘🐒🦒🦓 Roar, swing, stretch and stomp! Come dance at the Jungle Jamboree!",
     "about": "A wild jungle party with Leo Lion, Ellie Elephant, Milo Monkey, Gigi Giraffe and Ziggy Zebra. Kids learn jungle animal names and sounds, then roar, swing, stretch and stomp along.",
     "learn": ["jungle animals: lion, elephant, monkey, giraffe, zebra", "animal sounds", "animal movements for active play", "big body movements"],
     "tags": ["jungle animals song", "jungle song for kids", "safari animals for kids", "animal song for kids", "lion song", "elephant song", "monkey song", "zoo animals song", "animal sounds for kids", "movement songs for kids"],
     "hashtags": ["#jungleanimals", "#animalsongs", "#kidssongs", "#safari"], "playlist": "Animal Songs"},
    bridge={"lines": ["Roar like a lion! Roar!", "Swing like a monkey! Ooh, ooh!", "Stretch up tall like a giraffe,", "and stomp like an elephant! Stomp!"], "words": [w("ROAR", O), w("SWING", BR), w("STRETCH", Y), w("STOMP", P)]},
    styles=["tropical jungle drums and marimba", "playful animal sound effects"], outro=("Jungle jamboree!",), outro_text="ROAR!"))

# 3 ---------------------------------------------------------------- bugs
SONGS.append(song(
    "busy-bugs", "BusyBugs", "garden", ["Busy Little", "Bugs!"], "Busy Little Bugs!",
    [("bee", "Buzzy Bee", "🐝", "makes sweet honey"),
     ("butterfly", "Flutter Butterfly", "🦋", "has bright rainbow wings"),
     ("ant", "Andy Ant", "🐜", "is tiny but super strong"),
     ("caterpillar", "Coco Caterpillar", "🐛", "wiggles, munches and grows"),
     ("ladybug", "Lulu Ladybug", "🐞", "has little black spots")],
    [{"lines": ["Buzz, buzz, buzz goes the busy bee,", "flying from the flower to the tree!", "Flutter, flutter, butterfly,", "rainbow wings up in the sky!"], "focus": [0, 1], "words": [w("BEE", Y), None, w("BUTTERFLY", K), None]},
     {"lines": ["The little ant is tiny but strong,", "carrying crumbs all day long!", "The ladybug is red with spots,", "count them, count them, lots and lots!"], "focus": [2, 4], "words": [w("ANT", R), None, w("LADYBUG", R), None]},
     {"lines": ["The caterpillar wiggles slow,", "munch, munch, munch, and watch him grow!", "He naps inside a cozy bed,", "then wakes up a butterfly instead!"], "focus": [3], "words": [w("CATERPILLAR", G), None, None, w("BUTTERFLY", K)]}],
    ["Busy little bugs, busy little bugs,", "crawling, flying in the sun!", "Tiny legs and tiny wings,", "every little bug can sing!"],
    {"song": "Busy Little Bugs",
     "shortTitle": "Busy Little Bugs 🐝 Bug Song for Kids",
     "longTitle": "Busy Little Bugs 🐝🦋🐞 Insect Song for Kids | Bee, Butterfly, Ant, Ladybug | Sunny Sprouts",
     "hook": "🐝🦋🐜🐛🐞 Buzz, flutter, march and wiggle with the busy little bugs!",
     "about": "Meet the busy little bugs of the garden: Buzzy Bee, Flutter Butterfly, Andy Ant, Coco Caterpillar and Lulu Ladybug. Kids learn bug names, how a caterpillar becomes a butterfly, and move like each bug.",
     "learn": ["insect names: bee, butterfly, ant, caterpillar, ladybug", "caterpillar to butterfly", "bug movements: buzz, flap, march, wiggle", "nature in the garden"],
     "tags": ["bug song for kids", "insect song for kids", "bugs for kids", "bee song", "butterfly song", "ladybug song", "caterpillar song", "garden song for kids", "nature song for kids", "learn insects"],
     "hashtags": ["#bugsong", "#insects", "#kidssongs", "#butterfly"], "playlist": "Animal Songs"},
    bridge={"lines": ["Buzz like a bee! Bzzz!", "Flap like a butterfly!", "March like an ant, one, two,", "and wiggle like a caterpillar!"], "words": [w("BUZZ", Y), w("FLAP", K), w("MARCH", R), w("WIGGLE", G)]},
    styles=["bouncy ukulele and xylophone"], outro=("Bzzz, hooray!",), outro_text="BZZZ!"))

# 4 ---------------------------------------------------------------- space
SONGS.append(song(
    "blast-off", "BlastOff", "space", ["Blast Off to", "the Moon!"], "Blast Off to the Moon!",
    [("rocket", "Rory Rocket", "🚀", "zooms up into space"),
     ("moonbuddy", "Luna Moon", "🌕", "glows bright at night"),
     ("saturn", "Sami Saturn", "🪐", "has a big shiny ring"),
     ("alien", "Zip the Alien", "👽", "a friendly visitor with three eyes"),
     ("star2", "Twinkle Star", "⭐", "sparkles in the dark sky")],
    [{"lines": ["Ten, nine, eight, the rocket's ready,", "seven, six, now hold it steady!", "Five, four, three, two, one,", "blast off, blast off, here we come!"], "focus": [0], "words": [w("10 · 9 · 8", B), w("7 · 6", G), w("5 · 4 · 3 · 2 · 1", O), w("BLAST OFF!", R)]},
     {"lines": ["Hello, Moon, so round and bright,", "you light up the sky at night!", "Hello, stars that blink and shine,", "sparkle, sparkle, one at a time!"], "focus": [1, 4], "words": [w("MOON", Y), None, w("STARS", Y), None]},
     {"lines": ["Saturn spins with a shiny ring,", "round and round, a funny thing!", "Hello, alien, green and small,", "wave hello, we're friends, after all!"], "focus": [2, 3], "words": [w("SATURN", O), None, w("ALIEN", G), None]}],
    ["Blast off, blast off, to the moon,", "zoom, zoom, we'll be there soon!", "Stars and planets way up high,", "let's go flying through the sky!"],
    {"song": "Blast Off to the Moon",
     "shortTitle": "Blast Off to the Moon! 🚀 Countdown Song for Kids",
     "longTitle": "Blast Off to the Moon 🚀🌕 Space Song for Kids | Count Down from 10 | Planets & Stars | Sunny Sprouts",
     "hook": "🚀 Ten, nine, eight… BLAST OFF! Fly to the moon with Rory Rocket!",
     "about": "Count down from 10 to 1 and blast off into space! Rory Rocket visits Luna Moon, Twinkle Star, Sami Saturn and Zip, a friendly alien. Kids practice counting backward and learn about the moon, stars and planets.",
     "learn": ["counting down from 10 to 1", "space words: rocket, moon, stars, planet", "Saturn and its ring", "being friendly to new friends"],
     "tags": ["space song for kids", "countdown song", "count down from 10", "rocket song", "moon song for kids", "planets song for kids", "outer space for kids", "counting song", "solar system for kids", "blast off song"],
     "hashtags": ["#spacesong", "#countdown", "#kidssongs", "#rocket"], "playlist": "Learning Songs"},
    bridge={"lines": ["Count with me! Ten, nine, eight, seven, six,", "five, four, three, two, one!", "Blast off!", "Whee, here we go!"], "words": [w("10 → 6", B), w("5 → 1", O), w("BLAST OFF!", R), None]},
    styles=["spacey synths and sparkly bells", "exciting countdown energy"], outro=("To the moon!",), outro_text="BLAST OFF!"))

# 5 ---------------------------------------------------------------- band
SONGS.append(song(
    "little-band", "LittleBand", "stage", ["Our Little", "Band!"], "Our Little Band!",
    [("drum", "Danny Drum", "🥁", "goes boom, boom, boom"),
     ("guitar", "Gina Guitar", "🎸", "goes strum, strum, strum"),
     ("trumpet", "Toby Trumpet", "🎺", "goes toot, toot, toot"),
     ("piano", "Penny Piano", "🎹", "goes plink, plink, plink"),
     ("maracas", "Max Maracas", "🪇", "goes shake, shake, shake")],
    [{"lines": ["The drum goes boom, boom, boom,", "bang it loud across the room!", "The guitar goes strum, strum, strum,", "strum along and have some fun!"], "focus": [0, 1], "words": [w("DRUM", R), None, w("GUITAR", O), None]},
     {"lines": ["The trumpet goes toot, toot, toot,", "shiny gold and oh so cute!", "Blow it loud and blow it high,", "toot, toot, toot up to the sky!"], "focus": [2], "words": [w("TRUMPET", Y), None, None, None]},
     {"lines": ["The piano goes plink, plink, plink,", "black and white keys, what do you think?", "Maracas go shake, shake, shake,", "what a happy noise they make!"], "focus": [3, 4], "words": [w("PIANO", P), None, w("MARACAS", K), None]}],
    ["We're a little band, a happy band,", "play along and clap your hands!", "Boom, strum, toot, plink, shake,", "what a happy sound we make!"],
    {"song": "Our Little Band",
     "shortTitle": "Our Little Band 🥁 Musical Instruments Song for Kids",
     "longTitle": "Our Little Band 🥁🎸🎺 Musical Instruments Song for Kids | Loud & Quiet, Fast & Slow | Sunny Sprouts",
     "hook": "🥁🎸🎺🎹 Boom, strum, toot, plink, shake! Play along with our little band!",
     "about": "Meet the instruments of our little band: Danny Drum, Gina Guitar, Toby Trumpet, Penny Piano and Max Maracas. Kids hear what each instrument sounds like and play along loud, quiet, fast and slow.",
     "learn": ["instrument names: drum, guitar, trumpet, piano, maracas", "instrument sounds", "loud and quiet, fast and slow", "keeping the beat"],
     "tags": ["musical instruments song", "instruments for kids", "music song for kids", "drum song", "guitar song for kids", "band song for kids", "loud and quiet song", "fast and slow song", "music class songs", "learn instruments"],
     "hashtags": ["#musicforkids", "#instruments", "#kidssongs", "#band"], "playlist": "Music & Party Songs"},
    bridge={"lines": ["Now play it loud! Boom, boom!", "Now play it quiet... shh, shh...", "Now play it fast, fast, fast!", "And now play it slow... and slow..."], "words": [w("LOUD", R), w("QUIET", B), w("FAST", G), w("SLOW", P)]},
    styles=["live band featuring drums, acoustic guitar, trumpet, piano and maracas"], outro=("Take a bow!",), outro_text="TA-DA!"))

# 6 ---------------------------------------------------------------- opposites
SONGS.append(song(
    "opposites", "Opposites", "meadow", ["Big and Small", "Opposites!"], "Big and Small, Opposites!",
    [("elephant", "Ella Elephant", "🐘", "is very, very big"),
     ("mouse", "Mimi Mouse", "🐭", "is tiny and quick"),
     ("bunny", "Bounce Bunny", "🐰", "hops super fast"),
     ("turtle", "Tucker Turtle", "🐢", "walks slow and steady")],
    [{"lines": ["The elephant is big, big, big!", "The mouse is small, so small and quick!", "Big and small, small and big,", "let's all dance a happy jig!"], "focus": [0, 1], "words": [w("BIG", P), w("SMALL", K), None, None]},
     {"lines": ["The bunny hops so fast, fast, fast!", "The turtle's slow, but he gets there at last!", "Fast and slow, slow and fast,", "everybody has a blast!"], "focus": [2, 3], "words": [w("FAST", G), w("SLOW", B), None, None]},
     {"lines": ["Hands go up, now hands go down,", "turn a smile into a frown!", "Open your eyes, now close them tight,", "say good morning, say good night!"], "words": [w("UP · DOWN", O), w("HAPPY · SAD", B), w("OPEN · CLOSED", G), w("DAY · NIGHT", P)]}],
    ["Opposites, opposites,", "up and down and in and out!", "Opposites, opposites,", "whisper soft and shout it out!"],
    {"song": "Big and Small, Opposites!",
     "shortTitle": "Big and Small 🐘🐭 Opposites Song for Kids",
     "longTitle": "Big and Small 🐘🐭 Opposites Song for Kids | Fast & Slow, Up & Down, Hot & Cold | Sunny Sprouts",
     "hook": "🐘🐭🐰🐢 Big and small, fast and slow, up and down! Let's learn opposites!",
     "about": "Ella Elephant is big, Mimi Mouse is small, Bounce Bunny is fast and Tucker Turtle is slow. A playful action song that teaches opposites: big and small, fast and slow, up and down, open and closed, hot and cold, wet and dry.",
     "learn": ["opposites: big and small, fast and slow", "up and down, open and closed, day and night", "hot and cold, wet and dry", "describing words"],
     "tags": ["opposites song", "opposites for kids", "big and small song", "fast and slow song", "learn opposites", "opposite words for kids", "preschool learning", "vocabulary for kids", "toddler learning song", "action song for kids"],
     "hashtags": ["#opposites", "#learningsongs", "#kidssongs", "#preschool"], "playlist": "Learning Songs"},
    bridge={"lines": ["Hot like the sun! Ouch!", "Cold like the snow! Brrr!", "Wet like the rain! Splash!", "Dry like the sand! Ahh!"], "words": [w("HOT", O), w("COLD", B), w("WET", B), w("DRY", Y)]},
    styles=["bouncy piano and claps", "playful"], outro=("Opposites, hooray!",)))

# 7 ---------------------------------------------------------------- pets
SONGS.append(song(
    "pet-friends", "PetFriends", "playroom", ["My Pet", "Friends!"], "My Pet Friends!",
    [("puppy", "Pepper Puppy", "🐶", "wags her tail and loves to fetch"),
     ("kitten", "Mittens Kitten", "🐱", "purrs and plays with yarn"),
     ("hamster", "Hammy Hamster", "🐹", "runs and runs on his wheel"),
     ("parrot", "Polly Parrot", "🦜", "can say hello"),
     ("fish", "Goldie Fish", "🐟", "swims around her bowl")],
    [{"lines": ["My little puppy says, 'Woof, woof!'", "Wag your tail and fetch the ball!", "My little kitten says, 'Meow, meow!'", "Purr, purr, purr, the best of all!"], "focus": [0, 1], "words": [w("PUPPY", BR), None, w("KITTEN", O), None]},
     {"lines": ["My hamster runs around, around,", "on his wheel without a sound!", "He stuffs his cheeks with seeds to eat,", "squeak, squeak, squeak, he's very sweet!"], "focus": [2], "words": [w("HAMSTER", CR), None, None, None]},
     {"lines": ["My parrot says, 'Hello, hello!'", "red and green from head to toe!", "My goldfish swims around her bowl,", "blub, blub, blub, a happy soul!"], "focus": [3, 4], "words": [w("PARROT", G), None, w("FISH", O), None]}],
    ["Pet friends, pet friends,", "love them every day!", "Feed them, hug them,", "take good care and play!"],
    {"song": "My Pet Friends",
     "shortTitle": "My Pet Friends 🐶🐱 Pet Animals Song for Kids",
     "longTitle": "My Pet Friends 🐶🐱🐹 Pets Song for Kids | Puppy, Kitten, Hamster, Parrot, Fish | Sunny Sprouts",
     "hook": "🐶🐱🐹🦜🐟 Woof, meow, squeak, hello and blub! Meet my pet friends!",
     "about": "Pepper Puppy, Mittens Kitten, Hammy Hamster, Polly Parrot and Goldie Fish sing about the sounds they make and how we take care of our pets: water, food, hugs and lots of love.",
     "learn": ["pet names: puppy, kitten, hamster, parrot, fish", "pet sounds", "taking care of pets", "kindness to animals"],
     "tags": ["pets song for kids", "pet animals for kids", "puppy song", "kitten song", "dog and cat song", "animal sounds for kids", "hamster song", "taking care of pets", "animal song for kids", "learn animals"],
     "hashtags": ["#pets", "#puppy", "#kidssongs", "#animalsongs"], "playlist": "Animal Songs"},
    bridge={"lines": ["Give them water, gulp, gulp, gulp!", "Give them food, yum, yum, yum!", "Give them hugs, aww, aww!", "And lots and lots of love!"], "words": [w("WATER", B), w("FOOD", O), w("HUGS", K), w("LOVE", R)]},
    styles=["cheerful acoustic guitar and whistling", "cute pet sound effects"], outro=("Woof, meow, hooray!",), outro_text="WOOF!"))

# 8 ---------------------------------------------------------------- seed
SONGS.append(song(
    "little-seed", "LittleSeed", "garden", ["Little Seed,", "Grow, Grow!"], "Little Seed, Grow, Grow!",
    [("sun", "Sunny Sun", "☀️", "gives warm light"),
     ("raindrop", "Drippy Raindrop", "💧", "gives the seed a drink"),
     ("worm", "Wiggly Worm", "🪱", "keeps the soil soft"),
     ("flower", "Rosie Flower", "🌸", "grew from a tiny seed"),
     ("bee", "Honey Bee", "🐝", "visits the flowers")],
    [{"lines": ["Dig a little hole in the ground,", "drop the seed and pat it down!", "Wiggly worm comes wiggling by,", "'Grow, little seed! Give it a try!'"], "focus": [2], "words": [w("SEED", BR), None, w("WORM", K), None]},
     {"lines": ["Pitter-patter, drip, drop, drip,", "rain gives the seed a sip, sip, sip!", "Here comes the sun, so warm and bright,", "helping the seed grow day and night!"], "focus": [0, 1], "words": [w("RAIN", B), None, w("SUN", Y), None]},
     {"lines": ["Look, a sprout, so small and green,", "the tiniest leaves you've ever seen!", "Then a bud, and then, surprise!", "A pretty flower opens its eyes!"], "focus": [3, 4], "words": [w("SPROUT", G), None, None, w("FLOWER", K)]}],
    ["Grow, grow, little seed,", "sun and water's all you need!", "Up, up, reaching high,", "grow, grow to the sky!"],
    {"song": "Little Seed, Grow, Grow!",
     "shortTitle": "Little Seed, Grow! 🌱 How Plants Grow Song for Kids",
     "longTitle": "Little Seed, Grow, Grow! 🌱🌸 How Plants Grow Song for Kids | Seed to Flower | Sunny Sprouts",
     "hook": "🌱☀️💧🌸 Plant a little seed and watch it grow, grow, grow into a flower!",
     "about": "Plant a tiny seed with Wiggly Worm, then Drippy Raindrop and Sunny Sun help it grow: seed, sprout, stem and flower! A gentle science song about how plants grow, with actions kids can do.",
     "learn": ["how plants grow: seed, sprout, stem, flower", "plants need sun and water", "gardening words", "growing like a plant with actions"],
     "tags": ["plant song for kids", "how plants grow", "seed song", "growing song for kids", "flower song for kids", "plant life cycle for kids", "garden song for kids", "science song for kids", "spring song for kids", "nature song"],
     "hashtags": ["#plantsong", "#howplantsgrow", "#kidssongs", "#science"], "playlist": "Learning Songs"},
    bridge={"lines": ["Be a seed, curl up small,", "now a sprout, pop up, that's all!", "Now a stem, grow tall, tall, tall,", "now a flower! Open up, and smile at all!"], "words": [w("SEED", BR), w("SPROUT", G), w("STEM", G), w("FLOWER", K)]},
    styles=["warm acoustic folk pop, bright and sunny"], outro=("Grow, grow, hooray!",), outro_text="GROW!"))

# 9 ---------------------------------------------------------------- party
SONGS.append(song(
    "party-time", "PartyTime", "party", ["It's Party", "Time!"], "It's Party Time!",
    [("cake", "Candy Cake", "🎂", "has three bright candles"),
     ("balloon", "Bobby Balloon", "🎈", "floats up high"),
     ("present", "Pip the Present", "🎁", "has a surprise inside"),
     ("bunny", "Bonnie Bunny", "🐰", "hops to every party"),
     ("bear", "Bruno Bear", "🐻", "loves to dance")],
    [{"lines": ["Here's the cake with candles, one, two, three,", "make a wish and count with me!", "Balloons go up, up, up so high,", "red and blue up in the sky!"], "focus": [0, 1], "words": [w("CAKE", K), None, w("BALLOONS", R), None]},
     {"lines": ["What's inside this present box?", "Shake it, shake it! Is it socks?", "Pull the ribbon, open wide,", "look, a teddy bear inside!"], "focus": [2], "words": [w("PRESENT", B), None, None, None]},
     {"lines": ["Bunny hops to the party, hop, hop, hop!", "Bear does a dance and doesn't stop!", "Pass the cake and share a slice,", "sharing with friends is extra nice!"], "focus": [3, 4], "words": [None, None, w("SHARE", G), None]}],
    ["It's party time, it's party time,", "hip, hip, hooray, let's dance in line!", "Hats and cake and games to play,", "it's a happy, happy, happy day!"],
    {"song": "It's Party Time!",
     "shortTitle": "It's Party Time! 🎂 Birthday Party Song for Kids",
     "longTitle": "It's Party Time! 🎂🎈🎁 Birthday Party Song for Kids | Party Dance & Sharing | Sunny Sprouts",
     "hook": "🎂🎈🎁 Hip, hip, hooray, it's party time! Cake, balloons, presents and a party dance!",
     "about": "Candy Cake, Bobby Balloon and Pip the Present throw a party with Bonnie Bunny and Bruno Bear. Count the candles, blow them out, open a present, share the cake and dance! Perfect for birthdays and celebrations.",
     "learn": ["counting candles: one, two, three", "sharing with friends", "party words: cake, balloons, presents", "clapping, jumping and waving"],
     "tags": ["birthday song for kids", "party song for kids", "birthday party song", "kids party music", "party dance for kids", "birthday celebration", "balloon song", "cake song", "sharing song for kids", "dance songs for kids"],
     "hashtags": ["#birthdaysong", "#partytime", "#kidssongs", "#birthday"], "playlist": "Music & Party Songs"},
    bridge={"lines": ["Blow the candles, one, two, three! Whoosh!", "Everybody, clap with me!", "Jump up high and touch the sky,", "wave your party hats up high!"], "words": [w("BLOW", O), w("CLAP", K), w("JUMP", G), w("WAVE", B)]},
    styles=["festive party pop with kazoo and claps"], outro=("Party time, hooray!",), outro_text="YAY!"))

# 10 --------------------------------------------------------------- freeze dance
SONGS.append(song(
    "freeze-dance", "FreezeDance", "disco", ["Dance and", "FREEZE!"], "Dance and FREEZE!",
    [("fox", "Felix Fox", "🦊", "has the fanciest moves"),
     ("frog", "Hopper Frog", "🐸", "jumps the highest"),
     ("penguin", "Pip Penguin", "🐧", "waddles to the beat"),
     ("bunny", "Bonnie Bunny", "🐰", "spins and hops"),
     ("bear", "Bruno Bear", "🐻", "stomps his big feet")],
    [{"lines": ["Wiggle your arms and wiggle your toes,", "wiggle your tummy, wiggle your nose!", "When the music stops, you stand so still...", "FREEZE!"], "focus": [0], "freeze": [3], "words": [None, None, None, w("FREEZE!", B)]},
     {"lines": ["Jump, jump, jump like a frog,", "hop, hop, hop over a log!", "When the music stops, don't move at all...", "FREEZE!"], "focus": [1], "freeze": [3], "words": [w("JUMP", G), None, None, w("FREEZE!", B)]},
     {"lines": ["Waddle, waddle like a penguin,", "side to side, now keep on goin'!", "When the music stops, be a statue tall...", "FREEZE!"], "focus": [2], "freeze": [3], "words": [w("WADDLE", D), None, None, w("FREEZE!", B)]}],
    ["Dance, dance, everybody dance,", "wiggle, jiggle, jump and prance!", "Move your body all around,", "and FREEZE! Don't make a sound!"],
    {"song": "Dance and FREEZE!",
     "shortTitle": "Dance and FREEZE! 🧊 Freeze Dance Song for Kids",
     "longTitle": "Dance and FREEZE! 🧊💃 Freeze Dance Song for Kids | Movement Game Song | Sunny Sprouts",
     "hook": "💃🕺 Dance, dance, dance… and FREEZE! Can you stand still like a statue?",
     "about": "A freeze dance game song! Wiggle with Felix Fox, jump with Hopper Frog, waddle with Pip Penguin, spin with Bonnie Bunny and stomp with Bruno Bear. When the music says FREEZE, everybody stops! Great for brain breaks and listening skills.",
     "learn": ["listening and self-control", "freeze dance game", "big body movements", "following directions"],
     "tags": ["freeze dance", "freeze dance song", "freeze dance for kids", "dance song for kids", "movement songs for kids", "brain break songs", "action songs for kids", "kids dance party", "listening game for kids", "gross motor song"],
     "hashtags": ["#freezedance", "#dancesong", "#kidssongs", "#brainbreak"], "playlist": "Dance & Movement Songs"},
    bridge={"lines": ["Bunny hops and spins around,", "bear goes stomping on the ground!", "Now in slow motion, slow, slow, slow...", "FREEZE!"], "focus": [3, 4], "freeze": [3], "words": [w("SPIN", K), w("STOMP", BR), w("SLOW...", P), w("FREEZE!", B)]},
    chorus_extra={"freeze": [3], "words": [None, None, None, w("FREEZE!", B)]},
    styles=["funky disco dance groove", "the music stops suddenly on every FREEZE, then starts again"], outro=("And FREEZE! Hooray!",), outro_text="FREEZE!"))

# 11 --------------------------------------------------------------- pancakes
SONGS.append(song(
    "pancake-breakfast", "PancakeBreakfast", "kitchen", ["Pancake", "Breakfast!"], "Pancake Breakfast!",
    [("egg", "Eggy Egg", "🥚", "cracks into the bowl"),
     ("milk", "Molly Milk", "🥛", "pours in with a splash"),
     ("butter", "Buttercup Butter", "🧈", "sizzles in the pan"),
     ("pancake", "Patty Pancake", "🥞", "flips up high"),
     ("strawberry", "Stella Strawberry", "🍓", "sweet on top")],
    [{"lines": ["First crack an egg, crack, crack, crack,", "into the bowl and don't look back!", "Pour the milk, splash, splash, splash,", "stir it, stir it in a flash!"], "focus": [0, 1], "words": [w("EGG", CR), None, w("MILK", B), None]},
     {"lines": ["Butter in the pan goes sizzle, sizzle,", "pour the batter, drip and drizzle!", "Wait for bubbles, pop, pop, pop,", "now it's ready, flip! Don't stop!"], "focus": [2], "words": [w("BUTTER", Y), None, w("BUBBLES", B), None]},
     {"lines": ["Add some strawberries, red and sweet,", "a drizzle of syrup, what a treat!", "Grab a fork and take a bite,", "pancake breakfast, what a delight!"], "focus": [3, 4], "words": [w("STRAWBERRIES", R), w("SYRUP", BR), None, None]}],
    ["Pancakes, pancakes, flip them high,", "up, up, up into the sky!", "Catch them, stack them, one, two, three,", "pancakes for you and pancakes for me!"],
    {"song": "Pancake Breakfast",
     "shortTitle": "Pancake Breakfast 🥞 Cooking Song for Kids",
     "longTitle": "Pancake Breakfast 🥞🍓 Cooking Song for Kids | Let's Make Pancakes! | Sunny Sprouts",
     "hook": "🥚🥛🧈🥞🍓 Crack, pour, stir and FLIP! Let's make pancakes together!",
     "about": "Let's cook breakfast! Eggy Egg, Molly Milk and Buttercup Butter help make Patty Pancake, and Stella Strawberry goes on top. Kids learn the steps of a recipe in order: crack, pour, stir, cook and flip!",
     "learn": ["the order of steps in a recipe", "kitchen words: crack, pour, stir, flip", "breakfast foods", "counting to three"],
     "tags": ["pancake song", "cooking song for kids", "breakfast song for kids", "food song for kids", "making pancakes", "kitchen song for kids", "pretend play cooking", "recipe song for kids", "morning song for kids", "pancakes for kids"],
     "hashtags": ["#pancakes", "#cookingforkids", "#kidssongs", "#breakfast"], "playlist": "Healthy Habits Songs"},
    bridge={"lines": ["Crack! Crack, crack!", "Pour! Splash, splash!", "Stir! Round and round!", "Flip! Wheee!"], "words": [w("CRACK", CR), w("POUR", B), w("STIR", G), w("FLIP!", O)]},
    styles=["playful breakfast swing with bouncy piano and kitchen sound effects"], outro=("Yum, yum, hooray!",), outro_text="YUM!"))

# 12 --------------------------------------------------------------- diggers
SONGS.append(song(
    "dig-dig-diggers", "Diggers", "construction", ["Dig, Dig,", "Diggers!"], "Dig, Dig, Diggers!",
    [("digger", "Dex the Digger", "🚜", "scoops up dirt"),
     ("dumptruck", "Dumpy Dump Truck", "🚚", "carries heavy loads"),
     ("bulldozer", "Dozer Dan", "🚧", "pushes big piles"),
     ("mixer", "Mixie Mixer", "🌀", "spins and mixes cement")],
    [{"lines": ["Dig, dig, dig goes the digger,", "scoop the dirt and make it bigger!", "Up goes the arm and down it goes,", "scoop, scoop, scoop in tidy rows!"], "focus": [0], "words": [w("DIGGER", Y), None, None, None]},
     {"lines": ["The dump truck rolls with a heavy load,", "rumble, rumble down the road!", "Tip it up and dump, dump, dump,", "the dirt comes down in a great big lump!"], "focus": [1], "words": [w("DUMP TRUCK", O), None, w("DUMP", O), None]},
     {"lines": ["The bulldozer pushes, push, push, push,", "moving rocks with a mighty whoosh!", "The mixer spins round, round, round,", "mixing cement to pour on the ground!"], "focus": [2, 3], "words": [w("BULLDOZER", Y), None, w("MIXER", B), None]}],
    ["Dig, dig, diggers working all day,", "rumble, rumble, out of the way!", "Push it, dump it, mix it round,", "building something on the ground!"],
    {"song": "Dig, Dig, Diggers!",
     "shortTitle": "Dig, Dig, Diggers! 🚜 Construction Song for Kids",
     "longTitle": "Dig, Dig, Diggers! 🚜🚚 Construction Trucks Song for Kids | Digger, Dump Truck, Bulldozer | Sunny Sprouts",
     "hook": "🚜🚚🚧 Dig, dump, push and mix! The construction trucks are building something big!",
     "about": "Dex the Digger, Dumpy Dump Truck, Dozer Dan and Mixie Mixer work together at the construction site. Kids learn construction vehicle names, what each one does, and that safety comes first!",
     "learn": ["construction vehicles: digger, dump truck, bulldozer, cement mixer", "what each machine does", "teamwork", "safety first: hard hats"],
     "tags": ["construction song for kids", "digger song", "excavator song", "dump truck song", "bulldozer song", "construction trucks for kids", "construction vehicles", "trucks song for kids", "big trucks for kids", "cement mixer"],
     "hashtags": ["#digger", "#constructiontrucks", "#kidssongs", "#trucks"], "playlist": "Vehicle Songs"},
    bridge={"lines": ["Beep, beep, backing up! Beep, beep!", "Hard hats on! Click!", "Safety first, everyone!", "Let's build it up! Hooray!"], "words": [w("BEEP BEEP", O), w("HARD HATS", Y), w("SAFETY", R), w("BUILD!", G)]},
    styles=["chunky stomping rock beat with truck rumble and beeping sound effects"], outro=("Dig, dig, hooray!",), outro_text="DIG DIG!"))

# 13 --------------------------------------------------------------- feelings
SONGS.append(song(
    "feelings", "Feelings", "meadow", ["How Do You", "Feel?"], "How Do You Feel?",
    [("happy", "Happy Hattie", "😀", "feels happy and bright"),
     ("sad", "Sad Sammy", "😢", "feels sad sometimes"),
     ("angry", "Grumpy Gus", "😠", "feels mad when things go wrong"),
     ("scared", "Scaredy Sue", "😨", "feels scared of the dark"),
     ("silly", "Silly Billy", "😜", "feels silly and giggly")],
    [{"lines": ["When I'm happy, I smile so wide,", "I feel sunshine deep inside!", "Clap, clap, clap and jump with glee,", "happy, happy, that is me!"], "focus": [0], "words": [w("HAPPY", Y), None, None, None]},
     {"lines": ["When I'm sad, I cry boo-hoo,", "a big hug helps me, how about you?", "When I'm mad, I stomp my feet,", "then I breathe in nice and deep!"], "focus": [1, 2], "words": [w("SAD", B), None, w("MAD", R), None]},
     {"lines": ["When I'm scared, I hold on tight", "to someone who makes it all right!", "When I'm silly, I wiggle and giggle,", "make a funny face and wiggle!"], "focus": [3, 4], "words": [w("SCARED", P), None, w("SILLY", G), None]}],
    ["How do you feel? How do you feel?", "Every feeling is okay!", "Happy, sad, or mad, or scared,", "feelings are okay to share!"],
    {"song": "How Do You Feel?",
     "shortTitle": "How Do You Feel? 😀😢 Feelings Song for Kids",
     "longTitle": "How Do You Feel? 😀😢😠 Feelings & Emotions Song for Kids | Calm Breathing | Sunny Sprouts",
     "hook": "😀😢😠😨😜 Happy, sad, mad, scared or silly? Every feeling is okay!",
     "about": "Happy Hattie, Sad Sammy, Grumpy Gus, Scaredy Sue and Silly Billy sing about big feelings and what helps: a hug, holding a hand, and a calm deep breath. A gentle social-emotional song for toddlers and preschoolers.",
     "learn": ["naming feelings: happy, sad, mad, scared, silly", "every feeling is okay", "calm breathing: smell the flower, blow the candle", "asking for a hug or help"],
     "tags": ["feelings song", "emotions song for kids", "feelings for kids", "how do you feel song", "social emotional learning", "calm down song", "breathing for kids", "happy sad song", "emotions for toddlers", "kindness song"],
     "hashtags": ["#feelings", "#emotions", "#kidssongs", "#sel"], "playlist": "Good Manners & Feelings"},
    bridge={"lines": ["Smell the flower, breathe in slow...", "blow the candle, let it go...", "Smell the flower, breathe in deep...", "blow the candle... now I'm calm."], "words": [w("BREATHE IN", K), w("BREATHE OUT", B), w("BREATHE IN", K), w("CALM", G)]},
    styles=["warm gentle pop, heartfelt and reassuring"], outro=("Every feeling is okay!",), outro_text="HUG!"))

# 14 --------------------------------------------------------------- ice cream
SONGS.append(song(
    "ice-cream-colors", "IceCreamColors", "beach", ["Ice Cream", "Colors!"], "Ice Cream Colors!",
    [("conestrawberry", "Pinky Scoop", "🍓", "strawberry pink with a cherry"),
     ("conechocolate", "Choco Scoop", "🍫", "chocolate brown with sprinkles"),
     ("conevanilla", "Vanilla Vee", "🍦", "creamy vanilla white"),
     ("conemint", "Minty Scoop", "🌿", "minty green with chips"),
     ("coneblueberry", "Berry Blue", "🫐", "blueberry blue")],
    [{"lines": ["Pink, pink, strawberry pink,", "the yummiest ice cream, don't you think?", "Brown, brown, chocolate brown,", "with sprinkles on top, all around!"], "focus": [0, 1], "words": [w("PINK", K), None, w("BROWN", BR), None]},
     {"lines": ["White, white, vanilla white,", "creamy and cold, it's just right!", "Scoop it, stack it, nice and tall,", "don't you let the ice cream fall!"], "focus": [2], "words": [w("WHITE", CR), None, None, None]},
     {"lines": ["Green, green, minty green,", "the coolest ice cream you've ever seen!", "Blue, blue, blueberry blue,", "a yummy scoop for me and you!"], "focus": [3, 4], "words": [w("GREEN", G), None, w("BLUE", B), None]}],
    ["Ice cream, ice cream, cold and sweet,", "ice cream colors, what a treat!", "Lick it, lick it, slow, slow, slow,", "before it melts! Oh no, no, no!"],
    {"song": "Ice Cream Colors",
     "shortTitle": "Ice Cream Colors 🍦 Colors Song for Kids",
     "longTitle": "Ice Cream Colors 🍦🍓 Learn Colors Song for Kids | Pink, Brown, White, Green, Blue | Sunny Sprouts",
     "hook": "🍦🍓🍫🌿🫐 Pink, brown, white, green and blue! Learn colors with yummy ice cream!",
     "about": "A sweet summer song about ice cream colors and flavors: strawberry pink, chocolate brown, vanilla white, mint green and blueberry blue. Count the scoops, one, two, three, and catch them before they fall!",
     "learn": ["colors: pink, brown, white, green, blue", "counting scoops: one, two, three", "flavor words", "sharing a treat"],
     "tags": ["colors song", "learn colors", "colors for kids", "ice cream song", "ice cream colors", "color song for toddlers", "learning colors for kids", "summer song for kids", "counting song", "food song for kids"],
     "hashtags": ["#learncolors", "#icecream", "#kidssongs", "#colors"], "playlist": "Learning Songs"},
    bridge={"lines": ["One scoop, yum!", "Two scoops, yum, yum!", "Three scoops, wow!", "Oops, it fell! Uh-oh!"], "words": [w("1 SCOOP", K), w("2 SCOOPS", BR), w("3 SCOOPS", G), w("OOPS!", R)]},
    styles=["sunny summer reggae-pop with steel drums"], outro=("Ice cream, hooray!",), outro_text="YUM!"))

# 15 --------------------------------------------------------------- road safety
SONGS.append(song(
    "stop-look-listen", "StopLookListen", "city", ["Stop, Look", "and Listen!"], "Stop, Look and Listen!",
    [("trafficlight", "Tilly Traffic Light", "🚦", "tells cars when to stop and go"),
     ("bunny", "Hoppy Bunny", "🐰", "always holds a grown-up's hand"),
     ("bear", "Teddy Bear", "🐻", "looks both ways"),
     ("car", "Carly Car", "🚗", "stops at the red light")],
    [{"lines": ["Red means stop, stop, stop!", "Yellow means wait, don't hop!", "Green means go, go, go!", "Now you know, now you know!"], "focus": [0], "words": [w("RED · STOP", R), w("YELLOW · WAIT", Y), w("GREEN · GO", G), None]},
     {"lines": ["Look to the left, look to the right,", "look again! Is a car in sight?", "Listen, listen, what do you hear?", "Vroom, vroom! Wait till it's clear!"], "focus": [1, 2], "words": [w("LEFT · RIGHT", B), None, w("LISTEN", P), None]},
     {"lines": ["Buckle up when you ride in the car,", "click, click, safe, near or far!", "Sit in your seat and hold on tight,", "be a safety star, that's right!"], "focus": [3], "words": [w("BUCKLE UP", B), None, None, w("SAFETY STAR", Y)]}],
    ["Stop, look and listen", "before you cross the street!", "Hold a grown-up's hand", "and walk with careful feet!"],
    {"song": "Stop, Look and Listen!",
     "shortTitle": "Stop, Look and Listen! 🚦 Road Safety Song for Kids",
     "longTitle": "Stop, Look and Listen! 🚦 Road Safety Song for Kids | Traffic Lights & Crossing the Street | Sunny Sprouts",
     "hook": "🚦 Red means stop, green means go! Stop, look and listen before you cross the street!",
     "about": "Tilly Traffic Light teaches Hoppy Bunny and Teddy Bear how to cross the street safely: stop, look left and right, listen, and hold a grown-up's hand. Carly Car reminds everyone to buckle up!",
     "learn": ["traffic light colors: red, yellow, green", "crossing the street safely", "look left and right, listen", "holding a grown-up's hand and buckling up"],
     "tags": ["road safety song", "safety song for kids", "traffic light song", "crossing the street song", "stop look and listen", "street safety for kids", "car safety for kids", "red yellow green song", "safety rules for kids", "learn traffic lights"],
     "hashtags": ["#roadsafety", "#safetysong", "#kidssongs", "#trafficlight"], "playlist": "Safety Songs"},
    bridge={"lines": ["Stop! Stop, stop!", "Look! Look left, look right!", "Listen! Shh, listen!", "Now cross with a grown-up!"], "words": [w("STOP", R), w("LOOK", B), w("LISTEN", P), w("CROSS", G)]},
    styles=["bright marching beat", "clear and bouncy"], outro=("Safety star!",), outro_text="SAFE!"))

# 16 --------------------------------------------------------------- manners
SONGS.append(song(
    "magic-words", "MagicWords", "playroom", ["Please and", "Thank You!"], "Please and Thank You!",
    [("elephant", "Elly Elephant", "🐘", "always says please"),
     ("monkey", "Milo Monkey", "🐒", "always says thank you"),
     ("puppy", "Pepper Puppy", "🐶", "says sorry when she bumps a friend"),
     ("kitten", "Mittens Kitten", "🐱", "says excuse me")],
    [{"lines": ["When you want a toy, what do you say?", "Please! Say please, the polite way!", "When a friend gives you a treat,", "thank you, thank you, that's so sweet!"], "focus": [0, 1], "words": [None, w("PLEASE", P), None, w("THANK YOU", G)]},
     {"lines": ["Oops, I bumped you, I didn't mean to,", "I'm sorry, I'm sorry, are you okay too?", "Give a hug and say it right,", "friends again, now hug me tight!"], "focus": [2], "words": [None, w("SORRY", B), None, None]},
     {"lines": ["When you need to pass, don't push, don't shove,", "say 'Excuse me' with lots of love!", "When someone talks, just wait your turn,", "listening is good to learn!"], "focus": [3], "words": [None, w("EXCUSE ME", O), w("WAIT YOUR TURN", K), None]}],
    ["Please and thank you,", "magic words to say!", "Sorry and excuse me,", "kindness every day!"],
    {"song": "Please and Thank You!",
     "shortTitle": "Please and Thank You! 🙏 Manners Song for Kids",
     "longTitle": "Please and Thank You! 🙏 Magic Words Manners Song for Kids | Sorry & Excuse Me | Sunny Sprouts",
     "hook": "🐘🐒🐶🐱 Please, thank you, sorry and excuse me: the magic words of kindness!",
     "about": "Elly Elephant, Milo Monkey, Pepper Puppy and Mittens Kitten learn the magic words: please, thank you, sorry, excuse me and you're welcome. A friendly manners song about kindness and taking turns.",
     "learn": ["polite words: please, thank you, you're welcome", "saying sorry and excuse me", "waiting your turn", "kindness to friends"],
     "tags": ["manners song for kids", "please and thank you song", "magic words song", "good manners for kids", "polite words for kids", "kindness song for kids", "sorry song", "social skills for kids", "manners for toddlers", "being kind"],
     "hashtags": ["#manners", "#pleaseandthankyou", "#kidssongs", "#kindness"], "playlist": "Good Manners & Feelings"},
    bridge={"lines": ["Please! Please!", "Thank you! Thank you!", "Sorry! Sorry!", "You're welcome! You're welcome!"], "words": [w("PLEASE", P), w("THANK YOU", G), w("SORRY", B), w("YOU'RE WELCOME", K)]},
    styles=["sweet ukulele pop with whistling"], outro=("Thank you, hooray!",), outro_text="THANK YOU!"))

# 17 --------------------------------------------------------------- bundle up
SONGS.append(song(
    "bundle-up", "BundleUp", "snow", ["Bundle", "Up!"], "Bundle Up for Snow!",
    [("hat", "Hattie Hat", "🧶", "keeps your head warm"),
     ("mitten", "Mitty Mitten", "🧤", "keeps your fingers toasty"),
     ("boot", "Bootsy Boot", "👢", "stomps in the snow"),
     ("coat", "Cozy Coat", "🧥", "zips up nice and warm"),
     ("snowman", "Snowy Snowman", "⛄", "waits for you outside")],
    [{"lines": ["Brrr, it's cold, the snow is white,", "put on your coat and zip it tight!", "Zip, zip, zip, all the way up,", "warm as cocoa in a cup!"], "focus": [3], "words": [None, w("COAT", K), w("ZIP!", B), None]},
     {"lines": ["Put on your hat and pull it down,", "over your ears, all around!", "Mittens, mittens, one and two,", "a thumb for me and a thumb for you!"], "focus": [0, 1], "words": [w("HAT", R), None, w("MITTENS", B), None]},
     {"lines": ["Stomp, stomp, boots go on your feet,", "stomping in the snow, so neat!", "Now we're ready, out we go,", "let's build a snowman in the snow!"], "focus": [2, 4], "words": [w("BOOTS", Y), None, None, w("SNOWMAN", B)]}],
    ["Bundle up, bundle up,", "snowflakes falling down!", "Hat and mittens, boots and coat,", "let's go out and play around!"],
    {"song": "Bundle Up for Snow!",
     "shortTitle": "Bundle Up! 🧤 Winter Clothes Song for Kids",
     "longTitle": "Bundle Up for Snow! 🧤🧣 Winter Clothes Song for Kids | Getting Dressed for Winter | Sunny Sprouts",
     "hook": "🧤👢🧥 Brrr, it's snowing! Hat, mittens, boots and coat… let's bundle up!",
     "about": "Hattie Hat, Mitty Mitten, Bootsy Boot and Cozy Coat help kids get dressed for a snowy day, one piece at a time, so they can play with Snowy Snowman. Teaches winter clothes and getting dressed by yourself.",
     "learn": ["winter clothes: hat, mittens, boots, coat", "getting dressed by yourself", "staying warm in cold weather", "zipping and pulling on"],
     "tags": ["winter clothes song", "winter song for kids", "getting dressed song", "snow song for kids", "bundle up song", "clothes song for kids", "winter clothes for kids", "mittens song", "snowman song", "cold weather song"],
     "hashtags": ["#wintersong", "#snowday", "#kidssongs", "#winter"], "playlist": "Seasons & Weather Songs"},
    bridge={"lines": ["Hat on your head! Pat, pat!", "Mittens on your hands! Clap, clap!", "Boots on your feet! Stomp, stomp!", "Coat on, zip! Zzzip!"], "words": [w("HAT", R), w("MITTENS", B), w("BOOTS", Y), w("COAT", K)]},
    styles=["cozy winter pop with sleigh bells"], outro=("Let's play in the snow!",), outro_text="BRRR!"))

# 18 --------------------------------------------------------------- seasons
SONGS.append(song(
    "four-seasons", "FourSeasons", "meadow", ["Four", "Seasons!"], "The Four Seasons Song",
    [("flower", "Blossom Flower", "🌸", "blooms in spring"),
     ("sun", "Sunny Sun", "☀️", "shines hot in summer"),
     ("leaf", "Maple Leaf", "🍁", "falls in autumn"),
     ("snowflake", "Flurry Snowflake", "❄️", "falls in winter")],
    [{"lines": ["In spring the flowers bloom and grow,", "the rain comes down, the soft winds blow!", "Baby birds go tweet, tweet, tweet,", "spring is fresh and spring is sweet!"], "focus": [0], "scene": "garden", "words": [w("SPRING", G), None, None, None]},
     {"lines": ["In summer the sun is big and hot,", "we play outside a lot, a lot!", "Splash in the water, build in the sand,", "summer is fun, it's really grand!"], "focus": [1], "scene": "beach", "words": [w("SUMMER", O), None, None, None]},
     {"lines": ["In fall the leaves turn red and brown,", "they twirl and swirl and tumble down!", "Jump in the pile, crunch, crunch, crunch,", "apples and pumpkins, munch, munch, munch!"], "focus": [2], "scene": "autumn", "words": [w("FALL", O), None, None, None]},
     {"lines": ["In winter the snowflakes fall, fall, fall,", "let's build a snowman, big and tall!", "Hats and mittens, cold, cold toes,", "winter's here, the cold wind blows!"], "focus": [3], "scene": "snow", "words": [w("WINTER", B), None, None, None]}],
    ["Spring, summer, fall and winter,", "four seasons all year round!", "Spring, summer, fall and winter,", "round and round and round!"],
    {"song": "The Four Seasons Song",
     "shortTitle": "The Four Seasons Song 🌸☀️🍁❄️ for Kids",
     "longTitle": "The Four Seasons Song 🌸☀️🍁❄️ Seasons for Kids | Spring, Summer, Fall, Winter | Sunny Sprouts",
     "hook": "🌸☀️🍁❄️ Spring, summer, fall and winter, four seasons all year round!",
     "about": "Travel through the year with Blossom Flower, Sunny Sun, Maple Leaf and Flurry Snowflake. Each season has its own colors, weather and fun: flowers in spring, splashing in summer, crunchy leaves in fall and snowmen in winter.",
     "learn": ["the four seasons in order", "weather in each season", "what we do in spring, summer, fall and winter", "nature changes through the year"],
     "tags": ["seasons song", "four seasons song", "seasons for kids", "spring summer fall winter", "seasons of the year", "weather song for kids", "learn seasons", "autumn song for kids", "winter song for kids", "science for kids"],
     "hashtags": ["#seasons", "#learningsongs", "#kidssongs", "#weather"], "playlist": "Seasons & Weather Songs"},
    styles=["bright orchestral pop, dreamy and joyful"], outro=("All year round!",), outro_text="HOORAY!"))

# 19 --------------------------------------------------------------- monsters
SONGS.append(song(
    "monster-dance", "MonsterDance", "night", ["Silly Monster", "Dance!"], "Silly Monster Dance!",
    [("monsterpurple", "Mo", "💜", "a purple monster with one big eye"),
     ("monstergreen", "Gloop", "💚", "a fuzzy green monster with three eyes"),
     ("monsterblue", "Fuzz", "💙", "a fluffy blue monster who gives big hugs"),
     ("monsterorange", "Bop", "🧡", "an orange monster who loves to spin"),
     ("monsterpink", "Zizi", "🩷", "a pink monster who loves to clap")],
    [{"lines": ["I'm a little monster, purple and round,", "with one big eye, I look around!", "I'm a fuzzy monster, green as a pea,", "with three big eyes, I see, see, see!"], "focus": [0, 1], "words": [w("1 EYE", P), None, w("3 EYES", G), None]},
     {"lines": ["I'm a blue monster, fuzzy and tall,", "I give the biggest hugs of all!", "Stomp, stomp, stomp my feet,", "monster dancing to the beat!"], "focus": [2], "words": [w("HUG", B), None, w("STOMP", B), None]},
     {"lines": ["I'm an orange monster, I love to spin,", "round and round with a great big grin!", "I'm a pink monster, I love to clap,", "clap, clap, clap, and snap, snap, snap!"], "focus": [3, 4], "words": [w("SPIN", O), None, w("CLAP", K), None]}],
    ["Do the silly monster dance,", "stomp, stomp, wiggle and prance!", "Make a funny monster face", "and dance all over the place!"],
    {"song": "Silly Monster Dance",
     "shortTitle": "Silly Monster Dance 👾 Funny Dance Song for Kids",
     "longTitle": "Silly Monster Dance 👾💜 Funny Monster Song for Kids | Friendly Monsters Dance | Sunny Sprouts",
     "hook": "💜💚💙🧡🩷 Stomp, spin, clap and make a funny face! Do the silly monster dance!",
     "about": "Meet five friendly, silly monsters: Mo, Gloop, Fuzz, Bop and Zizi! Count their eyes, stomp, spin and clap, and make funny monster faces. A goofy dance song that's silly, not scary.",
     "learn": ["counting eyes: one, two, three", "colors: purple, green, blue, orange, pink", "dance moves: stomp, spin, clap", "making faces: happy, silly"],
     "tags": ["monster song for kids", "monster dance", "silly songs for kids", "funny songs for kids", "dance song for kids", "friendly monsters", "movement songs for kids", "kids dance party", "colors song", "brain break songs"],
     "hashtags": ["#monsterdance", "#sillysongs", "#kidssongs", "#dancesong"], "playlist": "Dance & Movement Songs"},
    bridge={"lines": ["Monsters, make a growly face! Rawr!", "Now a silly face! Bleh!", "Now a happy face! Hee, hee!", "Monsters are our friends! Yay!"], "words": [w("RAWR!", P), w("SILLY", G), w("HAPPY", Y), w("FRIENDS", K)]},
    sky="night", styles=["silly surf rock, goofy and friendly, not scary"], outro=("Monster dance, hooray!",), outro_text="RAWR!"))

# 20 --------------------------------------------------------------- ABC
SONGS.append(song(
    "abc-parade", "AbcParade", "meadow", ["ABC Animal", "Parade!"], "ABC Animal Parade!",
    [("fox", "Foxy Fox", "🦊", "leads the alphabet parade"),
     ("bunny", "Bunny Bo", "🐰", "hops from A to Z"),
     ("chick", "Chirpy Chick", "🐥", "sings every letter"),
     ("bear", "Benji Bear", "🐻", "beats the parade drum"),
     ("frog", "Froggy", "🐸", "jumps at every letter")],
    [{"lines": ["A is for apple, B is for bee,", "C is for cat, climbing a tree!", "D is for dog, E is for egg,", "F is for frog with a jumpy leg!"], "focus": [0, 4], "words": [w("A · B", R), w("C", O), w("D · E", G), w("F", B)]},
     {"lines": ["G is for goat, H is for hen,", "I is for igloo, J, jump again!", "K is for kite up in the sky,", "L is for lion, M, moon so high!"], "focus": [1, 2], "words": [w("G · H", P), w("I · J", K), w("K", R), w("L · M", O)]},
     {"lines": ["N is for nest, O, octopus,", "P is for pig, Q, quiet, shush!", "R is for rainbow, S is for sun,", "T is for turtle, slow but fun!"], "focus": [3], "words": [w("N · O", G), w("P · Q", B), w("R · S", P), w("T", K)]},
     {"lines": ["U is for umbrella, V is for van,", "W, whale, catch it if you can!", "X is for xylophone, Y, yo-yo,", "Z is for zebra, now there we go!"], "focus": [0, 4], "words": [w("U · V", R), w("W", O), w("X · Y", G), w("Z", B)]}],
    ["A B C, sing with me,", "march in the alphabet parade!", "Letters, letters, one by one,", "learning letters is so much fun!"],
    {"song": "ABC Animal Parade",
     "shortTitle": "ABC Animal Parade 🔤 Alphabet Song for Kids",
     "longTitle": "ABC Animal Parade 🔤🦊 Alphabet Song for Kids | A to Z Phonics Song | Sunny Sprouts",
     "hook": "🔤 A is for apple, B is for bee… march from A to Z in the ABC Animal Parade!",
     "about": "March through the whole alphabet with Foxy Fox, Bunny Bo, Chirpy Chick, Benji Bear and Froggy. Every letter from A to Z gets a word and a big colorful letter on screen: apple, bee, cat, dog… all the way to zebra!",
     "learn": ["the alphabet from A to Z", "letter sounds and first words", "letter recognition", "new vocabulary words"],
     "tags": ["abc song", "alphabet song", "abc song for kids", "phonics song", "a to z song", "learn the alphabet", "letters for kids", "abc for toddlers", "alphabet for kids", "phonics for kids"],
     "hashtags": ["#abcsong", "#alphabet", "#kidssongs", "#phonics"], "playlist": "Learning Songs"},
    styles=["marching band with glockenspiel and snare drum"], outro=("From A to Z, hooray!",), outro_text="A to Z!"))

if __name__ == "__main__":
    print(len(SONGS), "specs:", ", ".join(SONGS))
