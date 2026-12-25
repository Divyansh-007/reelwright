// Runs in the page. HyperFrames asks for a moment in time, and this draws that frame.
import {drawFrame} from './draw.js';
const reel = JSON.parse(document.getElementById('reel').textContent);
const stage = document.getElementById('stage');
const draw = (sec) => { stage.innerHTML = drawFrame(reel, Math.round(sec * 30)); };
window.addEventListener('hf-seek', (e) => draw(Number(e.detail?.time) || 0));
draw(window.__hfThreeTime ?? 0);
Promise.all(['700 40px Kalam', '700 40px "Fira Code"', '400 40px Anton', '700 40px "Baloo 2"'].map((font) => document.fonts.load(font, 'A₹'))).then(() => draw(window.__hfThreeTime ?? 0));
