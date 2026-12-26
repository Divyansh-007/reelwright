// Works out all timings from the spoken lines. 30 frames = 1 second.
export const FPS = 30;
const GAP = 2, START = 2, END = 2; // Frames between lines, and at the start and end of a scene. Longer gaps feel like dead air.

// spoken: one {file, sec} per voice line, in order.
export const applyTiming = (source, spoken) => {
  const reel = structuredClone(source);
  let n = 0;
  reel.scenes.forEach((s, i) => {
    let t = START;
    s.voice = (s.voice ?? []).map((l) => {
      const {file, sec, mouth} = spoken[n++];
      const at = t + (l.pause ?? 0), len = Math.ceil(sec * FPS);
      t = at + len + GAP;
      return {...l, at, len, sec, file, mouth};
    });
    // "v2" means: when voice line 2 starts (counting from 0). "v2+10" is 10 frames later.
    const fix = (o) => {
      for (const [k, v] of Object.entries(o)) {
        if (k === 'voice') continue;
        if (v && typeof v === 'object') fix(v);
        else if (typeof v === 'string' && /(^at|^tap|At)$/.test(k)) {
          const m = v.match(/^v(\d+)([+-]\d+)?$/);
          if (!m || !s.voice[m[1]]) throw new Error(`Scene ${i + 1}: "${k}": "${v}" is not a voice line in this scene. Use v0, v1+12 or a number.`);
          o[k] = s.voice[m[1]].at + Number(m[2] ?? 0);
        }
      }
    };
    fix(s);
    if (!s.voice.length && !s.frames) throw new Error(`Scene ${i + 1} needs "voice" lines or a length in "frames".`);
    s.frames ??= t + (s.hold ?? END);
  });
  return reel;
};
export const totalFrames = (reel) => reel.scenes.reduce((a, s) => a + s.frames, 0);
