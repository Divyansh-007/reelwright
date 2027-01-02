// Draws one frame of the whole reel, in the style the reel or the scene asks for.
import * as chalk from './styles/chalk.js';
import * as code from './styles/code.js';
import * as big from './styles/big.js';
import * as cartoon from './styles/cartoon.js';
import * as notebook from './styles/notebook.js';
import {esc} from './styles/kit.js';

export const styles = {chalk, code, big, cartoon, notebook};

// The host, or the person in the vanish skit, fills the usual place of the handle, so it moves to the top.
const corner = 'top:232px;left:80px;font-size:34px';

export const drawFrame = (reel, frame) => {
  let f = Math.max(0, frame), i = 0;
  while (i < reel.scenes.length - 1 && f >= reel.scenes[i].frames) f -= reel.scenes[i++].frames;
  const s = {headline: reel.headline, hostLook: reel.hostLook, first: i === 0, ...reel.scenes[i]}, style = styles[s.style ?? reel.style ?? 'chalk'];
  return `<div style="position:absolute;inset:0;overflow:hidden;background:${style.background};${style.text}">${style.types[s.type](s, f)}${reel.handle ? `<div style="position:absolute;${s.host || s.type === 'screen' || s.set === 'vanish' ? corner : style.handle ?? 'top:1450px;left:90px;font-size:36px'};color:${style.dim(f, s)}">${esc(reel.handle)}</div>` : ''}</div>`;
};
