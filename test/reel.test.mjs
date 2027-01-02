import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';
import {applyTiming, totalFrames} from '../src/timing.mjs';
import {checkScript, checkTiming, deviceNames, kindNames, lookNames, moodNames, sceneNames, setNames, soundNames, styleNames} from '../src/check.mjs';
import {drawFrame, styles} from '../src/draw.js';
import {captionWords, spokenWords} from '../src/styles/kit.js';

const source = JSON.parse(fs.readFileSync(new URL('../examples/stale-cache.json', import.meta.url), 'utf8'));
const spoken = source.scenes.flatMap((s) => s.voice).map(() => ({file: 'x.wav', sec: 2}));

test('voice lines set the timing', () => {
  const reel = applyTiming({scenes: [{type: 'x', a: {at: 'v1+10'}, voice: [{}, {pause: 5}]}]}, [{sec: 1}, {sec: 2}]);
  const [s] = reel.scenes;
  assert.deepEqual(s.voice.map((v) => [v.at, v.len]), [[2, 30], [39, 60]]);
  assert.equal(s.a.at, 49);
  assert.equal(s.frames, 103);
});
test('a time that points at a missing voice line is refused', () => {
  assert.throws(() => applyTiming({scenes: [{at: 'v3', voice: [{}]}]}, [{sec: 1}]), /not a voice line/);
});
for (const style of styleNames) test(`the example passes and every frame draws in the ${style} style`, () => {
  assert.deepEqual(checkScript(source), []);
  const reel = applyTiming({...source, style}, spoken);
  assert.deepEqual(checkTiming(reel).filter((e) => !e.includes('45s')), []);
  for (let f = 0; f < totalFrames(reel); f++) assert.doesNotMatch(drawFrame(reel, f), /NaN|undefined|Infinity/, `frame ${f}`);
});
test('the same frame is always drawn the same', () => {
  const reel = applyTiming(source, spoken);
  const a = drawFrame(reel, 200);
  drawFrame(reel, 10);
  assert.equal(drawFrame(reel, 200), a);
});
test('script text cannot add markup', () => {
  const bad = structuredClone(source);
  bad.scenes[0].line1 = '<img src=x>';
  for (const style of styleNames) assert.doesNotMatch(drawFrame(applyTiming({...bad, style}, spoken), 5), /<img/i);
});
test('a scene can have its own style', () => {
  assert.deepEqual(Object.keys(styles), styleNames);
  const mixed = structuredClone(source);
  mixed.style = 'code';
  mixed.scenes[0].style = 'big';
  const reel = applyTiming(mixed, spoken);
  assert.match(drawFrame(reel, 0), /Anton/);
  assert.match(drawFrame(reel, reel.scenes[0].frames), /Fira Code/);
  mixed.scenes[1].style = 'neon';
  assert.match(checkScript(mixed).join(), /neon/);
});
test('the skit draws in the cartoon style and is refused elsewhere', () => {
  const skit = JSON.parse(fs.readFileSync(new URL('../examples/lost-phone.json', import.meta.url), 'utf8'));
  assert.deepEqual(checkScript(skit), []);
  const reel = applyTiming(skit, skit.scenes.flatMap((s) => s.voice).map(() => ({file: 'x.wav', sec: 1.4})));
  assert.deepEqual(checkTiming(reel), []);
  for (let f = 0; f < totalFrames(reel); f++) assert.doesNotMatch(drawFrame(reel, f), /NaN|undefined|Infinity/, `frame ${f}`);
  assert.match(checkScript({...skit, style: 'big'}).join(), /cartoon style/);
});
test('the plane skit and the comparison draw, and mistakes in them are named', () => {
  const pair = JSON.parse(fs.readFileSync(new URL('../examples/put-or-patch.json', import.meta.url), 'utf8'));
  pair.scenes.unshift({type: 'skit', set: 'plane', style: 'cartoon', code: '123 456', codeAt: 10, loginAt: 'v1', voice: [{who: 'senior', say: 'a', show: 'a'}, {who: 'junior', say: 'b', show: 'b'}]});
  assert.deepEqual(checkScript(pair), []);
  const reel = applyTiming(pair, pair.scenes.flatMap((s) => s.voice).map(() => ({file: 'x.wav', sec: 1.4})));
  assert.deepEqual(checkTiming(reel), []);
  for (let f = 0; f < totalFrames(reel); f++) assert.doesNotMatch(drawFrame(reel, f), /NaN|undefined|Infinity/, `frame ${f}`);
  delete pair.scenes[0].code;
  pair.scenes[1].style = 'big';
  assert.match(checkScript(pair).join(), /missing code.*notebook style/);
  delete pair.scenes[1].rows;
  assert.match(checkScript(pair).join(), /missing rows/);
});
test('the call skit draws, and a missing part is named', () => {
  const skit = {style: 'cartoon', scenes: [{type: 'skit', set: 'call', message: 'Switched off hai', askAt: 'v1', voice: [{who: 'senior', say: 'a', show: 'a'}, {who: 'junior', say: 'b', show: 'b'}]}]};
  assert.deepEqual(checkScript(skit), []);
  const reel = applyTiming(skit, skit.scenes[0].voice.map(() => ({file: 'x.wav', sec: 1.4})));
  assert.deepEqual(checkTiming(reel), []);
  for (let f = 0; f < totalFrames(reel); f++) assert.doesNotMatch(drawFrame(reel, f), /NaN|undefined|Infinity/, `frame ${f}`);
  delete skit.scenes[0].message;
  assert.match(checkScript(skit).join(), /missing message/);
});
test('the match skit draws, and mistakes in it are named', () => {
  const skit = {style: 'cartoon', scenes: [{type: 'skit', set: 'match', tv: [{at: 0, show: 'run'}, {at: 'v0', show: 'six'}, {at: 'v1', show: 'out'}], phone: [{at: 0, show: 'run'}, {at: 'v1', show: 'six'}], netAt: 'v1', faces: ['joy', 'confused', 'sad', 'smug', 'calm'].flatMap((mood, i) => [{at: i * 12, who: 'neighbour', mood}, {at: i * 12 + 5, who: 'junior', mood}]), voice: [{who: 'neighbour', say: 'a', show: 'a'}, {who: 'junior', say: 'b', show: 'b'}]}]};
  assert.deepEqual(checkScript(skit), []);
  const reel = applyTiming(skit, skit.scenes[0].voice.map(() => ({file: 'x.wav', sec: 1.4})));
  for (let f = 0; f < totalFrames(reel); f++) assert.doesNotMatch(drawFrame(reel, f), /NaN|undefined|Infinity/, `frame ${f}`);
  skit.scenes[0].tv[0].show = 'four';
  skit.scenes[0].faces[0].mood = 'angry';
  delete skit.scenes[0].phone;
  assert.match(checkScript(skit).join(), /missing phone.*show is run, six, out.*mood is joy/);
  assert.match(checkScript({scenes: [{type: 'skit', set: 'call', style: 'cartoon', message: 'a', askAt: 0, voice: [{who: 'neighbour', say: 'a'}]}]}).join(), /only speaks in the match and vanish/);
});
test('the vanish skit draws, and mistakes in it are named', () => {
  const skit = {style: 'cartoon', scenes: [{type: 'skit', set: 'vanish', clock: '2:00', vanishAt: 0, seniorAt: 4, seen: ['legs', 'body', 'head'].map((part, i) => ({at: 10 + i * 9, part})), badge: 'Name', relaxAt: 'v1', mummyAt: 'v2', sticker: {at: 20, text: 'Hello'}, voice: ['senior', 'neighbour', 'mummy'].map((who) => ({who, say: 'a', show: 'a'}))}]};
  const draw = (s) => { assert.deepEqual(checkScript(s), []); const reel = applyTiming(s, s.scenes[0].voice.map(() => ({file: 'x.wav', sec: 1.4}))); for (let f = 0; f < totalFrames(reel); f++) assert.doesNotMatch(drawFrame(reel, f), /NaN|undefined|Infinity/, `frame ${f}`); };
  draw(skit);
  draw({style: 'cartoon', scenes: [{type: 'skit', set: 'vanish', seen: [], voice: [{who: 'neighbour', say: 'a'}]}]});
  draw({style: 'cartoon', scenes: [{...structuredClone(skit.scenes[0]), person: 'junior', voice: ['senior', 'junior', 'mummy'].map((who) => ({who, say: 'a', show: 'a'}))}]});
  skit.scenes[0].person = 'vendor';
  assert.match(checkScript(skit).join(), /"person" is for the vanish skit/);
  skit.scenes[0].seen[0].part = 'hat';
  assert.match(checkScript(skit).join(), /part is legs, body, head/);
  assert.match(checkScript({scenes: [{type: 'skit', set: 'match', style: 'cartoon', tv: [{at: 0, show: 'run'}], phone: [{at: 0, show: 'run'}], voice: [{who: 'mummy', say: 'a'}]}]}).join(), /mummy only speaks in the vanish/);
});
test('screens, the host and step tags draw in each style that has them, and mistakes are named', () => {
  const reel = JSON.parse(fs.readFileSync(new URL('../examples/incognito.json', import.meta.url), 'utf8'));
  assert.deepEqual(checkScript(reel), []);
  const screens = reel.scenes.filter((s) => s.type === 'screen');
  for (const style of ['notebook', 'big', 'cartoon']) for (const hostLook of lookNames) {
    const items = kindNames.map((kind, i) => ({at: i, kind, text: 'Hello', tap: 20})), all = {device: 'phone', title: 'All', type: 'screen', items: items.slice(-6), host: moodNames.map((mood, i) => ({at: i * 12, mood})), voice: screens[0].voice};
    const timed = applyTiming({style, hostLook, scenes: [...screens.map((s) => ({...s, style})), all, {...all, items: items.slice(0, 4)}]}, [...screens, all, all].flatMap((s) => s.voice).map(() => ({file: 'x.wav', sec: 2})));
    assert.deepEqual(checkScript(timed), []);
    for (let f = 0; f < totalFrames(timed); f++) assert.doesNotMatch(drawFrame(timed, f), /NaN|undefined|Infinity/, `${style} frame ${f}`);
  }
  const [a, b, c] = screens;
  a.style = 'chalk'; b.device = 'watch'; b.host[0].mood = 'angry'; c.step = '5/4'; c.items[0].kind = 'video';
  assert.match(checkScript({...reel, hostLook: 'robot'}).join(), /robot.*screen only exists.*watch.*angry.*video.*like "2\/4"/);
});
test('stars mark the key words, and a caption shows the words being spoken', () => {
  assert.deepEqual(captionWords('Phone ne *khud bataya*, aur *band*!').map((w) => [w.t, w.key]), [['Phone', false], ['ne', false], ['khud', true], ['bataya,', true], ['aur', false], ['band!', true]]);
  const v = {show: 'ek do teen char paanch chhe saat aath nau das', at: 10, len: 90}, seen = new Set();
  for (let f = 0; f < 110; f++) { const {words, active} = spokenWords(v, f); assert.ok(words[active]); words.forEach((w) => seen.add(w.t)); }
  assert.equal(seen.size, 10);
});
test('the README covers every style, scene, set, sound and example, and its sample reel works', () => {
  const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8'), readme = read('../README.md');
  const examples = fs.readdirSync(new URL('../examples', import.meta.url));
  for (const name of [...styleNames, ...soundNames, ...sceneNames, ...setNames, ...deviceNames, ...kindNames, ...moodNames, ...lookNames, ...examples.map((e) => `examples/${e}`)]) assert.ok(readme.includes(`\`${name}\``), `README.md does not mention ${name}`);
  assert.ok(readme.includes(`Version ${JSON.parse(read('../package.json')).version.replace(/\.0$/, '')}.`), 'README.md has an old version');
  const samples = [...readme.matchAll(/```json\n([\s\S]*?)```/g)].map((m) => JSON.parse(m[1]));
  assert.equal(samples.length, 1);
  assert.deepEqual(checkScript(samples[0]), []);
});
test('an unknown sound is refused', () => {
  const bad = structuredClone(source);
  bad.scenes[0].sfx = [{at: 0, sound: 'boom'}];
  assert.match(checkScript(bad).join(), /boom/);
});
test('acting settings need the voice that can act', () => {
  const reel = structuredClone(source);
  Object.assign(reel.scenes[0].voice[0], {emotion: 1.2, take: 2});
  assert.match(checkScript(reel).join('\n'), /"emotion" needs.*\n.*"take" needs/);
  reel.engine = 'chatterbox';
  reel.voices = {junior: {sample: 'me.wav', emotion: .5}};
  assert.deepEqual(checkScript(reel), []);
  Object.assign(reel.scenes[0].voice[0], {emotion: 3, take: 0});
  assert.match(checkScript(reel).join('\n'), /from 0.25 to 2\n.*whole number/);
  assert.match(checkScript({...reel, engine: 'x'}).join(), /use supertonic, chatterbox/);
});
test('made-up sounds after a line are cut, and the line is kept', {skip: !fs.existsSync(new URL('../.reel/venv/bin/python', import.meta.url)) && 'run setup first'}, () => {
  const code = `import sys; sys.path.insert(0, 'src')
import numpy as np, chatterbox_voice as c
sr = 24000; tone = lambda s: .2 * np.sin(np.arange(int(s * sr)) * .1).astype('f4'); quiet = lambda s: np.zeros(int(s * sr), 'f4')
a = np.concatenate([tone(1), quiet(.3), tone(1), quiet(.3), tone(1)])
print(round(len(c.cut_tail(a, sr, 1.8 * c.FRAME)) / sr, 1), round(len(c.cut_tail(a[:int(2.3 * sr)], sr, 2.2 * c.FRAME)) / sr, 1))`;
  const r = spawnSync('.reel/venv/bin/python', ['-c', code], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
  assert.equal(r.stdout.trim(), '2.4 2.3', r.stderr);
});
test('mistakes are explained', () => {
  const bad = structuredClone(source);
  bad.scenes[0].line2 = 'x'.repeat(30);
  bad.scenes[2].messages[0].to = 9;
  const errors = checkScript(bad).join('\n');
  assert.match(errors, /limit 19/);
  assert.match(errors, /node that does not exist/);
});
test('long pauses inside a line are shortened, and speech is kept', {skip: !fs.existsSync(new URL('../.reel/venv/bin/python', import.meta.url)) && 'run setup first'}, () => {
  const code = `import sys; sys.path.insert(0, 'src')
import numpy as np, voice
sr = 24000; tone = lambda s: .2 * np.sin(np.arange(int(s * sr)) * .1).astype('f4'); quiet = lambda s: np.zeros(int(s * sr), 'f4')
a = np.concatenate([quiet(.3), tone(.5), quiet(.6), tone(.5), quiet(.1), tone(.2), quiet(.3)])
for inside in (True, False):
    b = voice.tighten(a, sr, inside); print(round(len(b) / sr, 1), round(float((np.abs(b) > 0).sum()) / sr, 1))`;
  const r = spawnSync('.reel/venv/bin/python', ['-c', code], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
  assert.equal(r.stdout.trim(), '1.6 1.2\n2.0 1.2', r.stderr);
});
test('the word list respells whole words only, per voice', {skip: !fs.existsSync(new URL('../.reel/venv/bin/python', import.meta.url)) && 'run setup first'}, () => {
  const code = `import sys; sys.path.insert(0, "src"); from voice import respell
L = {"app": "A", "retry": {"default": "D", "8": "E"}}
print(respell("App happy Retry", L, 8), respell("retry", L, 5))`;
  const r = spawnSync('.reel/venv/bin/python', ['-c', code], {encoding: 'utf8'});
  assert.equal(r.stdout.trim(), 'A happy E D', r.stderr);
});
