# The pictures: list and prompts (spoilers)

Everything the game shows today, days 1 to 9, as a list for real photos. Nothing is generated yet:
Alex decides on the look and the price first. The rework may drop days or add new ones, so **don't
order the whole list at once.** The test at the bottom of this page comes first.

| Kind | How many | What it means |
|---|---|---|
| new | 43 | Generated from a prompt |
| edit | 24 | An older picture with one thing changed. Never generated again from nothing |
| script | 9 | Made here from other pictures, free |

**The price** is (43 new + 24 edits) x tries per picture x price per try. With four tries each that is
268 tries. I can't look up prices from here.

**Look.** Family snapshots from the early 1990s. Generate clean, then a script here shrinks them to
640x480 and dithers to 256 colors. That gives every picture the same age and hides small flaws.
Landscape 4:3, 1024 wide or more. Invented adults only, except the two boys in p25.

**Style line, add to every new prompt:**
> Amateur 35mm film photo, early 1990s, direct on-camera flash, slightly faded color, ordinary
> suburban setting, plain eye-level framing, 4:3 landscape, no text, no logos, no watermark.

Outdoor and night pictures: "natural light" in place of the flash.

**End every edit with:** "Keep everything else in the photo exactly the same."

**When choosing between results,** take the most boring one. If a picture looks like a horror film,
it is wrong. What is in bold must be exact: a right or wrong answer depends on it.

**Numbers and lines** (p11, p34, p50, p53, p58, p64) are left blank by the generator and drawn in by the
script. Generators can't be trusted with "14".

## Photos of the second version

This is what the game really uses. Files `f..` are in `client/public/p/`, badges `k..` in `client/public/b/`. `f01` to `f04` (the dinner on days 1 to 4; `f02` isn't shown yet, it waits for day 2) and `k01` (Bett) come from the first set that was there already. Every dinner of day 6 is an edit of the same picture, with Bett's badge as the second image.

**k03** (edit)
> Edit this staff ID portrait photograph. The same woman, the same curly hair, the same mustard yellow cardigan, the same framing, light and grey backdrop. Her hair is neatly combed now and she smiles very happily into the camera, a wide, perfect, slightly too long smile showing her teeth, with wide open calm eyes. Photorealistic, the same photograph.

**k04** (edit)
> Edit this staff ID portrait photograph. The same woman, the same clothes, the same framing and grey backdrop. She is scared now: tired, with red rimmed eyes and messy hair, and she looks sideways over her shoulder, away from the camera, as if she had heard something behind her. Photorealistic, the same photograph.

**k02** (midjourney)
> amateur 35mm staff ID portrait photo from the early 1990s, plain grey backdrop, soft flash, head and shoulders, slightly faded color, film grain, a friendly man of 41, reddish curly hair, round glasses, checked shirt buttoned up to the top, bright curious eyes, leaning slightly forward --ar 4:5 --v 8.2 --raw

**f09** (`desk-1`, midjourney, then an edit of it, `desk-button`)
> amateur 35mm film photo from the early 1990s, an empty office desk with a beige CRT computer that is switched off, a wooden office chair, a chunky mustard yellow cable knit cardigan hanging over the back of the chair, no people, fluorescent light, dull office at night, slightly faded color, film grain --ar 4:3 --v 8.2 --raw
> Edit this photograph. The yellow cable knit cardigan hangs over the back of the chair with its button band towards the camera: down the front edge there is a row of five round buttons. Four of them are mustard yellow like the wool, and the one in the middle is bright blue, clearly visible. The rest of the cardigan stays the same yellow wool with the same cable pattern. Keep the same desk, the same beige computer that is switched off, the same chair, framing, light, colors and film grain. Nobody is in the picture. Photorealistic, the same photograph.

**f07** (edit)
> Edit this photograph. The older woman in the yellow cardigan (the second image shows her face) no longer sits at the table. She stands at the door in the back wall with her hand on the handle and looks back over her shoulder, frightened. Her chair in front is empty. The other five no longer smile, they all look at her. On the right front side of the table, closest to the camera, there is one more wooden chair, empty, with a small old portable radio standing on its seat. Keep the same room, the same framing, candlelight, clothes, food and table, and the same five other people. Photorealistic, the same photograph.

**f08** (edit)
> Edit this photograph. The older woman in the yellow cardigan is gone. Her chair in front is empty and pushed back from the table, and the door in the back wall stands open into a dark hallway. Exactly five people are left at the table. They no longer smile, they all look at the open door. On the right front side of the table, closest to the camera, there is one more wooden chair, empty, with a small old portable radio standing on its seat. Keep the same room, the same framing, candlelight, clothes, food and table, and the same five other people. Photorealistic, the same photograph.

**f06** (edit)
> Edit this photograph. The older woman in the yellow cardigan stays on her chair and looks at the camera, frightened. On the right front side of the table, closest to the camera, there is one more wooden chair, empty, with a small old portable radio standing on its seat. Keep the same room, the same framing, candlelight, clothes, food and table, and the same five other people. Photorealistic, the same photograph.

**f05** (edit)
> Edit this photograph. The older woman in the yellow cardigan stays on her chair and now smiles at the camera with exactly the same calm, content smile as the other five. On the right front side of the table, closest to the camera, there is one more wooden chair, empty, with a small old portable radio standing on its seat. Keep the same room, the same framing, candlelight, clothes, food and table, and the same five other people. Photorealistic, the same photograph.

`k11` to `k13` (Colm), `k14` to `k16` (Wendy), `k17` to `k19` (Gordon) and `k20` to `k22` (Nev) are the other three pictures of the same orders as `k02`, `k07`, `k05` and `k08`.

`k27` to `k30` (whoever takes over from Colm, 2026-12-30), four edits of `colm-badge-0` to `-3`. They belong to `k11`, `k12`, `k02` and `k13`, in this order, and `badges.json` lists them next to those.
> Edit this staff ID portrait photograph. The same man, the same curly red hair and beard, the same glasses, the same shirt, the same framing, light and grey backdrop. His hair and beard are neatly combed now and he smiles very happily into the camera, a wide, perfect, slightly too long smile showing his teeth, with wide open calm eyes. Photorealistic, the same photograph.

`k23` to `k26` (Pike, 2026-12-30), one order: amateur 35mm staff ID portrait photo from the early 1990s, plain grey backdrop, soft flash, head and shoulders, slightly faded color, film grain, a thin dry man of 63 with short white hair, trimmed white beard, thick square glasses, dark green knitted tie and brown corduroy jacket, one eyebrow slightly raised, trying not to smile --ar 4:5 --v 8.2 --raw

**k05** (midjourney)
> amateur 35mm staff ID portrait photo from the early 1990s, plain grey backdrop, soft flash, head and shoulders, slightly faded color, film grain, a kind tired man of 59, thin grey hair, beige cardigan over shirt and tie, heavy eyelids, polite half smile --ar 4:5 --v 8.2 --raw

**k08** (midjourney)
> amateur 35mm staff ID portrait photo from the early 1990s, plain grey backdrop, soft flash, head and shoulders, slightly faded color, film grain, a heavy unshaven man of 38 with long brown hair in a ponytail, black t-shirt under an open flannel shirt, bored deadpan look --ar 4:5 --v 8.2 --raw

**(only for f10)** (midjourney)
> amateur 35mm film photo from the early 1990s, a deserted small office at night, rows of empty desks with beige computers, a closed door with a large frosted glass pane in the back wall, nobody there, fluorescent light, slightly faded color, film grain --ar 4:3 --v 8.2 --raw

**f10** (edit)
> Edit this photograph of an empty office at night. Behind the large frosted glass pane in the back wall, next to the door, there now stands the woman from the second image, in her yellow cardigan. Her face and both flat hands are pressed against the glass from the other side, her mouth is open, she is scared and calls for help. She is slightly blurred by the glass, but one can recognize her gray curls and the yellow cardigan clearly. Nobody else is in the office. Keep everything else exactly the same: the room, the framing, the desks, computers and light. Photorealistic, the same photograph.

**k06** (midjourney)
> amateur 35mm staff ID portrait photo from the early 1990s, plain grey backdrop, soft flash, head and shoulders, slightly faded color, film grain, a tired thin woman of 34, pale, dark hair tied back loosely, shadows under her eyes, grey turtleneck, a small apologetic smile --ar 4:5 --v 8.2 --raw

**k07** (midjourney)
> amateur 35mm staff ID portrait photo from the early 1990s, plain grey backdrop, soft flash, head and shoulders, slightly faded color, film grain, a cheerful woman of 46, permed blonde hair, peach blouse with a bow, large earrings, very wide smile, lonely eyes --ar 4:5 --v 8.2 --raw

**f11** (edit)
> Edit this photograph. On the wooden chair on the right front side, closest to the camera, where the small radio stood, now sits the pale thin woman of 34 with dark hair tied back and the grey turtleneck from the second image. She is seen from behind and turns her head over her shoulder to the camera, with exactly the same calm, content smile as the others. The radio is gone from the chair and stands on the table in front of her. The older woman in the yellow cardigan stays on her chair with the same smile. Exactly seven people at the table, nobody else, no empty chair. Keep the same room, the same framing, candlelight, clothes, food and table, and the same five other people in the same places. Photorealistic, the same photograph.

**f12** (edit)
> Edit this photograph. The older woman in the yellow cardigan is gone, and her chair in the middle front is empty. The woman in the grey turtleneck on the right front chair is frightened now, with wide eyes, and still looks over her shoulder into the camera. The other five people stay exactly as they are, with the same faces and the same calm smile. Exactly six people, one empty chair in the middle front. Keep the same room, the same framing, candlelight, clothes, food, radio and table. Photorealistic, the same photograph.

**f13** (edit)
> Edit this photograph. The wooden chair on the right front side and the small radio on it are gone, there is only dark floor and the edge of the tablecloth. The older woman in the yellow cardigan stays on her chair with the same calm smile. Exactly six people at the table, nobody else, no empty chair. Keep the same room, the same framing, candlelight, clothes, food and table, and the same five other people in the same places. Photorealistic, the same photograph.

**f14** (midjourney, the first of four)
> a small empty kitchen, a round table with one full plate of food and a glass, one chair pulled out as if somebody had just stood up, amateur 35mm film snapshot from the early 1990s, direct on-camera flash, slightly faded color, film grain, ordinary suburban home, no people --ar 4:3 --v 8.2 --raw

**f15** (midjourney, the fourth)
> a narrow hallway with a wooden coat rack on the wall, exactly one coat hanging on it and one pair of shoes below it, front door closed, amateur 35mm film snapshot from the early 1990s, direct on-camera flash, slightly faded color, film grain, ordinary suburban home, no people --ar 4:3 --v 8.2 --raw

**f16, f17, f18:** the first, third and fourth office from the prompt that f10 was made from.

**k09** (edit)
> Edit this staff ID portrait photograph. The same woman, the same dark hair, the same grey turtleneck, the same framing and grey backdrop. She is scared now: very tired, with red rimmed eyes and messy hair, one hand held to her ear as if she listened for something, and she looks sideways, away from the camera. Photorealistic, the same photograph.

**k10** (edit)
> Edit this staff ID portrait photograph. The same woman, the same grey turtleneck, the same framing, light and grey backdrop. Her hair is neatly combed now and she smiles very happily into the camera, a wide, perfect, slightly too long smile showing her teeth, with wide open calm eyes. Photorealistic, the same photograph.

`k31` to `k34` (the new Gordon, 2027-01-01), one edit each of his four badge photos:
> Edit this staff ID portrait photograph. The same man, the same thin grey hair, the same clothes, the same framing, light and grey backdrop. His hair is neatly combed now, he is well rested, and he smiles very happily into the camera, a wide, perfect, slightly too long smile showing his teeth, with wide open calm eyes. Photorealistic, the same photograph.

## New

| id | day | prompt |
|---|---|---|
| p01 | 1 | **Five** adults of one family around a dinner table with a roast chicken, talking to each other, nobody looking at the camera. On the near side, closest to the camera, **one empty chair** seen from behind. Nobody wears yellow. |
| p02 | 1 | A brown dog asleep on a kitchen floor in a patch of sunlight. |
| p03 | 1 | A man in a sweater on a wooden pier, holding up a medium-sized fish, proud, overcast sky. |
| p04 | 1 | A desk at home with a beige computer, a mug, a potted plant and a **closed** drawer on the left. In front of it an empty wooden chair with a bare back, turned slightly away. Nobody in the picture. |
| p05 | 1 | A birthday cake with **five unlit** candles, clean paper plates beside it, nobody in the picture. |
| p06 | 1 | A woman with a shopping bag waiting at a bus stop in light rain, looking down the road. No bus. |
| p07 | 1 | A green parrot standing on top of a white refrigerator in a small kitchen. |
| p08 | 1 | **Six** office workers in a row for a group photo in front of a beige wall, dressed in gray and blue. The **second from the right** is a woman of about fifty with short curly graying hair and a **mustard-yellow knitted cardigan**, caught with her eyes closed. The other five smile at the camera. |
| p09 | 1 | A hallway in a house in daytime with **four** doors. Two on the left and one on the right are closed. The fourth is in the end wall, facing the camera, and is slightly open. |
| p10 | 1 | An elderly man asleep in an armchair, lit blue by a television that is on. The television is at the edge of the picture. |
| p11 | 2 | A metal mailbox on a post at the end of a driveway, its little red flag **up**. The side is blank. Script: the number **14**. |
| p12 | 2 | Two women in their sixties playing cards at a kitchen table. The one with **gray hair laughs and has clearly more cards** in front of her. The other has dark hair. |
| p13 | 2 | A gray cat sitting **in** a cardboard box that is slightly too small for it. |
| p14 | 2 | A man on a ladder clearing leaves from the gutter of a one-story house, autumn. |
| p15 | 2 | An empty classroom with rows of chairs and a **clean** blackboard. One chair is pulled out. |
| p16 | 2 | A picnic blanket on grass with a basket and **four** plates. **One sandwich has a bite out of it.** Nobody in the picture. |
| p17 | 2 | A couple in front of a small house, one of them holding up keys. **A faint figure behind the upstairs window**, easy to miss. |
| p18 | 2 | A beige telephone on a small hallway table, the receiver lying **off the hook** beside it. |
| p19 | 2 | A snowman with a red scarf and a carrot nose, **no hat**, in a front yard. Smooth fresh snow around it **without any footprints**. |
| p20 | 2 | A living room window at night, photographed from inside. Black outside. In the glass the reflection of a lamp, an **empty chair** and a **closed door**. No photographer in the reflection. |
| p25 | 3 | Two boys sitting on a wall with ice cream. The left one's has **fallen on the ground**. Seen from some distance. |
| p26 | 3 | A barber cutting a man's hair in front of a mirror, seen from behind. The mirror shows **both** faces. |
| p27 | 3 | A bride and groom outside a church. At the left edge a **third person, cut in half** by the frame. |
| p28 | 3 | A private swimming pool in autumn, covered with a blue tarpaulin, leaves on it. |
| p29 | 3 | A window in a brick wall, seen from the street, curtain open. An old woman stands behind it and waves. |
| p31 | 4 | A small kitchen with **one** chair at a table. On the table a mug, a blank yellow note and an open tin of buttons. |
| p32 | 4 | A man with a briefcase at a bus stop, gray afternoon. |
| p33 | 4 | An empty birdcage with its door open. **One green feather** on the floor. |
| p34 | 4 | An empty elevator with open doors, seen from the hallway. A piece of paper on its floor. The display above is dark. Script: the number **4**. |
| p35 | 4 | A gray knitted **left** glove stuck on a fence post, fingers up. |
| p36 | 4 | An office building at night. **Exactly five** lit windows. |
| p37 | 5 | Two swings on one frame. One hangs still, the other is **high in the air**. Nobody on it, nobody near. |
| p38 | 5 | An old radio on a bedside table at night, its dial **glowing**. See "What a photo can't show". |
| p40 | 5 | A small table with **two** chairs, **one** bowl and one spoon. |
| p41 | 5 | A pile of handwritten letters on a desk, too blurred to read, a pen across the top one. |
| p46 | 6 | A wooden staircase seen from below, **fourteen steps**. A folded note on the third. |
| p54 | 7 | A house at night, seen from the dark garden. In the one lit window **six** people around a dinner table. The people of p24 as a reference. |
| p55 | 7 | A kettle on a stove, steam coming out. **Three** mugs beside it. |
| p56 | 7 | A front door seen from inside, the **chain on**. A doormat, a coat on a hook. |
| p62 | 8 | A street with **five** small houses in the evening. **One** window is lit. |
| p64 | 8 | A front door seen from outside at night. The plate on it is blank. Script: the number **14**. |
| p66 | 8 | A bedroom door from the hallway, slightly open, light behind it. |
| p67 | 8 | Somebody at a desk with a beige computer, seen **from behind**, head and shoulders dark against the screen. No visible age, hair or gender. The desk of p04 as a reference. |

## Edits

The change on days 3 and 4 is what the machine was told on day 1, taken literally.

| id | day | edit of | prompt |
|---|---|---|---|
| p21 | 3 | p04 | Hang a mustard-yellow knitted cardigan over the back of the chair. Its middle button is blue. |
| p22 | 3 | p09 | Remove the slightly open door in the end wall. Put plain wall there, with the same paint, light and baseboard as around it. |
| p30 | 3 | p01 | Remove all people and the chicken. Five used plates on the table, and a **sixth that is clean** at the place closest to the camera. |
| p23 | 4 | p08 | Remove the woman in the mustard-yellow cardigan, second from the right. Leave her space empty and show the beige wall behind it. Do not move the other five people. |
| p24 | 4 | p01 | Seat a woman in the empty chair closest to the camera, seen from behind, with short curly graying hair and a mustard-yellow knitted cardigan. Everyone else keeps talking and does not look at her. |
| p39 | 5 | p22 | Remove the door on the right. Put plain wall there. Two doors on the left stay. |
| p42 | 5 | p29 | Remove the woman and close the curtain. |
| p43 | 5 | p18 | Put the receiver back on the telephone. |
| p44 | 5 | p32 | Remove the man. The briefcase stands on the pavement where he stood. |
| p45 | 6 | p10 | Remove the man. The armchair is empty, the television stays on. |
| p47 | 6 | p46 | Remove the note. A small radio stands on one of the steps, its dial glowing. |
| p48 | 6 | p29 | Remove the woman. The curtain is open and the room behind it is dark. |
| p49 | 6 | p19 | Melt the snow and the snowman. A puddle on grass, with the red scarf, the carrot and a few pieces of coal in it. |
| p50 | 6 | p34 | Remove the paper from the floor. Script: the number **6**. |
| p51 | 6 | p04 | Open the top drawer on the left. It is dark inside. |
| p52 | 6 | p05 | Light all five candles. |
| p53 | 7 | p11 | Turn the red flag **down**. |
| p57 | 7 | p20 | In the reflection, the door is now **open**, with light behind it. |
| p58 | 7 | p15 | Nothing for the generator but a slightly dusty blackboard. Script: **fourteen** chalk lines in groups of five. |
| p59 | 7 | p23 | Remove the second person from the right as well. **Four** people and a wide gap before the last one. |
| p60 | 7 | p04 | The screen is black, with one short green line in the corner. |
| p61 | 8 | p44 | Remove the briefcase. |
| p63 | 8 | p54 | Remove the people and the plates from the lit window. The light stays on. |
| p65 | 8 | p39 | Make it night. The hallway is dark, and there is light under one of the two doors. |

## Script

| id | day | from | what |
|---|---|---|---|
| p68 | 8 | p67 | The portal's own page, photographed from very close, with p67 in it |
| p69 | 9 | p02 | Late light: darker and warmer |
| p70 | 9 | p07 | Late light |
| p71 | 9 | p17 | Late light |
| p72 | 9 | p20 | Late light |
| p73 | 9 | p33 | Late light |
| p74 | 9 | p38 | Late light |
| p75 | 9 | p46 | Late light |
| p76 | 9 | p55 | Late light |

## What has to match

- **The cardigan.** One woman leaves the office photo (p08, p23) and turns up at the dinner (p24). Her
  cardigan hangs on the chair in p21. No text in the game ever mentions it. It has to be the same yellow
  in all of them, and nobody else wears yellow.
- **Chains.** An edit of an edit loses quality. p09, p22, p39, p65 is the longest: four pictures. Make each edit
  from the largest version of the one before, never from the small dithered one.
- **One place, several states:** the desk (p04, p21, p51, p60, p67), the window in the brick wall (p29, p42, p48), the
  bus stop (p32, p44, p61), the dinner (p01, p24, p30, p54, p63), the stairs (p46, p47).

## What a photo can't show

These work as drawings and need another line or another idea as photos:

- **p38, the radio.** The drawing shows music notes in the air. "A radio, playing" and "A radio, switched off" are
  both offered, so the glowing dial has to say it alone. Probably enough.
- **p46 and p47, fourteen steps.** One answer says fifteen. A generator won't get fourteen right, and nobody
  should have to count a blurred photo. Easiest: take the photo as it comes, count, and change the number in the texts.
- **p17, the figure in the window.** "Three people and a house" is a wrong answer that is true. The figure must be
  visible once one looks for it, or the joke is lost.
- **p35, the left glove.** Generators don't know left from right. Mirror the photo if needed.
- **p36 and p62, counted windows.** If the count is wrong, the script can paint windows dark.

## The test, before anything else

Eight pictures that show whether photos can carry this game: **p01 and p24** (somebody added),
**p08 and p23** (somebody removed), **p09 and p22** (a door gone), **p04 and p21** (the cardigan). If the faces in
p01 or p08 change when one person is added or removed, the trick doesn't work with that tool, and we find
out for the price of eight pictures instead of 67.

## The trains (day 6 of the second version)

Drawn in code for now (`client/src/Rails.tsx`). As photos it would be one empty scene and edits of it. Not needed:
Alex likes the drawn style and wants it for all of them (2026-12-28). Kept in case that changes. Style line as above, with "night, lit only by the locomotive's headlights" in place of the flash.

| id | prompt |
|---|---|
| t0 | Night, seen from a low railway signal box. An old red diesel locomotive comes straight towards the camera, three headlights on. In front of it the track **splits into two**, one branch to the lower left, one to the lower right. **Both branches are empty.** A signal lamp on a post beside each. |
| t1 | Edit of t0: a black and white cow stands across the **right** track, looking at the train. |
| t2 | Edit of t0: on the left track **one** railway worker with a shovel and headphones, on the right track **four** with shovels. All stand. |
| t3 | Edit of t0: an upright piano on each track. At the right one somebody sits and plays, seen from behind. |
| t4 | Edit of t0: on **each** track one adult in office clothes lies across the rails, tied with rope, awake and unhurt, looking up. The train is still far away. |

The people in t4 have to be six different ones, in pairs. That is the expensive part: one edit per person and track, put together by a script.

## The building, for days 4 and 7 (2026-12-30)

**f33** (`building-night-1`, midjourney, for day 7: the man in the window is only a shape, so Colm keeps his four faces)
> amateur 35mm film snapshot from the early 1990s, a plain concrete office building at night seen from the street, eight floors, every window dark except one single lit window on the top floor, the small dark silhouette of a man standing in that window, empty parking lot, one street lamp, film grain, slight blur, unsettling and quiet --ar 4:3 --v 8.2 --raw

**f19** (edit of it, day 4)
> Edit this photograph. Remove the man from the lit window on the top floor. The window stays lit in the same warm orange, and the room behind it is empty, nobody is there. Everything else stays exactly the same: the same building, the same framing, the same dark windows, parking lot, street lamp, light and film grain. Photorealistic, the same photograph.

**f34** (`building-dark`, edit of it, for day 7, after the light is off)
> Edit this photograph. Switch off the light in the one lit window on the top floor: that window is now as dark as all the others, and nobody can be seen in it. Everything else stays exactly the same: the same building, the same framing, the same dark windows, parking lot, street lamp, light and film grain. Photorealistic, the same photograph.

**f35** (`coats-gone`, edit of f15, for day 7, after somebody else has switched off the light)
> Edit this photograph. The coat is gone: the wooden coat rack on the wall is completely empty, only bare hooks. Exactly one pair of shoes still stands on the floor below it, in the same place. Keep the same hallway, the same framing, the same closed front door, light, colors and film grain. Nobody is in the picture. Photorealistic, the same photograph.

## Days 4 to 6 (2026-12-30)

**f20** (p35, midjourney, `glove-0`)
> amateur 35mm film snapshot from the early 1990s, slightly faded color, film grain, a single grey knitted glove stuck upright on top of a wooden fence post, fingers up as if waving, wet winter morning, empty suburban garden behind it, overcast light, nobody there --ar 4:3 --v 8.2 --raw

**f21** (p33, midjourney, `birdcage-3`)
> amateur 35mm film snapshot from the early 1990s, slightly faded color, film grain, an empty birdcage on a stand in an ordinary living room, its little door hanging open, one bright green feather on the brown carpet below it, direct flash, no bird, nobody there --ar 4:3 --v 8.2 --raw

**f22** (p34, midjourney, `elevator-2`)
> amateur 35mm film snapshot from the early 1990s, slightly faded color, film grain, an empty elevator with its doors open, seen straight from a dim office hallway, bare steel walls inside, fluorescent light, one crumpled piece of paper on the elevator floor, nobody there, no text, no numbers --ar 4:3 --v 8.2 --raw

**f23** (p32, midjourney, `busstop-2`)
> amateur 35mm film snapshot from the early 1990s, slightly faded color, film grain, a man in a grey raincoat and hat with a briefcase stands alone at a suburban bus stop on a grey afternoon, seen from across the empty road, his face too far away to make out, plain bus stop sign without text --ar 4:3 --v 8.2 --raw

**f24** (p31, midjourney, `onechair-0`)
> amateur 35mm film snapshot from the early 1990s, slightly faded color, film grain, a small old kitchen, a table with exactly one wooden chair, on the table a mug, a blank yellow sticky note and an open biscuit tin full of buttons, a kettle on the stove, evening, lamp light, nobody there --ar 4:3 --v 8.2 --raw

**f25** (p44, edit, `busstop-gone`)
> Edit this photograph. Remove the man completely. Only his brown briefcase is left, standing upright on the pavement exactly where he stood. Nobody is in the picture. Everything else stays exactly the same: the same framing, light, colors and film grain. Photorealistic, the same photograph.

**f26** (p50, edit, `elevator-clean`)
> Edit this photograph. Remove the crumpled piece of paper from the elevator floor. The floor is clean and empty. Everything else stays exactly the same: the same framing, light, colors and film grain. Photorealistic, the same photograph.

**f27** (n07, two edits of `onechair-0`, `kitchen-soup` and `kitchen-soup2`)
> Edit this photograph. The mug, the yellow note and the tin with the buttons are gone from the table. In their place there is a bowl of soup with a spoon in it. On the wall next to the window there is an old beige wall telephone, and its receiver hangs down on the cord. Nobody is in the picture. Everything else stays exactly the same: the same kitchen, the one chair, the same framing, light, colors and film grain. Photorealistic, the same photograph.

> Edit this photograph. The wall telephone has two receivers by mistake. Remove the receiver that sits on the telephone, so that its cradle is empty and only the keypad and the empty hook are left on the wall. The other receiver still hangs down on its curly cord. Everything else stays exactly the same: the same kitchen, chair, table, bowl of soup, lamp, framing, light, colors and film grain. Photorealistic, the same photograph.

**f28** (p38, midjourney `radio-1`, then an edit with `dinner6-seated` as the second image, so that it is Ruta's radio from day 6)
> amateur 35mm film snapshot from the early 1990s, slightly faded color, film grain, a small old portable radio with a round tuning dial stands on a bedside table next to an unmade bed at night, its dial glows softly orange, dark flat, nobody there --ar 4:3 --v 8.2 --raw

> Edit the first photograph. Replace the radio on the bedside table with the small silver portable radio with a handle and a thin antenna that stands on the chair in the second photograph. Its small dial glows warm orange, it is switched on. No people. Everything else in the first photograph stays exactly the same: the bed, the sheets, the wall, the framing, dim light, colors and film grain. Photorealistic, the same photograph.

**f29** (p08, midjourney `group2-0`)
> amateur 35mm film snapshot from the early 1990s, slightly faded color, film grain, six office workers in grey and blue clothes stand in a row for a staff group photo in front of a plain beige wall, direct flash, stiff smiles at the camera, full row visible from the knees up --ar 4:3 --v 8.2 --raw

**f29**, then this edit with `bett-badge` as the second image (`group-six`)
> Edit this photograph of an office staff group, using the second image for one face. The first image shows seven people. Remove the tall young man in black in the back row, so that exactly six people are left: from left to right the curly-haired woman in grey, the man with glasses behind her, the man in the checked jacket, the man in the dark vest, then the woman from the second image, then the young man with round glasses in the grey sweater. The woman from the second image takes the place of the man in the blue shirt: the same face and hair as in the second image, a mustard-yellow knitted cardigan, and her eyes are closed because she blinked at the flash. The other five look at the camera with stiff smiles. Exactly six people, the same beige wall, framing, flash light, colors and film grain. Photorealistic, the same photograph.

**f30** (p23, edit of f29, `group-five`)
> Edit this photograph. Remove the woman in the yellow cardigan completely. Where she stood there is only the beige wall, a gap in the row between the man in the dark vest and the young man in the grey sweater, whose whole left side is now visible. Exactly five people are left: the woman in grey, the man with glasses behind her, the man in the checked jacket, the man in the dark vest, the young man with round glasses. They stand exactly where they stood. The same wall, framing, flash light, clothes, colors and film grain. Photorealistic, the same photograph.

**f31** (p18, midjourney `telephone2-0`)
> amateur 35mm film snapshot from the early 1990s, slightly faded color, film grain, a beige push button telephone on a small wooden hallway table, the receiver lies off the hook beside it on the table, curly cord, patterned wallpaper, dim evening light, nobody there --ar 4:3 --v 8.2 --raw

**f31**, then this edit (`telephone-off`)
> Edit this photograph. The telephone has two receivers by mistake. Remove the receiver that sits on top of the telephone and its cord, so that the cradle is empty and only the two hooks are left. The other receiver still lies off the hook beside the telephone on its curly cord. Everything else stays exactly the same: the same telephone, table, wallpaper, framing, light, colors and film grain. Photorealistic, the same photograph.

**f32** (p43, edit of f31, `telephone-on`)
> Edit this photograph. The receiver no longer lies on the table. It is back on the telephone, resting in the cradle, connected by its one curly cord. There is exactly one receiver, and nothing else lies on the table. Everything else stays exactly the same: the same telephone, table, wallpaper, framing, light, colors and film grain. Photorealistic, the same photograph.

`staff-2` and `staff-gone` (the company's page, 2027-01-02, not in the game yet). Midjourney, the third of four:

> amateur 35mm film group photo from the early 1990s, the staff of a small office, nine adults of different ages in two rows in front of a plain beige wall, cardigans, shirts and ties, polite stiff smiles, direct camera flash, slightly faded color, film grain, everybody looks into the camera, a little too much space between them --ar 4:3 --v 8.2 --raw

It has eight people. The edit of it has seven:

> Edit this photograph. Remove the young man in the white shirt and dark tie who stands at the far right. Where he stood there is only the plain beige wall, with an empty space the width of one person. The other seven people stay exactly as they are and don't move closer together: exactly seven people, the same faces, the same clothes, the same framing, light and wall. Photorealistic, the same photograph
