# Notes for Claude

One reel is one JSON file. Write JSON first. Change `src/` only when a reel needs a new kind of scene.

## Scenes (30 frames = 1 second)
- `hook`: line1, line2, up to 2 alerts {at, from, big, small, tone?}. The second alert is bad news unless it has `tone: "good"`. It must be readable on frame 0, so give the first alert `at: -20`.
- `talk`: question, answer, answerAt, stamp {at, big, small}.
- `flow`: 2 or 3 nodes, up to 7 messages {at, from, to, text, tone, lost}, notes {at, text, tone}, counter {at, text, tone}. The same `from` and `to` draws a box on that node. `lost: true` draws a broken arrow.
- `punch`: lead, term, lines, linesAt, cta, ctaAt. In the notebook style the last line is red; `linesTone` changes that.
- `skit`, cartoon only: a customer pays at a stall, the shopkeeper's phone is off and the money lands in a bank. sign, bank, amount, paidAt, phoneOffAt, shockAt, bankAt. Each voice line can have `show`, its caption, and `tone`. Leave out phoneOffAt, shockAt or bankAt to skip that part.
- `skit` with `"set": "plane"`: someone logs in with airplane mode on. code, codeAt, loginAt, app. The default set is `stall`.
- `skit` with `"set": "match"`: two neighbours watch the same cricket match, one on TV and one on a phone that runs behind. tv and phone are lists of {at, show}, and show is run, six or out. netAt drops a fast network badge on the phone. faces is a list of {at, who, mood} for how neighbour and junior act: joy, confused, sad, smug or calm. Without it they follow their own screen. `neighbour` can speak only here and in `vanish`.
- `skit` with `"set": "call"`: Mummy calls a phone that is switched off. message, which she hears, and askAt, when its owner looks up puzzled.
- `skit` with `"set": "vanish"`: the neighbour thinks he is invisible, so only a hat, dark glasses and a phone are left. seen is a list of {at, part}: legs, body or head comes back then. Use a negative `at` for parts that are already back, and leave out a part that stays hidden. vanishAt is the smoke, seniorAt the friend at the window, relaxAt when he puts the phone on the chest of drawers, mummyAt when Mummy opens the door and picks it up (relaxAt must come first). Also clock, badge (a name tag, shown with the head) and sticker {at, text}. The only skit where `mummy` can speak. person is who it is: neighbour (default, in pyjamas) or junior (drawn at college age, with light stubble); give that person the lines. The phone is always seen from behind.
- `compare`, notebook only: left, right, up to 4 rows {at, label, left, right, leftTone, rightTone}.
- `screen`, in notebook, big and cartoon: device (phone, laptop, window), title, items {at, text, kind, tone}, up to 6 on a phone and 4 on the others. Kinds: row (default), field (types itself), button (`tap` is when it is pressed), load (`len` frames to fill), big, in and out (chat), alert (drops in over the rest, not counted). The host is always there.
- `host`: a list of {at, mood} for the large host. Moods: explain, point, shock, think, wink, no. Works in `screen` and in every notebook scene, where it replaces the small people. The host moves only when `senior` speaks, so keep the small people for conversations. `hostLook` on the reel picks senior (default) or young.
- `step`: "2/4" or "2/4 Laptop", for `screen` and notebook scenes. Use the same total in every scene that has one.
- tone: plain, warn, bad, good.
- Any scene can have `sfx`: a list of {at, sound, volume?}. Sounds: cheer (a crowd), coin, ding, pop, whoosh, wrong.

A shape that works: hook > talk > flow showing the failure > flow showing the fix > punch. Keep it 20 to 35 seconds, with one idea and one ask.

## Styles
- `"style"`: chalk (default), code, big, cartoon or notebook. Set it on the reel, or on a scene to mix. `--style` tries a whole reel in one look.
- Each style is one file in `src/styles/` that draws all four scene types, and is listed in `src/draw.js` and `src/check.mjs`. Text sizes come from `fit`, so check long text with `stills`.
- In the cartoon style, a flow draws each node as a prop, guessed from its name. Override with `icons`: bank, phone, qr, office, server, database, box, shop, tower. A message with `coin: true` sends money instead of a letter, so use it only where money really moves.
- The notebook style shows the reel's `headline` on every talk, flow and compare scene, unless the scene has its own. Give each voice line a `show`: it becomes the captions. Put *stars* around one key word in a line to box it, also in `screen` scenes and skits. In its flows, a box on a node adds a row to that card, and `row` (from 0) replaces a row instead. It takes up to 12 messages.
- People, places and props for cartoons are in `src/styles/cartoon-parts.js`, the host is in `host.js`, the screens are in `screen.js` and the lit backgrounds are in `light.js`. Wrap a new prop or person in `lit` from `kit.js`, so it gets the same light and shadow. Lips come from the voice recording through `mouthOf`. Add new ones there so every reel can use them.
- A new font also goes in `FONTS` in `src/project.mjs` and in `src/stage.js`. It must have the ₹ sign and an open licence.

## Voice
- Each scene has `voice`: a list of {who, say, pause?, speed?}. who: senior (also narrator), junior, interviewer, vendor, neighbour (match and vanish skits) or mummy (vanish skit).
- Write Hindi words in Devanagari and English words in English letters: "Payment एक बार किया।"
- The voice sets the scene length. Time things with "v0" or "v1+12": when voice line 0 or 1 starts, plus frames. `hold` adds frames at the end.
- Keep it moving: viewers complained about silence between lines. Lines are already about 0.2 s apart, so leave `pause` out of conversation. Before a new step, a reveal or a joke use 2 to 5. Give the last scene `hold: 16`.
- Give explanations room with `speed: 0.95`, not with silence.
- The voice records a slightly different take on every machine. Before re-rendering an approved reel elsewhere, copy its `.reel/voice/` files too.
- Short lines blur first when sped up. Keep them at `speed: 1` or lower, and listen to them.
- `"engine": "chatterbox"` at the top of the reel uses the more natural voice, if `setup chatterbox` was run. Write English words in Devanagari for it. Each line can have `emotion` (0.25 to 2, usually .7) and `take` (another number gives another reading), and a person in `voices` can have a `sample` to copy. Only use a sample with its owner's permission. Listen to every line, or check it with speech-to-text: it can add sounds after a line.
- A word sounds wrong: test spellings with `say`, then add the best one to `src/lexicon.json`.

## Rules
- Update `README.md` in the same commit as any change a user would notice: a style, scene, field, sound, command, example or requirement. Replace the pictures in `docs/` if the look changed.
- On-screen text is Hinglish in Roman script, short and spoken.
- The technical content must be correct. Never invent numbers or claims about the creator's own work.
- Keep text between y 230 and 1440. Below y 900 keep the right 230 px clear, because Instagram's buttons sit there.
- Run `check`, then look at `stills` of the busiest moments, before `render`.
- `src/draw.js` and `src/styles/` run in the browser and must draw any frame from its number alone: no clocks, no Math.random().
- Do not add GSAP. Its licence is not open source.
- `.reel/` and `out/` are generated. Never edit them.
