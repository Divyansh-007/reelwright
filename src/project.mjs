// Turns a reel script into a HyperFrames project folder, ready to preview or render.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {applyTiming, totalFrames, FPS} from './timing.mjs';
import {checkScript, checkTiming} from './check.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const home = path.join(root, '.reel');
export const modelDir = path.join(home, 'models', 'sherpa-onnx-supertonic-3-tts-int8-2026-05-11');
export const python = path.join(home, 'venv', 'bin', 'python');
// Chatterbox is the second, more natural voice. It is large, so it is only installed when asked for.
export const chatterbox = {model: path.join(home, 'models', 'chatterbox-multilingual'), python: path.join(home, 'chatterbox', 'bin', 'python')};
export const EMOTION = .7;

// Voice numbers 1 to 10. A reel can change them with "voices": {"senior": {"voice": 8, "speed": 1.12}}.
export const VOICES = {senior: {voice: 8, speed: 1.12}, junior: {voice: 5, speed: 1.05}, interviewer: {voice: 2, speed: 1.12}, vendor: {voice: 8, speed: 1.08}, neighbour: {voice: 7, speed: 1}, mummy: {voice: 3, speed: 1}};
export class ReelError extends Error {}

export const speak = (lines, sayAs = {}) => {
  if (!lines.length) return [];
  if (!fs.existsSync(python) || !fs.existsSync(modelDir)) throw new ReelError('The voice is not installed yet. Run "npm run reel -- setup" once.');
  const slow = lines.some((l) => l.engine === 'chatterbox');
  if (slow && !fs.existsSync(path.join(chatterbox.model, 'done'))) throw new ReelError('The Chatterbox voice is not installed yet. Run "npm run reel -- setup chatterbox" once.');
  const job = {model: modelDir, chatterbox, cache: path.join(home, 'voice'), lexicon: path.join(root, 'src', 'lexicon.json'), say_as: sayAs, lines};
  const r = spawnSync(python, [path.join(root, 'src', 'voice.py')], {input: JSON.stringify(job), encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['pipe', 'pipe', slow ? 'inherit' : 'pipe']});
  if (r.status !== 0) throw new ReelError(`The voice failed:\n${r.stderr || r.error || 'The reason is above.'}`);
  return JSON.parse(r.stdout.trim().split('\n').pop());
};

// style, if given, replaces every style named in the script.
export const load = (file, style) => {
  if (!fs.existsSync(file)) throw new ReelError(`There is no file at ${file}`);
  let source;
  try { source = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { throw new ReelError(`${file} is not valid JSON: ${e.message}`); }
  const stop = (errors) => { if (errors.length) throw new ReelError(`Fix these first:\n  ${errors.join('\n  ')}`); };
  if (style) { source.style = style; source.scenes?.forEach((s) => { delete s.style; }); }
  stop(checkScript(source));
  const lines = source.scenes.flatMap((s) => s.voice ?? []).map((l) => {
    const v = {...VOICES[l.who], ...source.voices?.[l.who]};
    if (l.audio) return {audio: path.resolve(path.dirname(file), l.audio)};
    const lang = source.lang ?? 'hi';
    // Chatterbox already talks at a natural pace, so the built-in speeds are only for Supertonic.
    if (source.engine === 'chatterbox') {
      const speed = (source.voices?.[l.who]?.speed ?? 1) * (l.speed ?? 1), sample = v.sample && path.resolve(path.dirname(file), v.sample);
      if (sample && !fs.existsSync(sample)) throw new ReelError(`There is no voice sample at ${sample}`);
      return {engine: 'chatterbox', say: l.say, voice: v.voice, sample, emotion: l.emotion ?? v.emotion ?? EMOTION, take: l.take ?? 1, speed: Math.round(speed * 1000) / 1000, lang};
    }
    return {say: l.say, voice: v.voice, speed: Math.round(v.speed * (l.speed ?? 1) * 1000) / 1000, lang};
  });
  const reel = applyTiming(source, speak(lines, source.sayAs));
  stop(checkTiming(reel));
  return reel;
};

// Font package and weight, from @fontsource.
const FONTS = [['kalam', 700], ['fira-code', 700], ['anton', 400], ['baloo-2', 700]];

// Length of each file in src/sounds, in seconds.
const SOUNDS = {cheer: 2.8, coin: 1.05, ding: 1.82, pop: .27, whoosh: .39, wrong: .37};

const page = (reel, sec, audio) => `<!doctype html>
<html lang="${reel.lang ?? 'hi'}" data-resolution="portrait"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920"><title>Reel</title>
${FONTS.map(([name, weight]) => `<link rel="stylesheet" href="${name}/${weight}.css">`).join('\n')}
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
#root{position:relative;width:1080px;height:1920px;overflow:hidden}#stage{position:absolute;inset:0}</style>
<script type="importmap">{"imports":{"roughjs":"./rough.esm.js"}}</script></head>
<body><div id="root" data-composition-id="main" data-no-timeline data-start="0" data-duration="${sec}" data-width="1080" data-height="1920">
<div id="stage"></div>
${audio.join('\n')}
</div>
<script type="application/json" id="reel">${JSON.stringify(reel).replace(/</g, '\\u003c')}</script>
<script type="module" src="stage.js"></script>
</body></html>
`;

export const buildProject = (reel, name) => {
  const dir = path.join(home, 'work', name);
  fs.mkdirSync(path.join(dir, 'audio'), {recursive: true});
  for (const f of ['stage.js', 'draw.js', 'styles']) fs.cpSync(path.join(root, 'src', f), path.join(dir, f), {recursive: true});
  const mods = path.join(root, 'node_modules');
  fs.copyFileSync(path.join(mods, 'roughjs', 'bundled', 'rough.esm.js'), path.join(dir, 'rough.esm.js'));
  for (const [name, weight] of FONTS) {
    const from = path.join(mods, '@fontsource', name), to = path.join(dir, name);
    fs.mkdirSync(path.join(to, 'files'), {recursive: true});
    fs.copyFileSync(path.join(from, `${weight}.css`), path.join(to, `${weight}.css`));
    for (const f of fs.readdirSync(path.join(from, 'files')).filter((f) => f.endsWith(`-${weight}-normal.woff2`) || f.endsWith(`-${weight}-normal.woff`))) fs.copyFileSync(path.join(from, 'files', f), path.join(to, 'files', f));
  }
  let from = 0, n = 0;
  const audio = [];
  for (const s of reel.scenes) {
    // Every effect gets its own track, because two clips on one track may not overlap.
    for (const x of s.sfx ?? []) {
      const id = n++, start = (from + x.at) / FPS;
      fs.copyFileSync(path.join(root, 'src', 'sounds', `${x.sound}.mp3`), path.join(dir, 'audio', `${x.sound}.mp3`));
      audio.push(`<audio id="sound-${id}" src="audio/${x.sound}.mp3" data-start="${start.toFixed(3)}" data-duration="${Math.min(SOUNDS[x.sound], totalFrames(reel) / FPS - start).toFixed(3)}" data-volume="${x.volume ?? .35}" data-track-index="${id + 2}"></audio>`);
    }
    for (const v of s.voice) {
      const file = `audio/${path.basename(v.file)}`;
      fs.copyFileSync(v.file, path.join(dir, file));
      audio.push(`<audio id="voice-${n++}" src="${file}" data-start="${((from + v.at) / FPS).toFixed(3)}" data-duration="${v.sec.toFixed(3)}" data-track-index="1"></audio>`);
    }
    from += s.frames;
  }
  const clean = structuredClone(reel);
  clean.scenes.forEach((s) => s.voice.forEach((v) => { delete v.file; }));
  fs.writeFileSync(path.join(dir, 'index.html'), page(clean, totalFrames(reel) / FPS, audio));
  return dir;
};
