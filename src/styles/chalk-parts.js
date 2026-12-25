// Hand-drawn building blocks. Every function takes the frame number and returns markup, so any frame can be drawn on its own.
import rough from 'roughjs';
import {esc, ramp, svg} from './kit.js';

export const C = {bg: '#17332e', panel: '#1f423b', ink: '#f4f0e4', dim: '#9db8ae', yellow: '#ffd35c', red: '#ff8b73', green: '#8fe6b4'};

const gen = rough.generator();
const cache = new Map();
const paths = (kind, args, opts) => {
  const key = JSON.stringify([kind, args, opts]);
  if (!cache.has(key)) cache.set(key, gen.toPaths(gen[kind](...args, opts)));
  return cache.get(key);
};

// One rough shape that draws itself on. The seed changes every 8 frames, so lines stay alive like real hand animation.
export const shape = (f, {kind, args, color = C.ink, width = 5, at = 0, len = 12, fill, seed = 1, rough: roughness = 1.6}) => {
  const p = ramp(f, at, len);
  if (p <= 0) return '';
  const opts = {seed: seed * 10 + (Math.floor(Math.max(0, f) / 8) % 3) + 1, roughness, stroke: color, strokeWidth: width, bowing: 1.2, ...(fill ? {fill, fillStyle: 'solid'} : {})};
  return paths(kind, args, opts).map((s) => s.fill && s.fill !== 'none'
    ? `<path d="${s.d}" fill="${s.fill}" stroke="none" opacity="${p}"/>`
    : `<path d="${s.d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" pathLength="1"${p < 1 ? ` stroke-dasharray="${p} 2"` : ''}/>`).join('');
};

// who: interviewer | junior | senior. mood: happy | worried | shock
export const face = (f, {who, mood = 'happy', x, y, at = 0, size = 1, talk = []}) => {
  const blink = (f + who.length * 13) % 80 < 4;
  const bob = Math.sin((f + who.length * 9) / 11) * 4;
  const color = {senior: C.green, junior: C.yellow}[who] ?? C.ink;
  const talking = talk.some(([a, b]) => f >= a && f < b) && Math.floor(f / 4) % 2 === 0;
  const eye = (cx) => blink
    ? `<line x1="${cx - 9}" x2="${cx + 9}" y1="-10" y2="-10" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`
    : `<circle cx="${cx}" cy="-10" r="${mood === 'shock' ? 11 : 7}" fill="${color}"/>`;
  const mouth = talking || mood === 'shock'
    ? `<ellipse cx="0" cy="36" rx="14" ry="${talking ? 11 : 17}" fill="none" stroke="${color}" stroke-width="5"/>`
    : `<path d="${mood === 'worried' ? 'M-20 42 Q0 24 20 42' : 'M-22 28 Q0 50 22 28'}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
  const s = (o) => shape(f, {color, ...o});
  const extra = {
    junior: () => s({kind: 'linearPath', args: [[[-52, -66], [-30, -104], [-14, -74], [4, -112], [20, -74], [44, -100], [54, -64]]], at: at + 4, seed: 3}),
    senior: () => s({kind: 'circle', args: [-30, -10, 50], width: 4, at: at + 4, seed: 4}) + s({kind: 'circle', args: [30, -10, 50], width: 4, at: at + 4, seed: 5})
      + s({kind: 'linearPath', args: [[[-34, 70], [-14, 112], [0, 122], [14, 112], [34, 70]]], at: at + 6, seed: 6}),
    interviewer: () => s({kind: 'polygon', args: [[[-12, 88], [12, 88], [20, 134], [0, 156], [-20, 134]]], color: C.red, width: 4, at: at + 5, seed: 7})
      + s({kind: 'linearPath', args: [[[-74, -40], [-40, -78], [20, -84], [74, -42]]], width: 9, at: at + 4, seed: 8}),
  }[who]();
  return `<g transform="translate(${x} ${y + bob}) scale(${size})">${s({kind: 'circle', args: [0, 0, 168], at, seed: who.length, fill: C.bg})}${f > at + 6 ? eye(-28) + eye(28) + mouth : ''}${extra}</g>`;
};

export const bubble = (f, {x, y, w, h, side = 'left', color = C.ink, at = 0, name, text, size = 50}) => {
  const m = y + h / 2;
  const tail = side === 'left' ? [[x + 6, m - 22], [x - 40, m + 8], [x + 6, m + 24]] : [[x + w - 6, m - 22], [x + w + 40, m + 8], [x + w - 6, m + 24]];
  return svg(shape(f, {kind: 'rectangle', args: [x, y, w, h], color, at, seed: y, fill: C.panel}) + shape(f, {kind: 'linearPath', args: [tail], color, at: at + 5, len: 6, seed: y + 1}))
    + (f <= at + 5 ? '' : `<div style="position:absolute;left:${x + 30}px;top:${y}px;width:${w - 60}px;height:${h}px;display:flex;flex-direction:column;justify-content:center;opacity:${ramp(f, at + 5, 7)}"><div style="font-size:34px;color:${color};line-height:1.2">${esc(name)}</div><div style="font-size:${size}px;line-height:1.22">${esc(text)}</div></div>`);
};
