#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {buildProject, load, root, speak, EMOTION, ReelError} from './project.mjs';
import {engineNames, styleNames} from './check.mjs';
import {hyperframes} from './hyperframes.mjs';
import {FPS, totalFrames} from './timing.mjs';

const HELP = `Usage: npm run reel -- <command>

  setup                      install the voice and browser, once
  setup chatterbox           also install the larger, more natural voice
  check <reel.json>          make the voice and look for mistakes
  stills <reel.json> --at 2,9.5   save test pictures at these seconds
  preview <reel.json>        open a live preview
  render <reel.json>         make the video, cover and caption in out/
  say "text" [--voice 8]     hear one line, to test how a word sounds
      --engine chatterbox    say it with the more natural voice

Add --style with ${styleNames.join(', ')} to try a reel in another look.
`;
const {values, positionals: [command, target]} = parseArgs({allowPositionals: true, options: {at: {type: 'string', default: '1'}, voice: {type: 'string', default: '8'}, engine: {type: 'string', default: 'supertonic'}, style: {type: 'string'}, help: {type: 'boolean'}}});
const out = path.join(root, 'out');
const open = () => {
  if (!target) throw new ReelError(HELP);
  const reel = load(path.resolve(target), values.style), name = path.basename(target, '.json') + (values.style ? `-${values.style}` : '');
  console.log(`${name}: ${(totalFrames(reel) / FPS).toFixed(1)}s, OK`);
  return {reel, name};
};
const ffmpeg = (args) => { const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], {encoding: 'utf8'}); if (r.status !== 0) throw new ReelError(`FFmpeg failed: ${r.stderr || r.error}`); };

const commands = {
  setup: async () => {
    const s = await import('./setup.mjs');
    if (target && target !== 'chatterbox') throw new ReelError(HELP);
    await (target ? s.setupChatterbox() : s.setup());
  },
  check: () => { open(); },
  stills: () => {
    const {reel, name} = open(), dir = path.join(out, `${name}-stills`);
    hyperframes(['snapshot', buildProject(reel, name), '--at', values.at, '--no-end', '--output', dir], {quiet: true});
    console.log(`Done: ${dir}`);
  },
  preview: () => { const {reel, name} = open(); hyperframes(['preview', buildProject(reel, name)]); },
  render: () => {
    const {reel, name} = open(), video = path.join(out, `${name}.mp4`), cover = path.join(out, `${name}-cover.jpg`);
    fs.mkdirSync(out, {recursive: true});
    hyperframes(['render', buildProject(reel, name), '--output', video, '--fps', String(FPS)], {quiet: true});
    ffmpeg(['-ss', String((reel.cover ?? 60) / FPS), '-i', video, '-frames:v', '1', '-q:v', '2', cover]);
    if (reel.caption) fs.writeFileSync(path.join(out, `${name}-caption.txt`), `${reel.caption}\n`);
    console.log(`Done: ${video}`);
  },
  say: () => {
    if (!target) throw new ReelError(HELP);
    const voice = Number(values.voice);
    if (!Number.isInteger(voice) || voice < 1 || voice > 10) throw new ReelError('--voice must be a number from 1 to 10');
    if (!engineNames.includes(values.engine)) throw new ReelError(`--engine must be ${engineNames.join(' or ')}`);
    const [{file}] = speak([{say: target, voice, lang: 'hi', ...(values.engine === 'chatterbox' ? {engine: 'chatterbox', speed: 1, emotion: EMOTION, take: 1} : {speed: 1.12})}]);
    fs.mkdirSync(out, {recursive: true});
    fs.copyFileSync(file, path.join(out, 'say.wav'));
    console.log(`Done: ${path.join(out, 'say.wav')}`);
  },
};
try {
  if (values.help || !commands[command]) { console.log(HELP); process.exitCode = command && !values.help ? 1 : 0; } else await commands[command]();
} catch (e) {
  if (!(e instanceof ReelError)) throw e;
  console.error(e.message);
  process.exitCode = 1;
}
