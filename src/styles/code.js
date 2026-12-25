// Code editor: a dark editor window with line numbers, a terminal, review comments and a step-by-step debugger.
import {box, clamp, esc, fit, last, mid, pop, ramp, svg, talkOf} from './kit.js';

const C = {bg: '#141829', panel: '#1d2239', raised: '#272d4a', line: '#363e63', ink: '#e8ebf7', dim: '#8f98c2', yellow: '#ffd479', red: '#ff7a85', green: '#7ee0a1', blue: '#7cb7ff'};
const tone = (t) => ({bad: C.red, good: C.green, warn: C.yellow})[t] ?? C.ink;
const block = (text, o, color) => {
  const {size, lines} = fit(text, {lead: 1.25, advance: () => 0.6, ...o});
  return `<div style="font-size:${size}px;line-height:1.25;color:${color};white-space:nowrap">${lines.map(esc).join('<br>')}</div>`;
};
const chip = (text, color, size = 32) => `<span style="display:inline-block;background:${color};color:${C.bg};font-size:${size}px;line-height:1.3;padding:4px 16px;border-radius:8px">${esc(text)}</span>`;
const caret = (f, color) => f % 30 < 18 ? `<span style="display:inline-block;width:.1em;height:1em;margin-left:.1em;vertical-align:-.12em;background:${color}"></span>` : '';

// The window every scene sits in. Line numbers run down the left edge.
const frame = (tab, inner, {top = 200, bottom = 1450, numbers = [], active} = {}) => `<div style="${box(30, top, 1020, bottom - top)};background:${C.panel};border:3px solid ${C.line};border-radius:26px;overflow:hidden">
  <div style="${box(0, 0, 1020, 76)};background:${C.raised}"></div>
  ${[C.red, C.yellow, C.green].map((c, i) => `<div style="${box(30 + i * 38, 27, 22, 22)};border-radius:50%;background:${c}"></div>`).join('')}
  <div style="${box(170, 10, 330, 66)};background:${C.panel};border-radius:12px 12px 0 0;${mid};font-size:32px;color:${C.dim}">${esc(tab)}</div></div>`
  + numbers.map((y, i) => `<div style="${box(38, y - 24, 56, 48)};text-align:right;font-size:30px;line-height:48px;color:${i === active ? C.yellow : C.dim}">${i + 1}</div>`).join('') + inner;

const hook = (s, f) => {
  const big = fit(s.line2, {w: 880, h: 250, max: 124, lead: 1.25, advance: () => 0.6});
  const squiggle = (w, y) => `<path d="M0 ${y} ${Array.from({length: Math.floor(w / 24)}, (_, i) => `q6 ${i % 2 ? 14 : -14} 12 0 t12 0`).join(' ')}" fill="none" stroke="${C.red}" stroke-width="5"/>`;
  const width = big.lines.at(-1).length * 0.6 * big.size;
  const headline = `<div style="position:absolute;left:112px;top:306px">${block(`// ${s.line1}`, {w: 880, h: 90, max: 62}, C.dim)}
    <div style="position:relative;margin-top:14px;font-size:${big.size}px;line-height:1.25;color:${C.red};white-space:nowrap">${big.lines.map(esc).join('<br>')}${caret(f, C.red)}
    <svg width="${width}" height="24" style="position:absolute;left:0;bottom:-20px;overflow:visible">${squiggle(width, 12)}</svg></div></div>`;
  const shake = s.alerts.slice(1).reduce((a, m) => a + (f >= m.at && f < m.at + 10 ? Math.sin(f * 2.6) * 9 : 0), 0);
  return `<div style="position:absolute;inset:0;transform:translateX(${shake}px)">${frame('bug', headline, {numbers: [348, 446, 580]})}
  <div style="${box(33, 720, 1014, 727)};background:${C.bg};border-top:3px solid ${C.line};border-radius:0 0 23px 23px"></div>
  <div style="position:absolute;left:80px;top:744px;font-size:32px;color:${C.dim}">TERMINAL</div>
  ${s.alerts.map((m, i) => {
    const color = m.tone ? tone(m.tone) : i ? C.red : C.yellow;
    return pop(f, m.at, `${box(80, 820 + i * 305, 760, 280)};transform-origin:0 50%`, `<div style="display:flex;gap:20px;align-items:center;font-size:38px;color:${C.ink}">${chip(m.tone === 'good' ? 'OK' : i ? 'ERROR' : 'WARN', color)}<span>${esc(m.from)}</span></div>
      ${block(m.big, {w: 760, h: 170, max: 128}, color)}<div style="font-size:42px;line-height:1.1;color:${C.ink}">${esc(m.small)}</div>`);
  }).join('')}</div>`;
};

const comment = (f, {x, y, w, h, who, color, text, at, talk, max}) => {
  const on = talk.some(([a, b]) => f >= a && f < b);
  const bars = [0, 1, 2, 3].map((i) => `<rect x="${i * 14}" y="${20 - (on ? 8 + 10 * Math.abs(Math.sin(f / 3 + i * 1.7)) : 4)}" width="8" height="${on ? 16 + 20 * Math.abs(Math.sin(f / 3 + i * 1.7)) : 8}" rx="4" fill="${color}"/>`).join('');
  return pop(f, at, `${box(x, y, w, h)};background:${C.raised};border:3px solid ${on ? color : C.line};border-radius:20px`, `<div style="${box(28, 24, w - 60, 64)};display:flex;align-items:center;gap:20px;font-size:38px;color:${color}">
    <span style="width:60px;height:60px;border-radius:50%;background:${color};color:${C.bg};${mid}">${who[0]}</span>${who}<svg width="60" height="40" style="overflow:visible">${bars}</svg></div>
    <div style="position:absolute;left:28px;top:108px">${block(text, {w: w - 62, h: h - 134, max}, C.ink)}</div>`);
};

const talk = (s, f) => {
  const st = s.stamp, shake = f >= st.at && f < st.at + 10 ? Math.sin(f * 2.6) * 9 : 0;
  return `<div style="position:absolute;inset:0;transform:translateX(${shake}px)">${frame('review', '')}
  ${comment(f, {x: 70, y: 316, w: 940, h: 340, who: 'Interviewer', color: C.blue, text: s.question, at: -20, talk: talkOf(s, 'interviewer'), max: 62})}
  ${svg(`<path d="M110 662 V800 Q110 830 140 830 H164" fill="none" stroke="${C.line}" stroke-width="6" stroke-dasharray="${ramp(f, s.answerAt - 8) * 230} 400"/>`)}
  ${comment(f, {x: 170, y: 700, w: 840, h: 260, who: 'Junior', color: C.yellow, text: s.answer, at: s.answerAt, talk: talkOf(s, 'junior'), max: 76})}
  ${pop(f, st.at, `${box(70, 1020, 770, 340)};background:${C.red};border-radius:20px;color:${C.bg}`, `<svg width="110" height="110" style="position:absolute;left:44px;top:58px"><path d="M12 12 L98 98 M98 12 L12 98" stroke="${C.bg}" stroke-width="22" stroke-linecap="round"/></svg>
    <div style="${box(190, 28, 550, 170)};display:flex;align-items:center">${block(st.big, {w: 540, h: 170, max: 150}, C.bg)}</div><div style="${box(44, 210, 690, 110)}">${block(st.small, {w: 690, h: 110, max: 52}, C.bg)}</div>`)}</div>`;
};

// A debugger stepping through the calls. The line that is running now is lit.
const flow = (s, f) => {
  const xs = s.nodes.length === 3 ? [220, 540, 860] : [280, 800];
  const top = 640, bottom = 1290, row = (bottom - top) / s.messages.length, ys = s.messages.map((_, i) => top + row * (i + 0.62));
  const note = last(s.notes, f), total = last(s.counter ?? [], f);
  const active = s.messages.reduce((a, m, i) => f >= m.at ? i : a, -1);
  const label = (x, y, color, o, t, size = 38) => o <= 0 ? '' : `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" opacity="${o}">${esc(t)}</text>`;
  const lanes = s.nodes.map((n, i) => {
    const m = s.messages[active], lit = m && (m.from === i || m.to === i);
    return `<path d="M${xs[i]} 600 V${bottom}" stroke="${C.line}" stroke-width="4"/><rect x="${xs[i] - 135}" y="500" width="270" height="96" rx="16" fill="${lit ? C.blue : C.raised}" stroke="${lit ? C.blue : C.line}" stroke-width="3"/>${label(xs[i], 565, lit ? C.bg : C.ink, 1, n, 46)}`;
  }).join('');
  const calls = s.messages.map((m, i) => {
    const y = ys[i], color = tone(m.tone), a = xs[m.from], b = xs[m.to], p = ramp(f, m.at, 12);
    if (!p) return '';
    if (a === b) {
      const w = m.text.length * 22.8 + 48, x = Math.min(a - w / 2, 1030 - w);
      return `<g opacity="${p}"><rect x="${x}" y="${y - 44}" width="${w}" height="60" rx="12" fill="${C.panel}" stroke="${color}" stroke-width="4"/>${label(x + w / 2, y, color, 1, m.text)}</g>`;
    }
    const d = Math.sign(b - a), x1 = a + d * 8, x2 = m.lost ? a + (b - a) * 0.72 : b - d * 10, x = x1 + (x2 - x1) * p, done = f >= m.at + 12;
    const tip = done && m.lost ? `<path d="M${x2 - 17} ${y - 17} l34 34 m0 -34 l-34 34" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>` : `<path d="M${x - d * 22} ${y - 15} L${x} ${y} L${x - d * 22} ${y + 15}" fill="none" stroke="${color}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
    return `<path d="M${x1} ${y} H${x}" stroke="${color}" stroke-width="6"${m.lost ? ' stroke-dasharray="16 10"' : ''}/>${tip}${label(m.lost ? a + (b - a) * 0.36 : (a + b) / 2, y - 18, color, p, m.text, Math.min(38, Math.abs(b - a) * (m.lost ? 0.7 : 1) / m.text.length / 0.62))}`;
  }).join('');
  const lit = active < 0 ? '' : `<div style="${box(33, ys[active] - row * 0.58, 1014, row * 0.92)};background:${C.yellow};opacity:.13"></div>`;
  return frame('debug', lit + (note ? `<div style="${box(80, 296, 930, 180)};display:flex;align-items:center;opacity:${0.4 + 0.6 * ramp(f, note.at, 6)}">${block(note.text, {w: 930, h: 180, max: 64}, tone(note.tone))}</div>` : ''), {numbers: ys.map((y) => y - 6), active})
    + svg(lanes + calls)
    + (total ? pop(f, total.at, `${box(70, 1312, 770, 112)};${mid};border-radius:16px;background:${total.tone ? tone(total.tone) : C.raised}`, block(total.text, {w: 730, h: 100, max: 60}, total.tone ? C.bg : C.ink)) : '');
};

const punch = (s, f) => {
  const shown = Math.floor(clamp((f - 6) / 24) * s.term.length), {size, lines} = fit(s.term, {w: 890, h: 370, max: 150, lead: 1.2, advance: () => 0.6});
  let left = shown;
  const typed = lines.map((l) => { const n = Math.max(0, Math.min(l.length, left)); left -= l.length + 1; return `${esc(l.slice(0, n))}<span style="opacity:0">${esc(l.slice(n))}</span>`; }).join('<br>');
  return frame('notes', `<div style="position:absolute;left:80px;top:320px">${block(`// ${s.lead}`, {w: 900, h: 90, max: 54}, C.dim)}</div>
    <div style="${box(80, 420, 920, 380)};display:flex;align-items:center;font-size:${size}px;line-height:1.2;color:${C.green};white-space:nowrap"><div>${typed}</div></div>
    ${s.lines.map((l, i) => `<div style="position:absolute;left:80px;top:${850 + i * 104}px;opacity:${ramp(f, (s.linesAt ?? 34) + i * 30)}">${block(l, {w: 760, h: 100, max: 60}, i === s.lines.length - 1 ? C.yellow : C.ink)}</div>`).join('')}`)
    + pop(f, s.ctaAt, `${box(80, 1240, 760, 140)};${mid};background:${C.yellow};border-radius:20px`, block(s.cta, {w: 700, h: 130, max: 52}, C.bg));
};

export const background = C.bg;
export const text = `color:${C.ink};font-family:'Fira Code';font-weight:700;font-variant-ligatures:none`;
export const dim = () => C.dim;
export const types = {hook, talk, flow, punch};
