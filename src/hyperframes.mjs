// Runs HyperFrames from node_modules, with its usage reporting switched off.
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {root, ReelError} from './project.mjs';

export const hyperframes = (args, {quiet = false} = {}) => {
  const bin = path.join(root, 'node_modules', 'hyperframes', 'bin', 'hyperframes.mjs');
  const env = {...process.env, HYPERFRAMES_NO_TELEMETRY: '1', HYPERFRAMES_SKIP_SKILLS: '1'};
  const r = spawnSync(process.execPath, [bin, ...args], {env, stdio: quiet ? 'pipe' : 'inherit', encoding: 'utf8', maxBuffer: 1 << 26});
  if (r.status !== 0) throw new ReelError(`HyperFrames stopped.${quiet ? `\n${(r.stdout + r.stderr).slice(-3000)}` : ''}`);
};
