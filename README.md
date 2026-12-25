# Reelwright

Turns one script file into a finished 1080x1920 reel, with a Hinglish voice and a cover image. Pick from five looks. It uses only free tools, runs on your own computer and needs no account or API key.

Version 0.4. Made for macOS on Apple Silicon and tested on Linux so far. Windows is not supported yet.

## Set up, once

On a Mac with [Homebrew](https://brew.sh):

    brew install node ffmpeg python@3.13
    npm install
    npm run reel -- setup

Setup downloads the voice (about 130 MB) and a browser to draw the frames if you have none. Apart from the browser, everything stays inside this folder.

## Make a reel

    npm run reel -- render examples/stale-cache.json

The video, cover and caption appear in `out/`.

| Command | What it does |
| --- | --- |
| `npm run reel -- check <file>` | Makes the voice and looks for mistakes |
| `npm run reel -- stills <file> --at 2,9.5` | Saves test pictures at those seconds |
| `npm run reel -- preview <file>` | Opens a live preview |
| `npm run reel -- render <file>` | Makes the video |
| `npm run reel -- say "App ने retry किया।" --voice 8` | Speaks one line, to test how it sounds |

To make your own, copy the example into a folder named `reels/`, change the text and render it. Git ignores `reels/`, so your scripts stay private. You can also open this folder in Claude Code and describe the reel you want. `CLAUDE.md` explains the format.

## Styles

| Name | Look |
| --- | --- |
| `chalk` | Hand-drawn chalkboard with faces. The default |
| `code` | Dark code editor, with review comments and a debugger |
| `big` | Poster type that fills the screen, on bright colours |
| `cartoon` | Drawn people and places. They talk, react and send each other money and letters |
| `notebook` | Exercise book page. The headline stays on top, a diagram fills in step by step, and two people talk below with captions |

Put `"style": "code"` at the top of a reel, or inside one scene to mix looks. The same script works in every style, so you can compare them:

    npm run reel -- render examples/stale-cache.json --style big

The cartoon style also has a `skit` scene, a short acted story, set at a stall or in a plane. Try it:

    npm run reel -- render examples/lost-phone.json

The notebook style also has a `compare` scene, for two things side by side:

    npm run reel -- render examples/put-or-patch.json

Any scene can play sound effects: `"sfx": [{"at": "v1", "sound": "ding"}]`.

## Voices

There are ten voices, numbered 1 to 10. The defaults are 8 for the senior, 5 for the junior and 2 for the interviewer. Change them in a reel like this:

    "voices": {"senior": {"voice": 8, "speed": 1.12}}

- **A word sounds wrong:** add it to `src/lexicon.json` with a spelling the voice reads correctly, or put `"sayAs": {"cache": "कैश"}` in the reel.
- **Your own voice:** record a line and use `"audio": "my-line.wav"` in place of `"say"`. The path starts from the reel's folder.

## Before you post

- Turn on Instagram's AI label if you use the synthetic voice.
- Add music inside Instagram, low enough to keep the voice clear.

## Licence

The code is MIT. The voice and other tools have their own licences: see [THIRD_PARTY.md](THIRD_PARTY.md).
