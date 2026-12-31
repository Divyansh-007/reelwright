<div align="center">

<img src="docs/banner.png" width="860" alt="Reelwright. Five cartoon characters, each in front of one of the five styles: chalk, code, big, cartoon and notebook.">

<h3>Write a short script. Get a finished Instagram Reel.</h3>

Animation, a Hinglish voice, captions and a cover.<br>
Free, open source, and it runs on your own computer.

<a href="LICENSE"><img src="docs/badges/license.svg" alt="License: MIT"></a>
<img src="docs/badges/price.svg" alt="Price: free">
<img src="docs/badges/api-key.svg" alt="API key: not needed">
<a href="#voices"><img src="docs/badges/voice.svg" alt="Voice: Hinglish"></a>
<a href="#use-it-with-claude-code"><img src="docs/badges/claude-code.svg" alt="Works with Claude Code"></a>

<b><a href="#quick-start">Quick start</a> · <a href="#styles">Styles</a> · <a href="#your-first-reel">Your first reel</a> · <a href="#contributing">Contributing</a></b>

</div>

Reelwright is for people who explain things: developers, teachers and anyone who makes short videos in Hinglish. You write what the characters say and what appears on screen in one text file. Reelwright speaks the lines, times the animation to the voice and makes a 1080x1920 video that is ready to post.

- **Free.** Every tool it uses is free. There is no account, API key, watermark or usage limit.
- **On your own computer.** After a one-time setup, your scripts and voice recordings stay on your machine.
- **No editing.** The voice decides the timing. Change a line, render again, and the animation moves with it.
- **Five looks.** Use one for the whole reel, or mix them scene by scene.
- **Open source.** The code is MIT, so you can change it and use it for paid work. The voice has [its own terms](#licence).

Version 0.10. Tested on Linux. It is made for macOS on Apple Silicon too, but nobody has confirmed it there yet, so [tell us](https://github.com/Divyansh-007/reelwright/issues) how it goes. Windows is not supported.

**On this page:** [Quick start](#quick-start) · [Your first reel](#your-first-reel) · [Styles](#styles) · [Scenes](#scenes) · [Timing](#timing) · [Voices](#voices) · [Sound effects](#sound-effects) · [Commands](#commands) · [Use it with Claude Code](#use-it-with-claude-code) · [Problems](#problems) · [How it works](#how-it-works) · [Contributing](#contributing) · [Licence](#licence)

## Quick start

You need Node.js 22.19 or newer, Python 3.10 to 3.14, FFmpeg, and about 1 GB of free disk space.

On a Mac with [Homebrew](https://brew.sh):

    brew install node ffmpeg python@3.13

On Linux, install the same three with your package manager. On Debian and Ubuntu, Python also needs the `python3-venv` package.

Then, on either:

    git clone https://github.com/Divyansh-007/reelwright.git
    cd reelwright
    npm install
    npm run reel -- setup
    npm run reel -- render examples/lost-phone.json

Setup runs once. It downloads the voice (about 130 MB) and, if you have none, a browser to draw the frames.

The finished video and its cover appear in `out/`. If the reel has a caption, that is saved there too.

### Examples to try

| File | Shows |
| --- | --- |
| `examples/stale-cache.json` | A full explainer: why an app shows an old price. Works in every style |
| `examples/lost-phone.json` | An acted story: a customer pays a shopkeeper whose phone is off |
| `examples/skits.json` | The three other acted stories: a plane, a phone call and a cricket match |
| `examples/incognito.json` | The host, all three screens, word-by-word captions and step tags, in a mix of three styles |
| `examples/put-or-patch.json` | A side-by-side comparison in the notebook style |

## Your first reel

Make a folder named `reels/` and save this in it as `my-reel.json`. Git ignores that folder, so your scripts stay private.

```json
{
  "handle": "@yourpage",
  "style": "big",
  "caption": "Password bhool gaye? Koi baat nahi.",
  "scenes": [
    {
      "type": "hook",
      "line1": "Password bhool gaye?",
      "line2": "Site ko nahi pata!",
      "alerts": [{"at": -20, "from": "Login page", "big": "Reset karo", "small": "purana nahi dikhega"}],
      "voice": [
        {"who": "senior", "say": "Password भूल गए?"},
        {"who": "senior", "say": "Site को भी नहीं पता!"}
      ]
    },
    {
      "type": "punch",
      "lead": "Isko kehte hain",
      "term": "Hashing",
      "lines": ["Asli password", "save hi nahi hota"],
      "linesAt": "v1",
      "cta": "Follow karo",
      "ctaAt": "v2",
      "voice": [
        {"who": "senior", "say": "इसको कहते हैं, hashing।"},
        {"who": "senior", "say": "असली password save ही नहीं होता।"},
        {"who": "senior", "say": "Follow करो।"}
      ]
    }
  ]
}
```

Then check it, look at a few frames, and make the video:

    npm run reel -- check reels/my-reel.json
    npm run reel -- stills reels/my-reel.json --at 1,4
    npm run reel -- render reels/my-reel.json

These settings go at the top of the file, beside `scenes`:

| Setting | What it does |
| --- | --- |
| `style` | The look of the whole reel. `chalk` if you leave it out |
| `handle` | Your page name, shown in every scene |
| `headline` | The line that stays on top in the notebook style |
| `caption` | Saved as a text file, ready to paste into Instagram |
| `hostLook` | Who the [host](#the-host) is: `senior`, or `young` in a yellow hoodie |
| `cover` | Which frame becomes the cover. There are 30 frames in a second, so 60 is two seconds in |
| `voices` | Changes who sounds like what. See [Voices](#voices) |
| `sayAs` | Fixes how a word is spoken, in this reel only |

A shape that works is hook, question, what goes wrong, how it is fixed, then the name of the idea and one ask. Aim for 20 to 35 seconds. The limit is 45.

## Styles

![The same opening scene in five styles: chalk, code, big, cartoon and notebook](docs/styles.jpg)

From left to right:

| Name | Look | Good for |
| --- | --- | --- |
| `chalk` | Hand-drawn chalkboard with simple faces | A classroom feel |
| `code` | Dark code editor, with review comments and a debugger | Developer topics |
| `big` | Poster type on light rays and comic dots. The colour bursts to red when something breaks and to green when it is fixed | Short, punchy points |
| `cartoon` | People and places with light and shadow. They talk, react and send each other money and letters | Everyday stories |
| `notebook` | A real-looking spiral notebook. The headline stays on top, a diagram fills in step by step, and people talk below with captions | Explaining step by step |

In the last three, everyone's lips follow the sound of their recorded voice, with nothing to set up.

The same script works in all five, so you can compare them without changing the file:

    npm run reel -- render examples/stale-cache.json --style big

To mix looks, put `"style"` inside a scene. For example, open with a cartoon and explain in the notebook. Scenes marked with one style below work only in that style.

## Scenes

![Five notebook scenes: hook, talk, flow, punch and compare](docs/scenes.jpg)

| Type | What happens | Main fields |
| --- | --- | --- |
| `hook` | Two lines and up to two alerts that stop the scroll | `line1`, `line2`, `alerts` |
| `talk` | A question, a wrong answer and a stamp on it | `question`, `answer`, `answerAt`, `stamp` |
| `flow` | Messages travel between two or three things, such as an app and a server | `nodes`, `messages`, `notes`, `counter` |
| `punch` | The name of the idea, the lesson and one ask | `lead`, `term`, `lines`, `linesAt`, `cta`, `ctaAt` |
| `compare` | Two things side by side, one row at a time. Notebook only | `left`, `right`, `rows` |
| `screen` | Things happen on a phone, a laptop or an app window, while the host explains. Notebook, big and cartoon | `device`, `title`, `items`, `host` |
| `skit` | A short acted story. Cartoon only | `set`, and the fields below |

### Screens

![A laptop on a notebook page, an app window on red and a phone in a cartoon room, each with the host](docs/screens.jpg)

Set `device` to `phone`, `laptop` or `window` (used if you leave it out), and give it a `title`. Then list what appears on it, in order:

    "items": [
      {"at": 0, "kind": "field", "text": "aapka@email.com"},
      {"at": 0, "kind": "button", "text": "Login", "tap": "v0+16"},
      {"at": "v1", "text": "Website: pehchan liya", "tone": "bad"}
    ]

| `kind` | What it draws |
| --- | --- |
| `row` | A line with a tick, a cross or a warning sign, from its `tone`: `good`, `bad` or `warn`. Used if you leave `kind` out |
| `field` | A text box that types itself |
| `button` | A button. `tap` is when the pointer presses it |
| `load` | A progress bar that fills up in `len` frames |
| `big` | One large word or number |
| `in`, `out` | Chat messages, received and sent |
| `alert` | A notification that drops in over the rest |

A phone holds up to 6 items, and the other two hold 4. Alerts don't count. In the big style the background turns red after a `bad` item and green after a `good` one.

### The host

![The two hosts, each with six moods: explain, point, shock, think, wink and no](docs/host.jpg)

The host is one large character who talks to the viewer and moves when the senior speaks. Every `screen` scene has the host. In the notebook style, any other scene can have the host too, in place of the small people. List the moods and when they start:

    "host": [{"at": 0, "mood": "point"}, {"at": "v1", "mood": "shock"}]

The moods are `explain`, `point`, `shock`, `think`, `wink` and `no`.

### Captions and step tags

- **Word-by-word captions.** In `screen` scenes, the caption grows as the words are spoken. Put stars around the key word to box it: `"show": "Sirf *aadha* sach hai."` Stars also work in notebook captions and in skits. A caption can take two lines: the phone, laptop or window stays below it, even when the camera moves in.
- **Step tag.** `"step": "2/4"` or `"step": "2/4 Laptop"` shows how far along the story is. It works in `screen` scenes and in the notebook style.

### Skits

A skit happens in one of four places:

![Four cartoon skits: a samosa stall, two people in a plane, a mother calling a phone that is switched off, and two neighbours watching the same cricket match](docs/skits.jpg)

| `set` | Story | Fields |
| --- | --- | --- |
| `stall` | A customer pays, the shopkeeper's phone is off, and the money reaches the bank. Used if you leave `set` out | `amount`, `paidAt`, `sign`, `bank`, `phoneOffAt`, `shockAt`, `bankAt` |
| `plane` | Someone logs in while their phone is in airplane mode | `code`, `codeAt`, `loginAt`, `app` |
| `call` | A mother calls a phone that is switched off, and its owner wonders how the network knew | `message`, `askAt` |
| `match` | Two neighbours watch the same cricket match. The TV's result fills the stadium in huge letters, while the phone in front is still behind | `tv` and `phone`, each a list of `at` and `show` (`run`, `six` or `out`), `netAt` for a fast network badge, and `faces`, a list of `at`, `who` and `mood` (`joy`, `confused`, `sad`, `smug` or `calm`) |

[CLAUDE.md](CLAUDE.md) lists every field, and the examples show them in use.

## Timing

You never need to count seconds. Any field named `at` or `tap`, or ending in `At`, can point to a spoken line:

- `"v0"` is when the first line of that scene starts, and `"v1"` is the second.
- `"v1+15"` is 15 frames after that, which is half a second.
- A plain number counts frames from the start of the scene.

Lines follow each other quickly, about a fifth of a second apart, because silence makes people scroll away. Add `"pause": 4` to a voice line for a small extra gap before it, for example before a new step or a joke. Add `"hold": 16` to the last scene so people can read the ask.

## Voices

Each voice line says who is speaking and what they say:

    {"who": "junior", "say": "Refund कर दो!", "show": "Refund kar do!"}

- **`who`** is `senior`, `junior`, `interviewer` or `vendor`. The `match` skit also has a `neighbour`.
- **`say`** is what you hear. Write Hindi words in Devanagari and English words in English letters, because the voice reads them better that way.
- **`show`** is the caption, in Roman letters. The notebook style, the screens and the skits use it.
- **`speed`** and **`pause`** are optional. `"speed": 0.95` suits an explanation.

There are ten voices, numbered 1 to 10. The senior and the vendor use 8, the junior 5, the interviewer 2 and the neighbour 7. To hear another one:

    npm run reel -- say "App ने retry किया।" --voice 3

That saves `out/say.wav`. To use it in a reel, add this at the top of the file:

    "voices": {"junior": {"voice": 3, "speed": 1.05}}

**If a word sounds wrong,** try other spellings with `say`. Then add the best one to `src/lexicon.json` to fix it everywhere, or put `"sayAs": {"cache": "कैश"}` in one reel.

**To use your own voice,** record a line and write `"audio": "my-line.wav"` in place of `"say"`. The path starts from the reel's folder.

## Sound effects

Any scene can play `cheer`, `coin`, `ding`, `pop`, `whoosh` or `wrong`:

    "sfx": [{"at": "v1", "sound": "ding", "volume": 0.25}]

`volume` is optional.

## Commands

| Command | What it does |
| --- | --- |
| `npm run reel -- setup` | Installs the voice and the browser, once |
| `npm run reel -- check <file>` | Makes the voice and looks for mistakes, such as text that is too long |
| `npm run reel -- stills <file> --at 2,9.5` | Saves test pictures at those seconds |
| `npm run reel -- preview <file>` | Opens a live preview. It keeps running, and prints how to stop it |
| `npm run reel -- render <file>` | Makes the video, cover and caption |
| `npm run reel -- say "..." --voice 8` | Speaks one line, to test how it sounds |

Add `--style <name>` to `check`, `stills`, `preview` or `render` to try another look.

## Use it with Claude Code

You don't have to write the file by hand. Open this folder in [Claude Code](https://claude.com/claude-code) and describe the reel, for example: "Make a 30 second reel on why OTPs expire. Open with a cartoon, then use the notebook style." [CLAUDE.md](CLAUDE.md) teaches it the format and the rules. Claude Code is a separate product with its own pricing, and Reelwright works fully without it.

Check the facts in any script before you post it, whoever wrote it.

## Before you post

- Turn on Instagram's AI label if you use the synthetic voice.
- Add music inside Instagram, low enough to keep the voice clear.
- Watch it once on a phone. Text is kept away from Instagram's own buttons, but it is worth a look.

## Problems

| You see | Do this |
| --- | --- |
| "The voice is not installed yet" | Run `npm run reel -- setup` |
| "FFmpeg is missing" or "Python 3.10 or newer is missing" | Install it as in [Quick start](#quick-start), then run setup again |
| "Fix these first" | The lines below it name the scene and what is wrong |
| A word is unclear | Lower `speed` on that line, or respell the word. See [Voices](#voices) |

For anything else, [open an issue](https://github.com/Divyansh-007/reelwright/issues) with the full message and your reel file.

## How it works

1. **Check.** The script is checked for missing fields, long text and unknown names.
2. **Speak.** [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) speaks each line on your computer. Long pauses inside a line are shortened. Lines you haven't changed are reused, so a take you like stays the same until you delete `.reel/voice/`. Another computer will record a slightly different take.
3. **Time.** The length of each spoken line sets when everything moves.
4. **Draw.** Each frame is drawn with code from its frame number, so the same script gives the same pictures.
5. **Render.** [HyperFrames](https://github.com/heygen-com/hyperframes) and FFmpeg turn the frames and sound into a video.

| Path | What is there |
| --- | --- |
| `examples/` | Reels to learn from and copy |
| `reels/` | Your own reels. Ignored by Git |
| `out/` | Finished videos, covers, captions and test pictures. Ignored by Git |
| `src/styles/` | One file for each look, plus the host, the screens, the lighting and the cartoon people, places and props |
| `src/lexicon.json` | How to say words the voice gets wrong |
| `src/check.mjs` | The rules a script must pass |
| `test/` | Tests. Run them with `npm test` |

## Contributing

Ideas, bug reports and pull requests are welcome. Good places to start:

- a better spelling for a word the voice gets wrong, in `src/lexicon.json`
- a new person, place or prop, in `src/styles/cartoon-parts.js`
- a new mood for the host, in `src/styles/host.js`, or something new for a screen to show, in `src/styles/screen.js`
- a new style, as one file in `src/styles/`

Please run `npm test`, attach a still of anything you drew, and update this page if you changed how something works. New fonts, sounds and artwork need a licence that lets everyone reuse them.

## Licence

The code is [MIT](LICENSE). The voice and other tools have their own licences, listed in [THIRD_PARTY.md](THIRD_PARTY.md). The one to know about is the voice: it can be used commercially, but not for some things, such as impersonating someone without their consent.
