// Chalkboard: hand-drawn lines and faces. f is the frame inside the scene.
import {C, shape, face, bubble} from './chalk-parts.js';
import {box, clamp, esc, fit, last, mid, pop, ramp, svg, talkOf} from './kit.js';

const tone = (t) => ({bad: C.red, good: C.green, warn: C.yellow})[t] ?? C.ink;

// Kalam is narrow except for M and W. Text keeps its normal size unless it would leave its box.
const size = (text, w, h, max, lead = 1.2) => fit(text, {w, h, max, lead, advance: (c) => /[MW]/.test(c) ? 0.85 : c === ' ' ? 0.25 : 0.55}).size;

const hook = (s, f) => {
  const dx = s.alerts.reduce((a, m) => a + (f >= m.at && f < m.at + 10 ? Math.sin(f * 2.6) * 9 : 0), 0);
  return `<div style="position:absolute;top:236px;left:80px;width:920px;text-align:center;line-height:1.1"><div style="font-size:84px">${esc(s.line1)}</div><div style="font-size:${size(s.line2, 1000, 130, 106)}px;color:${C.red};white-space:nowrap">${esc(s.line2)}</div></div>
  <div style="position:absolute;inset:0;transform:translateX(${dx}px)">${svg(
    shape(f, {kind: 'rectangle', args: [270, 580, 540, 830], width: 8, at: -20, seed: 2, fill: C.panel})
    + shape(f, {kind: 'line', args: [460, 622, 620, 622], width: 7, at: -20, seed: 3}) + shape(f, {kind: 'circle', args: [540, 1360, 50], at: -20, seed: 4}))}
  ${s.alerts.map((m, i) => {
    const color = m.tone ? tone(m.tone) : i ? C.red : C.yellow;
    return pop(f, m.at, box(306, 690 + i * 270, 468, 220), svg(shape(f, {kind: 'rectangle', args: [0, 0, 468, 220], color, at: -20, seed: 20 + i, fill: C.bg}), 468, 220)
      + `<div style="position:absolute;left:30px;top:24px"><div style="font-size:36px;color:${C.dim}">${esc(m.from)}</div><div style="font-size:${size(m.big, 415, 90, 72)}px;line-height:1.05;white-space:nowrap;color:${color}">${esc(m.big)}</div><div style="font-size:38px">${esc(m.small)}</div></div>`);
  }).join('')}</div>`;
};

const talk = (s, f) => {
  const st = s.stamp, k = 2.4 - 1.4 * clamp((f - st.at) / 6);
  return bubble(f, {x: 330, y: 300, w: 650, h: 270, name: 'Interviewer', text: s.question})
    + bubble(f, {x: 100, y: 740, w: 620, h: 220, side: 'right', color: C.yellow, name: 'Junior', at: s.answerAt, size: 58, text: s.answer})
    + svg(face(f, {who: 'interviewer', mood: f > st.at ? 'worried' : 'happy', x: 180, y: 430, at: -4, talk: talkOf(s, 'interviewer')})
      + face(f, {who: 'junior', mood: f > st.at ? 'shock' : 'happy', x: 875, y: 850, at: s.answerAt - 8, talk: talkOf(s, 'junior')}))
    + (f < st.at ? '' : `<div style="position:absolute;left:110px;top:1050px;width:730px;height:270px;text-align:center;transform:rotate(-4deg) scale(${k});opacity:${ramp(f, st.at - 1, 4)}">${svg(shape(f, {kind: 'rectangle', args: [0, 0, 730, 270], color: C.red, width: 9, at: -20, seed: 40}), 730, 270)}<div style="position:relative;font-size:108px;color:${C.red};line-height:1;padding-top:44px">${esc(st.big)}</div><div style="position:relative;font-size:48px;padding-top:8px">${esc(st.small)}</div></div>`);
};

// A sequence diagram. Rows run top to bottom, one message per row.
const flow = (s, f) => {
  const xs = s.nodes.length === 3 ? [180, 520, 860] : [230, 800];
  const top = 625, bottom = 1280, row = (bottom - top - 60) / s.messages.length;
  const note = last(s.notes, f), total = last(s.counter ?? [], f);
  const text = (x, y, size, color, o, t) => o <= 0 ? '' : `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" opacity="${o}">${esc(t)}</text>`;
  const nodes = s.nodes.map((n, i) => shape(f, {kind: 'rectangle', args: [xs[i] - 125, 480, 250, 110], at: i * 3 - 6, seed: 50 + i, width: 6, fill: C.panel})
    + shape(f, {kind: 'line', args: [xs[i], 592, xs[i], bottom], at: i * 3, seed: 60 + i, width: 3, color: C.dim, rough: 0.8}) + text(xs[i], 552, 54, C.ink, ramp(f, i * 3 - 1, 8), n)).join('');
  const messages = s.messages.map((m, i) => {
    const y = top + 60 + i * row, color = tone(m.tone), a = xs[m.from], b = xs[m.to];
    if (a === b) return shape(f, {kind: 'rectangle', args: [a - 175, y - 54, 350, 56], color, at: m.at, seed: 80 + i, fill: C.bg}) + text(a, y - 13, 40, color, ramp(f, m.at + 5, 6), m.text);
    const d = Math.sign(b - a), x1 = a + d * 14, x2 = m.lost ? a + (b - a) * 0.7 : b - d * 14, p = ramp(f, m.at, 12), done = f >= m.at + 12;
    const cross = (args, at, seed) => shape(f, {kind: 'line', args, color: C.red, width: 9, at, len: 4, seed});
    return shape(f, {kind: 'line', args: [x1, y, x2, y], color, at: m.at, seed: 80 + i, rough: 1.1})
      + (done && !m.lost ? shape(f, {kind: 'linearPath', args: [[[x2 - d * 24, y - 17], [x2, y], [x2 - d * 24, y + 17]]], color, at: m.at + 11, len: 4, seed: 90 + i}) : '')
      + (p > 0 && !done ? `<circle cx="${x1 + (x2 - x1) * p}" cy="${y}" r="13" fill="${color}"/>` : '')
      + (done && m.lost ? cross([x2 - 17, y - 17, x2 + 17, y + 17], m.at + 11, 100) + cross([x2 + 17, y - 17, x2 - 17, y + 17], m.at + 14, 101) : '')
      + text(m.lost ? a + (b - a) * 0.34 : (a + b) / 2, y - 20, 38, color, ramp(f, m.at, 8), m.text);
  }).join('');
  return (note ? pop(f, note.at, `${box(80, 240, 920, 190)};${mid};font-size:70px;line-height:1.15;color:${tone(note.tone)}`, `<span>${esc(note.text)}</span>`) : '')
    + svg(nodes + messages)
    + (total ? pop(f, total.at, box(90, 1300, 750, 130), svg(shape(f, {kind: 'rectangle', args: [0, 0, 750, 130], color: tone(total.tone), width: 7, at: -20, seed: 70, fill: C.bg}), 750, 130)
      + `<div style="position:absolute;inset:0;${mid};font-size:${size(total.text, 710, 100, 62)}px;color:${tone(total.tone)};padding-top:8px">${esc(total.text)}</div>`) : '');
};

const punch = (s, f) => svg(face(f, {who: 'senior', x: 540, y: 360, at: -4, size: 1.25, talk: talkOf(s, 'senior')}) + shape(f, {kind: 'line', args: [230, 912, 850, 908], color: C.green, width: 8, at: 22, seed: 71}))
  + `<div style="position:absolute;top:540px;left:70px;width:940px;text-align:center"><div style="font-size:52px;color:${C.dim};opacity:${ramp(f, -4)}">${esc(s.lead)}</div>${pop(f, 12, `font-size:${size(s.term, 940, 280, 124, 1.05)}px;color:${C.green};line-height:1.05`, esc(s.term))}</div>`
  + `<div style="position:absolute;top:960px;left:80px;width:920px;text-align:center;font-size:${Math.min(...s.lines.map((l) => size(l, 920, s.lines.length > 2 ? 90 : 100, 70, 1.25)))}px;line-height:1.25">${s.lines.map((l, i) => {
    const o = ramp(f, (s.linesAt ?? 34) + i * 30);
    return `<div style="${o ? `opacity:${o}` : 'visibility:hidden'};color:${i === s.lines.length - 1 ? C.yellow : C.ink}">${esc(l)}</div>`;
  }).join('')}</div>`
  + pop(f, s.ctaAt, box(110, 1250, 730, 140), svg(shape(f, {kind: 'rectangle', args: [0, 0, 730, 140], color: C.yellow, at: -20, seed: 72, fill: C.yellow}), 730, 140)
    + `<div style="position:absolute;inset:0;${mid};color:${C.bg};font-size:54px;padding-top:8px">${esc(s.cta)}</div>`);

// Fills the frame behind a scene.
export const background = 'radial-gradient(circle at 50% 40%,#1d3f38,#17332e 75%)';
export const text = `color:${C.ink};font-family:Kalam;font-weight:700`;
export const dim = () => C.dim;
export const types = {hook, talk, flow, punch};
