#!/usr/bin/env python3
"""Writes cartoon/src/songs/<slug>.json for the fourth batch: bedtime and animal songs that start singing at once.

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


INTRO = 2000  # the song starts singing within 2 seconds

COMMON_TAGS = ["kids songs", "songs for kids", "toddler songs", "preschool songs", "nursery rhymes", "sing along songs for kids", "children's songs", "sunny sprouts"]


def sec(kind, x):
    out = {"kind": kind, "ms": 16000, "lines": x["lines"]}
    for k in ("focus", "words", "scene", "sky", "freeze", "weather"):
        if k in x:
            out[k] = x[k]
    return out


def song(slug, id, scene, title_p, title_l, cast, verses, chorus, meta, *, bridge=None, sky="day", mood="party", styles=(), outro=("Hooray!",), outro_text="HOORAY!", chorus_extra=None, form="VCVCVCBCC"):
    ch = {"lines": chorus, **(chorus_extra or {})}
    body, vi = [], 0
    for f in form:
        if f == "V":
            body.append(sec("verse", verses[vi])); vi += 1
        elif f == "C":
            body.append(sec("chorus", ch))
        else:
            body.append(sec("bridge", bridge))
    assert vi == len(verses), (slug, vi, len(verses))
    spec = {
        "slug": slug,
        "id": id,
        "audio": f"audio/{slug}.mp3",
        "durationFrames": round((INTRO + 16000 * len(body) + 6000) * 30 / 1000),
        "scene": scene,
        "sky": sky,
        "mood": mood,
        "styles": list(styles),
        "title": {"portrait": title_p, "landscape": [title_l]},
        "outroText": outro_text,
        "cast": [{"kind": c[0], "name": c[1], "emoji": c[2], "about": c[3], **({"scale": c[4]} if len(c) > 4 else {})} for c in cast],
        "sections": [{"kind": "intro", "ms": INTRO}] + body + [{"kind": "outro", "ms": 6000, "lines": list(outro)}],
        "meta": {**meta, "tags": meta["tags"] + COMMON_TAGS},
    }
    with open(os.path.join(OUT, f"{slug}.json"), "w") as fh:
        json.dump(spec, fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    return slug


SONGS = []
BED = "Bedtime Lullabies"
ANI = "Animal Songs"

# 1 ---------------------------------------------------------------- twinkle (traditional rhyme)
SONGS.append(song(
    "twinkle-little-star", "TwinkleLittleStar", "night", ["Twinkle, Twinkle,", "Little Star"], "Twinkle, Twinkle, Little Star",
    [("star2", "Twinkle Star", "⭐", "shines all night long"),
     ("moonbuddy", "Luna Moon", "🌙", "smiles down at sleepy friends"),
     ("bunny", "Bella Bunny", "🐰", "yawns a big bunny yawn"),
     ("bear", "Teddy Bear", "🧸", "loves a goodnight hug"),
     ("sheep", "Woolly Sheep", "🐑", "is soft and fluffy like a cloud")],
    [{"lines": ["When the blazing sun is gone,", "when he nothing shines upon,", "then you show your little light,", "twinkle, twinkle, all the night."], "focus": [0, 1], "words": [None, None, w("LIGHT", Y), None]},
     {"lines": ["Then the traveller in the dark", "thanks you for your tiny spark;", "he could not see which way to go,", "if you did not twinkle so."], "focus": [0], "words": [None, w("SPARK", Y), None, None]},
     {"lines": ["In the dark blue sky you keep,", "and often through my curtains peep,", "for you never shut your eye", "till the sun is in the sky."], "focus": [1, 0], "words": [None, w("PEEP", B), None, None]}],
    ["Twinkle, twinkle, little star,", "how I wonder what you are!", "Up above the world so high,", "like a diamond in the sky."],
    {"song": "Twinkle, Twinkle, Little Star",
     "shortTitle": "Twinkle, Twinkle, Little Star ⭐ Lullaby for Babies",
     "longTitle": "Twinkle Twinkle Little Star ⭐🌙 Lullaby for Babies & Toddlers | Bedtime Song | Sunny Sprouts",
     "hook": "⭐🌙 Twinkle, twinkle, little star… a soft bedtime lullaby to help little ones fall asleep.",
     "about": "The classic nursery rhyme as a gentle lullaby with Twinkle Star, Luna Moon, Bella Bunny, Teddy Bear and Woolly Sheep.",
     "learn": ["a calm bedtime routine", "the classic Twinkle Twinkle nursery rhyme", "night words: star, moon, sky", "winding down before sleep"],
     "tags": ["twinkle twinkle little star", "lullaby for babies", "bedtime songs for kids", "lullaby for toddlers", "baby sleep song", "nursery rhymes lullaby", "twinkle twinkle lullaby", "sleep music for babies"],
     "hashtags": ["#twinkletwinkle", "#lullaby", "#kidssongs"], "playlist": BED},
    bridge={"lines": ["Bunny yawns and Teddy too,", "Woolly Sheep says, 'Night to you!'", "Moon is smiling, soft and bright,", "close your eyes and say goodnight."], "focus": [2, 3, 4], "words": [w("YAWN", P), None, None, w("GOODNIGHT", B)]},
    mood="calm", styles=["the traditional Twinkle Twinkle Little Star melody", "music box, celesta and soft strings"], outro=("Goodnight, little star.",), outro_text="GOODNIGHT"))

# 2 ---------------------------------------------------------------- counting sheep
SONGS.append(song(
    "counting-sheep", "CountingSheep", "nightfarm", ["Counting", "Sheep"], "Counting Sheep",
    [("sheep", "Woolly Sheep", "🐑", "jumps over the fence first"),
     ("moonbuddy", "Luna Moon", "🌙", "counts along from the sky"),
     ("sheep", "Fluffy Sheep", "🐑", "is the softest jumper", 0.85),
     ("bunny", "Sleepy Bunny", "🐰", "is counting sheep to fall asleep"),
     ("sheep", "Little Lamb", "🐑", "jumps last, number ten", 0.65)],
    [{"lines": ["One little sheep jumps over the gate,", "hop, it's getting very late!", "Two little sheep jump soft and slow,", "over the fence and off they go."], "focus": [0], "words": [w("1", R), None, w("2", O), None]},
     {"lines": ["Three little sheep and four in a row,", "fluffy and white as winter snow.", "Five little sheep, they jump so high,", "under the moon in the sleepy sky."], "focus": [2, 1], "words": [w("3 4", Y), None, w("5", G), None]},
     {"lines": ["Six and seven, eight and nine,", "sleepy sheep all in a line.", "Number ten jumps last of all,", "yawn, yawn, yawn, goodnight to all."], "focus": [4, 3], "words": [w("6 7 8 9", B), None, w("10", P), w("YAWN", K)]}],
    ["Counting sheep, counting sheep,", "one by one, we fall asleep.", "Over the fence, baa, baa, baa,", "goodnight, sheep, wherever you are."],
    {"song": "Counting Sheep",
     "shortTitle": "Counting Sheep 🐑 Sleepy Counting Song for Kids",
     "longTitle": "Counting Sheep 🐑🌙 Bedtime Counting Song 1 to 10 | Lullaby for Toddlers | Sunny Sprouts",
     "hook": "🐑🌙 One little sheep, two little sheep… count to ten and drift off to sleep!",
     "about": "A gentle bedtime counting song: the sheep jump over the fence one by one under the moon until number ten.",
     "learn": ["counting from 1 to 10", "a calm bedtime routine", "slowing down before sleep", "farm animals at night"],
     "tags": ["counting sheep song", "bedtime songs for kids", "lullaby for toddlers", "counting song 1 to 10", "sleep song for kids", "sheep song for kids", "baby sleep song", "calm songs for kids"],
     "hashtags": ["#countingsheep", "#bedtime", "#kidssongs"], "playlist": BED},
    bridge={"lines": ["Little lamb, it's time for bed,", "rest your fluffy, sleepy head.", "One to ten, now we're done,", "goodnight, sheep, and everyone!"], "focus": [4], "words": [None, None, w("1 to 10", G), w("GOODNIGHT", B)]},
    sky="night", mood="calm", styles=["soft lullaby with gentle ukulele and music box", "gentle sheep baa sounds"], outro=("Goodnight, sheep.",), outro_text="BAA!"))

# 3 ---------------------------------------------------------------- goodnight farm
SONGS.append(song(
    "goodnight-farm", "GoodnightFarm", "nightfarm", ["Goodnight,", "Farm Animals"], "Goodnight, Farm Animals",
    [("cow", "Daisy Cow", "🐄", "says moo, goodnight"),
     ("pig", "Pinky Pig", "🐷", "snuggles in the hay"),
     ("duck", "Ducky", "🦆", "tucks her head under her wing"),
     ("horse", "Henry Horse", "🐴", "whispers a soft neigh"),
     ("sheep", "Woolly Sheep", "🐑", "says baa so slow")],
    [{"lines": ["The sun goes down behind the barn,", "it's quiet now upon the farm.", "Daisy Cow says, 'Moo, goodnight,'", "and lies down in the soft moonlight."], "focus": [0], "words": [None, None, w("MOO", BR), None]},
     {"lines": ["Pinky Pig says, 'Oink, sleep tight,'", "snuggled in the hay tonight.", "Ducky tucks her head away,", "'Quack, goodnight, I'm done with play.'"], "focus": [1, 2], "words": [w("OINK", K), None, None, w("QUACK", Y)]},
     {"lines": ["Henry Horse says, 'Neigh,' so low,", "Woolly Sheep says, 'Baa,' so slow.", "All the farm is fast asleep,", "not a moo and not a peep."], "focus": [3, 4], "words": [w("NEIGH", BR), w("BAA", P), None, None]}],
    ["Goodnight, goodnight, farm animals,", "the stars are shining bright.", "Goodnight, goodnight, farm animals,", "sleep tight, sleep tight, goodnight."],
    {"song": "Goodnight, Farm Animals",
     "shortTitle": "Goodnight, Farm Animals 🐄🌙 Bedtime Song for Kids",
     "longTitle": "Goodnight, Farm Animals 🐄🐷🌙 Bedtime Song for Toddlers | Animal Sounds Lullaby | Sunny Sprouts",
     "hook": "🐄🐷🦆🐴🐑 The sun goes down on the farm… let's say goodnight to all the animals!",
     "about": "Daisy Cow, Pinky Pig, Ducky, Henry Horse and Woolly Sheep whisper their sounds and fall asleep one by one.",
     "learn": ["farm animals and their sounds", "a calm bedtime routine", "quiet, whispering voices", "saying goodnight"],
     "tags": ["goodnight song", "bedtime songs for kids", "farm animals lullaby", "lullaby for toddlers", "animal sounds lullaby", "sleep song for kids", "farm animal sounds", "baby sleep song"],
     "hashtags": ["#goodnight", "#farmanimals", "#kidssongs"], "playlist": BED},
    bridge={"lines": ["Moo… oink… quack… neigh… baa…", "whisper softly, far away.", "Now it's your turn, close your eyes,", "dream until the sun will rise."], "words": [w("SHHH", P), None, None, None]},
    sky="night", mood="calm", styles=["gentle country lullaby with soft acoustic guitar and harmonica", "soft whispered animal sounds"], outro=("Goodnight, farm.",), outro_text="GOODNIGHT"))

# 4 ---------------------------------------------------------------- sleepy animals
SONGS.append(song(
    "sleepy-animals", "SleepyAnimals", "night", ["Sleepy Little", "Animals"], "Sleepy Little Animals",
    [("bunny", "Bella Bunny", "🐰", "yawns so wide"),
     ("kitten", "Mittens Kitten", "🐱", "curls up and purrs"),
     ("puppy", "Pepper Puppy", "🐶", "turns around and finds his bed"),
     ("chick", "Pip the Chick", "🐥", "tucks her little wings"),
     ("bear", "Teddy Bear", "🧸", "gives one more hug")],
    [{"lines": ["Little Bunny yawns so wide,", "her floppy ears flop side to side.", "Mittens Kitten curls up small,", "purr, purr, purr, the softest of all."], "focus": [0, 1], "words": [w("YAWN", P), None, None, w("PURR", O)]},
     {"lines": ["Pepper Puppy finds his bed,", "turns around and lays his head.", "Pip the Chick says, 'Peep, peep, peep,'", "tucks her wings and falls asleep."], "focus": [2, 3], "words": [None, None, w("PEEP", Y), None]},
     {"lines": ["Teddy Bear gives one more hug,", "snuggled in his cozy rug.", "All the animals, one, two, three,", "close their eyes, just like me."], "focus": [4], "words": [w("HUG", R), None, None, None]}],
    ["Sleepy little animals,", "yawning one by one.", "Sleepy little animals,", "the busy day is done."],
    {"song": "Sleepy Little Animals",
     "shortTitle": "Sleepy Little Animals 🐰💤 Bedtime Song for Kids",
     "longTitle": "Sleepy Little Animals 🐰🐱🐶💤 Bedtime Song for Toddlers | Yawn, Stretch & Sleep | Sunny Sprouts",
     "hook": "🐰🐱🐶🐥🧸 Yawn like Bunny, stretch like Kitten… all the little animals are getting sleepy!",
     "about": "Bella Bunny, Mittens Kitten, Pepper Puppy, Pip the Chick and Teddy Bear get ready for bed, and kids yawn and stretch along.",
     "learn": ["a calm wind-down routine", "yawning and stretching before sleep", "animal names", "saying goodnight"],
     "tags": ["bedtime songs for kids", "sleepy song for toddlers", "lullaby for toddlers", "baby sleep song", "animal lullaby", "calm down song for kids", "goodnight song", "sleep music for kids"],
     "hashtags": ["#bedtime", "#lullaby", "#kidssongs"], "playlist": BED},
    bridge={"lines": ["Can you yawn like Bunny? Yawn…", "Can you stretch like Kitten? Mmm…", "Can you curl up like Puppy?", "Now close your eyes… goodnight."], "focus": [0, 1, 2], "words": [w("YAWN", P), w("STRETCH", O), w("CURL UP", BR), w("GOODNIGHT", B)]},
    mood="calm", styles=["dreamy lullaby with harp, soft piano and gentle humming"], outro=("Sweet dreams.",), outro_text="SWEET DREAMS"))

# 5 ---------------------------------------------------------------- teddy bear (traditional rhyme)
SONGS.append(song(
    "teddy-bear", "TeddyBearTurn", "playroom", ["Teddy Bear,", "Teddy Bear"], "Teddy Bear, Teddy Bear",
    [("bear", "Teddy Bear", "🧸", "turns around and touches the ground"),
     ("bunny", "Bella Bunny", "🐰", "copies everything Teddy does"),
     ("star2", "Twinkle Star", "⭐", "lights the way to bed"),
     ("moonbuddy", "Luna Moon", "🌙", "says it's time to sleep")],
    [{"lines": ["Teddy bear, teddy bear, turn around,", "teddy bear, teddy bear, touch the ground.", "Teddy bear, teddy bear, show your shoe,", "teddy bear, teddy bear, that will do!"], "focus": [0], "words": [w("TURN", R), w("TOUCH", O), w("SHOE", B), None]},
     {"lines": ["Teddy bear, teddy bear, reach up high,", "teddy bear, teddy bear, touch the sky.", "Teddy bear, teddy bear, bend down low,", "teddy bear, teddy bear, touch your toe!"], "focus": [0, 1], "words": [w("REACH", G), w("SKY", B), w("BEND", P), w("TOES", K)]},
     {"lines": ["Teddy bear, teddy bear, climb the stairs,", "teddy bear, teddy bear, brush your hair.", "Teddy bear, teddy bear, turn out the light,", "teddy bear, teddy bear, say goodnight!"], "focus": [0, 3], "words": [None, None, w("LIGHTS OFF", P), w("GOODNIGHT", B)]}],
    ["Teddy bear, teddy bear, play with me,", "teddy bear, teddy bear, one, two, three!", "Teddy bear, teddy bear, soft and slow,", "time for bed, and off we go."],
    {"song": "Teddy Bear, Teddy Bear",
     "shortTitle": "Teddy Bear, Teddy Bear 🧸 Turn Around! Bedtime Rhyme",
     "longTitle": "Teddy Bear, Teddy Bear, Turn Around 🧸🌙 Bedtime Action Song for Toddlers | Sunny Sprouts",
     "hook": "🧸 Teddy bear, teddy bear, turn around… touch the ground… and say goodnight!",
     "about": "The classic action rhyme: turn around, touch the ground, reach up high, then lights off and goodnight with Teddy Bear and Bella Bunny.",
     "learn": ["following simple actions", "body words: shoe, toes, hair", "a bedtime routine: pajamas, teeth, hug, lights off", "calming down after play"],
     "tags": ["teddy bear teddy bear turn around", "teddy bear song", "bedtime songs for kids", "action songs for toddlers", "nursery rhymes", "bedtime routine song", "lullaby for toddlers", "goodnight song"],
     "hashtags": ["#teddybear", "#bedtime", "#kidssongs"], "playlist": BED},
    bridge={"lines": ["Pajamas on? Yes!", "Teeth all clean? Yes!", "A big warm hug? Yes!", "Now let's sleep… shhh."], "focus": [1, 2, 3], "words": [w("PAJAMAS", B), w("TEETH", G), w("HUG", R), w("SHHH", P)]},
    sky="night", mood="calm", styles=["gentle bouncy nursery rhyme with ukulele and glockenspiel", "softer and sleepier toward the end"], outro=("Goodnight, Teddy.",), outro_text="GOODNIGHT"))

# 6 ---------------------------------------------------------------- old macdonald (traditional)
SONGS.append(song(
    "old-macdonald", "OldMacdonald", "farm", ["Old MacDonald", "Had a Farm"], "Old MacDonald Had a Farm",
    [("cow", "Daisy Cow", "🐄", "says moo, moo"),
     ("pig", "Pinky Pig", "🐷", "says oink, oink"),
     ("duck", "Ducky", "🦆", "says quack, quack"),
     ("sheep", "Woolly Sheep", "🐑", "says baa, baa"),
     ("horse", "Henry Horse", "🐴", "says neigh, neigh")],
    [{"lines": ["And on his farm he had a cow, E-I-E-I-O!", "With a moo, moo here and a moo, moo there,", "here a moo, there a moo, everywhere a moo, moo!", "Old MacDonald had a farm, E-I-E-I-O!"], "focus": [0], "words": [w("COW", BR), w("MOO", BR), None, None]},
     {"lines": ["And on his farm he had a pig, E-I-E-I-O!", "With an oink, oink here and an oink, oink there,", "here an oink, there an oink, everywhere an oink, oink!", "Old MacDonald had a farm, E-I-E-I-O!"], "focus": [1], "words": [w("PIG", K), w("OINK", K), None, None]},
     {"lines": ["And on his farm he had a duck, E-I-E-I-O!", "With a quack, quack here and a quack, quack there,", "here a quack, there a quack, everywhere a quack, quack!", "Old MacDonald had a farm, E-I-E-I-O!"], "focus": [2], "words": [w("DUCK", Y), w("QUACK", Y), None, None]}],
    ["Old MacDonald had a farm,", "E-I-E-I-O!", "And on his farm he had some friends,", "E-I-E-I-O!"],
    {"song": "Old MacDonald Had a Farm",
     "shortTitle": "Old MacDonald Had a Farm 🐄 Animal Sounds Song",
     "longTitle": "Old MacDonald Had a Farm 🐄🐷🦆 Animal Sounds Song for Kids | Nursery Rhymes | Sunny Sprouts",
     "hook": "🐄🐷🦆🐑🐴 E-I-E-I-O! Moo, oink, quack, baa and neigh on Old MacDonald's farm!",
     "about": "The classic farm song with Daisy Cow, Pinky Pig, Ducky, Woolly Sheep and Henry Horse. Sing the animal sounds along!",
     "learn": ["farm animals: cow, pig, duck, sheep, horse", "animal sounds", "the classic Old MacDonald nursery rhyme", "singing along with repetition"],
     "tags": ["old macdonald had a farm", "old macdonald", "farm animals song", "animal sounds song", "nursery rhymes", "farm song for kids", "e i e i o", "animal songs for toddlers"],
     "hashtags": ["#oldmacdonald", "#farmanimals", "#kidssongs"], "playlist": ANI},
    bridge={"lines": ["And on his farm he had a sheep and a horse, E-I-E-I-O!", "With a baa, baa here and a neigh, neigh there,", "here a baa, there a neigh, everywhere a baa, neigh!", "Old MacDonald had a farm, E-I-E-I-O!"], "focus": [3, 4], "words": [w("SHEEP", P), w("BAA", P), w("NEIGH", BR), None]},
    styles=["the traditional Old MacDonald Had a Farm melody", "bouncy country hoedown with banjo and fiddle", "playful animal sound effects"], outro=("E-I-E-I-O!",), outro_text="E-I-E-I-O!"))

# 7 ---------------------------------------------------------------- five little ducks (traditional)
SONGS.append(song(
    "five-little-ducks", "FiveLittleDucks", "meadow", ["Five Little", "Ducks"], "Five Little Ducks",
    [("duck", "Mother Duck", "🦆", "calls her ducklings home", 1.25),
     ("duck", "Dibble", "🐤", "the first little duck", 0.7),
     ("duck", "Dabble", "🐤", "the second little duck", 0.7),
     ("duck", "Dot", "🐤", "the third little duck", 0.7),
     ("duck", "Daisy", "🐤", "the fourth little duck", 0.7),
     ("duck", "Dash", "🐤", "the fifth little duck", 0.7)],
    [{"lines": ["Five little ducks went out one day,", "over the hill and far away.", "Mother Duck said, 'Quack, quack, quack, quack,'", "but only four little ducks came back."], "focus": [0], "words": [w("5", R), None, w("QUACK", Y), w("4", O)]},
     {"lines": ["Four little ducks went out one day,", "over the hill and far away.", "Mother Duck said, 'Quack, quack, quack, quack,'", "but only three little ducks came back."], "focus": [0], "words": [w("4", O), None, None, w("3", Y)]},
     {"lines": ["Three little ducks went out one day,", "over the hill and far away.", "Mother Duck said, 'Quack, quack, quack, quack,'", "but only two little ducks came back."], "focus": [0], "words": [w("3", Y), None, None, w("2", G)]},
     {"lines": ["Two little ducks went out one day,", "over the hill and far away.", "Mother Duck said, 'Quack, quack, quack, quack,'", "but only one little duck came back."], "focus": [0], "words": [w("2", G), None, None, w("1", B)]},
     {"lines": ["One little duck went out one day,", "over the hill and far away.", "Mother Duck said, 'Quack, quack, quack, quack,'", "but none of the five little ducks came back."], "focus": [0], "words": [w("1", B), None, None, w("0", P)]},
     {"lines": ["Mother Duck went out one day,", "over the hill and far away.", "She said, 'QUACK, QUACK, QUACK, QUACK!'", "and all of the five little ducks came back!"], "focus": [0], "words": [None, None, w("QUACK!", Y), w("5!", R)]}],
    ["Quack, quack, quack, quack,", "little ducks, come back!", "Over the hill and far away,", "come home, little ducks, today!"],
    {"song": "Five Little Ducks",
     "shortTitle": "Five Little Ducks 🦆 Counting Song for Kids",
     "longTitle": "Five Little Ducks 🦆🐤 Counting Song for Kids | Count Down from 5 | Nursery Rhymes | Sunny Sprouts",
     "hook": "🦆🐤 Five little ducks went out one day… how many will come back? Let's count!",
     "about": "The classic counting rhyme: Mother Duck's five ducklings wander over the hill, and kids count down from five until everyone comes home.",
     "learn": ["counting down from 5 to 0", "the classic Five Little Ducks nursery rhyme", "duck sounds", "coming home to Mom"],
     "tags": ["five little ducks", "5 little ducks", "counting song for kids", "duck song for kids", "nursery rhymes", "counting down song", "animal songs for toddlers", "number song"],
     "hashtags": ["#fivelittleducks", "#countingsong", "#kidssongs"], "playlist": ANI},
    form="VVCVVCVVCC",
    styles=["the traditional Five Little Ducks melody", "warm acoustic guitar and xylophone", "cute duck quack sound effects"], outro=("Quack, quack, hooray!",), outro_text="QUACK!"))

# 8 ---------------------------------------------------------------- move like the animals
SONGS.append(song(
    "animal-moves", "AnimalMoves", "meadow", ["Move Like", "the Animals!"], "Move Like the Animals!",
    [("frog", "Hopper Frog", "🐸", "hops high"),
     ("penguin", "Pip Penguin", "🐧", "waddles side to side"),
     ("elephant", "Ellie Elephant", "🐘", "stomps her big feet"),
     ("monkey", "Milo Monkey", "🐒", "swings his arms"),
     ("bluebird", "Bobby Bluebird", "🐦", "flaps his wings")],
    [{"lines": ["Can you hop like a frog? Hop, hop, hop!", "Jump up high and never stop!", "Can you waddle like a penguin? Waddle, waddle,", "side to side, a wibble-wobble!"], "focus": [0, 1], "words": [w("HOP", G), None, w("WADDLE", B), None], "scene": "garden"},
     {"lines": ["Can you stomp like an elephant? Stomp, stomp, stomp!", "Big, big feet go romp, romp, romp!", "Can you swing like a monkey? Ooh, ooh, ah!", "Swing your arms, hooray, hurrah!"], "focus": [2, 3], "words": [w("STOMP", P), None, w("SWING", BR), None], "scene": "jungle"},
     {"lines": ["Can you flap like a bird? Flap, flap, flap!", "Fly around, then give a clap!", "Now let's do them all, one, two, three,", "move like the animals, follow me!"], "focus": [4], "words": [w("FLAP", B), w("CLAP", R), None, None], "scene": "meadow"}],
    ["Move like the animals, move, move, move!", "Get up now and find your groove!", "Hop and stomp and flap and sway,", "move like the animals every day!"],
    {"song": "Move Like the Animals",
     "shortTitle": "Move Like the Animals! 🐸 Animal Action Song",
     "longTitle": "Move Like the Animals! 🐸🐧🐘 Animal Action Song for Kids | Hop, Waddle, Stomp | Sunny Sprouts",
     "hook": "🐸🐧🐘🐒🐦 Hop like a frog, waddle like a penguin, stomp like an elephant! Get up and move!",
     "about": "An action song with Hopper Frog, Pip Penguin, Ellie Elephant, Milo Monkey and Bobby Bluebird. Kids copy each animal's move.",
     "learn": ["animal names and how they move", "big body movements: hop, waddle, stomp, swing, flap", "listening and copying", "an active brain break"],
     "tags": ["animal action song", "move like the animals", "movement songs for kids", "action songs for toddlers", "animal songs for kids", "brain break songs", "dance song for kids", "animal moves for kids"],
     "hashtags": ["#animalsongs", "#actionsongs", "#kidssongs"], "playlist": ANI},
    bridge={"lines": ["Hop, hop, hop like a frog!", "Waddle, waddle like a penguin!", "Stomp, stomp like an elephant!", "Swing and flap and… FREEZE!"], "words": [w("HOP", G), w("WADDLE", B), w("STOMP", P), w("FREEZE", R)], "scene": "meadow"},
    styles=["bouncy jungle pop with marimba, drums and playful animal sound effects"], outro=("Move, move, hooray!",), outro_text="HOORAY!"))

# 9 ---------------------------------------------------------------- guess the animal
SONGS.append(song(
    "guess-the-animal", "GuessAnimal", "jungle", ["Guess the", "Animal!"], "Guess the Animal!",
    [("giraffe", "Gigi Giraffe", "🦒", "has a long, long neck"),
     ("elephant", "Ellie Elephant", "🐘", "has a long trunk and big ears"),
     ("penguin", "Pip Penguin", "🐧", "waddles in the snow"),
     ("zebra", "Ziggy Zebra", "🦓", "has black and white stripes"),
     ("lion", "Leo Lion", "🦁", "has a fluffy mane and a big roar")],
    [{"lines": ["I'm tall and spotty with a long, long neck,", "who am I? A GIRAFFE! Let's check!", "I'm big and gray with a long, long nose,", "I'm an ELEPHANT, everybody knows!"], "focus": [0, 1], "words": [None, w("GIRAFFE", Y), None, w("ELEPHANT", P)], "scene": "jungle"},
     {"lines": ["I'm black and white and I waddle in the snow,", "I'm a PENGUIN, off I go!", "I've got black and white stripes from head to hoof,", "I'm a ZEBRA, here's the proof!"], "focus": [2, 3], "words": [None, w("PENGUIN", B), None, w("ZEBRA", D)], "scene": "snow"},
     {"lines": ["I've got a fluffy mane and I say, 'ROAR!'", "I'm a LION, hear me roar!", "Now you know us, every one,", "guessing animals is so much fun!"], "focus": [4], "words": [w("ROAR", O), w("LION", O), None, None], "scene": "jungle"}],
    ["Guess the animal, who can it be?", "Listen to the clues and sing with me!", "Guess the animal, one, two, three,", "who's that animal? Let's see!"],
    {"song": "Guess the Animal!",
     "shortTitle": "Guess the Animal! 🦒 Animal Riddle Song for Kids",
     "longTitle": "Guess the Animal! 🦒🐘🐧 Animal Riddle Song for Kids | Can You Guess? | Sunny Sprouts",
     "hook": "🦒🐘🐧🦓🦁 Listen to the clues… can you guess the animal before we sing it?",
     "about": "A riddle song: Gigi Giraffe, Ellie Elephant, Pip Penguin, Ziggy Zebra and Leo Lion give clues, and kids guess who it is.",
     "learn": ["animal names", "describing animals: tall, stripes, trunk, mane", "listening to clues and guessing", "jungle and snow animals"],
     "tags": ["guess the animal", "animal riddles for kids", "animal song for kids", "guessing game for kids", "jungle animals song", "learn animals", "animal names for kids", "who am i song"],
     "hashtags": ["#guesstheanimal", "#animalsongs", "#kidssongs"], "playlist": ANI},
    bridge={"lines": ["Who says roar? LION!", "Who has stripes? ZEBRA!", "Who has a trunk? ELEPHANT!", "Who's the tallest? GIRAFFE!"], "focus": [4, 3, 1, 0], "words": [w("LION", O), w("ZEBRA", D), w("ELEPHANT", P), w("GIRAFFE", Y)], "scene": "jungle"},
    styles=["playful quiz-show kids pop with marimba and a ticking clock before each answer"], outro=("You guessed them all!",), outro_text="YAY!"))

print("\n".join(SONGS))
