// Catches mistakes before a render: missing parts, text too long for its box, items that appear too late.
import {FPS, totalFrames} from './timing.mjs';
import {captionWords} from './styles/kit.js';
import {lookNames, moodNames} from './styles/host.js';
import {deviceNames, kindNames} from './styles/screen.js';

export {deviceNames, kindNames, lookNames, moodNames};

const need = {hook: ['line1', 'line2', 'alerts'], talk: ['question', 'answer', 'answerAt', 'stamp'], flow: ['nodes', 'messages', 'notes'], punch: ['lead', 'term', 'lines', 'cta', 'ctaAt'], skit: ['voice'], compare: ['left', 'right', 'rows'], screen: ['title', 'items', 'voice']};
export const soundNames = ['cheer', 'coin', 'ding', 'pop', 'whoosh', 'wrong'];
const sets = {stall: ['paidAt', 'amount'], plane: ['code', 'codeAt', 'loginAt'], call: ['message', 'askAt'], match: ['tv', 'phone'], vanish: ['seen']};
export const sceneNames = Object.keys(need);
export const setNames = Object.keys(sets);
export const styleNames = ['chalk', 'code', 'big', 'cartoon', 'notebook'];
export const engineNames = ['supertonic', 'chatterbox'];
const hosted = ['notebook', 'big', 'cartoon'];
const people = ['senior', 'junior', 'interviewer', 'vendor', 'neighbour', 'mummy'];
// People who only speak in some skits.
const only = {neighbour: ['match', 'vanish'], mummy: ['vanish']}, bodyParts = ['legs', 'body', 'head'];
const matchShows = ['run', 'six', 'out'], feelings = ['joy', 'confused', 'sad', 'smug', 'calm'];

// Problems in the script file itself, before any voice is made.
export const checkScript = (reel) => {
  if (!Array.isArray(reel.scenes) || !reel.scenes.length) return ['the reel has no scenes'];
  const errors = [];
  for (const s of [reel, ...reel.scenes]) if (s.style !== undefined && !styleNames.includes(s.style)) errors.push(`"style": "${s.style}" does not exist, use ${styleNames.join(', ')}`);
  if (reel.engine !== undefined && !engineNames.includes(reel.engine)) errors.push(`"engine": "${reel.engine}" does not exist, use ${engineNames.join(', ')}`);
  const acting = (o, w) => {
    if (o.emotion !== undefined && !(o.emotion >= .25 && o.emotion <= 2)) errors.push(`${w}: "emotion" is a number from 0.25 to 2`);
    if (o.take !== undefined && !(Number.isInteger(o.take) && o.take > 0)) errors.push(`${w}: "take" is a whole number from 1`);
    for (const k of ['emotion', 'take', 'sample']) if (o[k] !== undefined && reel.engine !== 'chatterbox') errors.push(`${w}: "${k}" needs "engine": "chatterbox" at the top of the file`);
  };
  for (const [who, v] of Object.entries(reel.voices ?? {})) acting(v, `voices, ${who}`);
  if (reel.hostLook !== undefined && !lookNames.includes(reel.hostLook)) errors.push(`"hostLook": "${reel.hostLook}" does not exist, use ${lookNames.join(', ')}`);
  reel.scenes.forEach((s, i) => {
    const w = `scene ${i + 1} (${s.type})`;
    const max = (t, n) => { if (String(t ?? '').length > n) errors.push(`${w}: "${t}" is ${t.length} characters, limit ${n}`); };
    if (!need[s.type]) return errors.push(`${w}: unknown type, use ${Object.keys(need).join(', ')}`);
    const missing = need[s.type].filter((k) => s[k] === undefined);
    if (missing.length) return errors.push(`${w}: missing ${missing.join(', ')}`);
    for (const x of s.sfx ?? []) if (!soundNames.includes(x.sound)) errors.push(`${w}: sound "${x.sound}" does not exist, use ${soundNames.join(', ')}`);
    for (const v of s.voice ?? []) {
      if (!people.includes(v.who)) errors.push(`${w}: "who" must be ${people.join(', ')}`);
      if (only[v.who] && !only[v.who].includes(s.set)) errors.push(`${w}: ${v.who} only speaks in the ${only[v.who].join(' and ')} skit`);
      acting(v, w);
      if (!v.say && !v.audio) errors.push(`${w}: a voice line needs "say" or "audio"`);
    }
    if (s.type === 'skit') {
      if ((s.style ?? reel.style) !== 'cartoon') errors.push(`${w}: a skit only exists in the cartoon style`);
      if (!s.voice.length) errors.push(`${w}: a skit needs voice lines`);
      const wants = sets[s.set ?? 'stall'];
      if (!wants) errors.push(`${w}: set "${s.set}" does not exist, use ${setNames.join(', ')}`);
      else for (const k of wants) if (s[k] === undefined) errors.push(`${w}: missing ${k}`);
      if (s.set === 'match') for (const k of wants) for (const x of s[k]?.length ? s[k] : [{}]) if (!matchShows.includes(x.show) || x.at === undefined) errors.push(`${w}: "${k}" is a list of {at, show}, and show is ${matchShows.join(', ')}`);
      if (s.set === 'vanish') for (const x of s.seen ?? []) if (!bodyParts.includes(x.part) || x.at === undefined) errors.push(`${w}: "seen" is a list of {at, part}, and part is ${bodyParts.join(', ')}`);
      if (s.person !== undefined && (s.set !== 'vanish' || !['neighbour', 'junior'].includes(s.person))) errors.push(`${w}: "person" is for the vanish skit, neighbour or junior`);
      max(s.badge, 10); max(s.clock, 5); max(s.sticker?.text, 24);
      for (const x of s.faces ?? []) if (s.set !== 'match' || !['neighbour', 'junior'].includes(x.who) || !feelings.includes(x.mood) || x.at === undefined) errors.push(`${w}: "faces" is for the match skit, a list of {at, who, mood}. who is neighbour or junior, and mood is ${feelings.join(', ')}`);
      max(s.code, 10); max(s.message, 20); max(s.app, 16); max(s.sign, 16); max(s.bank, 16); max(s.amount, 8); s.voice.forEach((v) => max(v.show && captionWords(v.show).map((k) => k.t).join(' '), 44));
    }
    if (s.type === 'compare') {
      if ((s.style ?? reel.style) !== 'notebook') errors.push(`${w}: compare only exists in the notebook style`);
      if (!s.rows.length || s.rows.length > 4) errors.push(`${w}: use 1 to 4 rows`);
      max(s.left, 14); max(s.right, 14); s.rows.forEach((r) => { max(r.label, 18); max(r.left, 24); max(r.right, 24); });
    }
    const style = s.style ?? reel.style ?? 'chalk';
    if (s.type === 'screen') {
      if (!hosted.includes(style)) errors.push(`${w}: screen only exists in the ${hosted.join(', ')} styles`);
      if (s.device !== undefined && !deviceNames.includes(s.device)) errors.push(`${w}: device "${s.device}" does not exist, use ${deviceNames.join(', ')}`);
      const most = s.device === 'phone' ? 6 : 4, still = s.items.filter((x) => x.kind !== 'alert').length;
      if (!s.items.length || still > most) errors.push(`${w}: use 1 to ${most} items on this device, not counting alerts`);
      max(s.title, s.device === 'phone' ? 18 : 40);
      s.items.forEach((x) => { if (x.kind !== undefined && !kindNames.includes(x.kind)) errors.push(`${w}: kind "${x.kind}" does not exist, use ${kindNames.join(', ')}`); max(x.text, x.kind === 'big' ? 14 : 30); });
    }
    if (s.host) {
      if (style !== 'notebook' && s.type !== 'screen') errors.push(`${w}: the host appears in screen scenes and in the notebook style`);
      for (const m of s.host) if (!moodNames.includes(m.mood)) errors.push(`${w}: mood "${m.mood}" does not exist, use ${moodNames.join(', ')}`);
    }
    if (s.step !== undefined) {
      const m = String(s.step).match(/^([1-9])\/([1-9])(?: (.{1,14}))?$/);
      if (!m || m[1] > m[2]) errors.push(`${w}: write "step" like "2/4" or "2/4 Server"`);
      if (style !== 'notebook' && s.type !== 'screen') errors.push(`${w}: a step tag appears in screen scenes and in the notebook style`);
    }
    max(s.headline ?? reel.headline, 48);
    if (s.type === 'hook') { max(s.line1, 24); max(s.line2, 19); if (s.alerts.length > 2) errors.push(`${w}: at most 2 alerts`); s.alerts.forEach((a) => { max(a.big, 10); max(a.small, 20); }); }
    if (s.type === 'talk') { max(s.question, 60); max(s.answer, 34); max(s.stamp.big, 11); max(s.stamp.small, 28); }
    if (s.type === 'flow') {
      if (s.nodes.length < 2 || s.nodes.length > 3) errors.push(`${w}: use 2 or 3 nodes`);
      const most = (s.style ?? reel.style) === 'notebook' ? 12 : 7;
      if (!s.messages.length || s.messages.length > most) errors.push(`${w}: use 1 to ${most} messages`);
      s.nodes.forEach((n) => max(n, 8)); s.notes.forEach((n) => max(n.text, 42)); (s.counter ?? []).forEach((n) => max(n.text, 24));
      s.messages.forEach((m) => { max(m.text, 15); if (!s.nodes[m.from] || !s.nodes[m.to]) errors.push(`${w}: "${m.text}" points at a node that does not exist`); });
    }
    if (s.type === 'punch') { max(s.term, 32); s.lines.forEach((l) => max(l, 26)); max(s.cta, 28); }
  });
  return errors;
};

// Problems that only show once the voice sets the timing.
export const checkTiming = (reel) => {
  const errors = [];
  reel.scenes.forEach((s, i) => {
    const late = (at, what) => { if (at > s.frames - 25) errors.push(`scene ${i + 1} (${s.type}): "${what}" appears too close to the end`); };
    if (s.type === 'hook') s.alerts.forEach((a) => late(a.at, a.big));
    if (s.type === 'compare') s.rows.forEach((r) => late(r.at, r.label));
    if (s.type === 'screen') s.items.forEach((x) => late(Math.max(x.at, x.tap ?? 0), x.text));
    if (s.type === 'skit' && s.loginAt) late(s.loginAt, 'Login OK');
    if (s.type === 'skit' && s.askAt) late(s.askAt, '?');
    if (s.type === 'skit' && s.bankAt) late(s.bankAt + 48, `+ ${s.amount}`);
    (s.sfx ?? []).forEach((x) => { if (x.at < 0 || x.at >= s.frames) errors.push(`scene ${i + 1} (${s.type}): sound "${x.sound}" is outside the scene`); });
    if (s.type === 'talk') late(s.stamp.at, s.stamp.big);
    if (s.type === 'flow') [...s.notes, ...(s.counter ?? []), ...s.messages].forEach((n) => late(n.at, n.text));
    if (s.type === 'punch') late(s.ctaAt, s.cta);
  });
  const sec = totalFrames(reel) / FPS;
  if (sec > 45) errors.push(`the reel is ${sec.toFixed(1)}s, keep it under 45s`);
  return errors;
};
