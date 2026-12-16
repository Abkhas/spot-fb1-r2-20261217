// Entry point: wires the canvas, input, audio and game loop.

import { HIT_RADIUS, LAYOUT, SHOT_NAMES } from './config.js';
import { createAudio } from './audio.js';
import {
  createGameState,
  findDiff,
  resolvePending,
  restartRun,
  tick,
  useHint,
  useUv,
  wrongTap,
} from './game-state.js';
import { createInput } from './input.js';
import { createRenderer } from './renderer.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
if (!canvas) throw new Error('Missing #game canvas');

const renderer = createRenderer(canvas);
const audio = createAudio();
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const isShot = shotName && SHOT_NAMES.includes(shotName);

let state = isShot
  ? stageShot(shotName)
  : createGameState({ plateIndex: Number(params.get('plate')) || 0 });

if (isShot) document.title = `THE SUNRISE ORCHARD ATLAS · ${shotName}`;

function decisionButtonAt(x, y) {
  const d = LAYOUT.decision;
  const btnY = d.y + 78;
  const btnH = 54;
  const btnW = 140;
  const gap = 6;
  const startX = d.x + 12;
  if (y < btnY || y > btnY + btnH) return 0;
  for (let i = 0; i < 4; i += 1) {
    const bx = startX + i * (btnW + gap);
    if (x >= bx && x <= bx + btnW) return i + 1;
  }
  return 0;
}

function diffAt(stateRef, side, sx, sy) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of stateRef.plate.diffs) {
    if (stateRef.found.has(diff.kindId) || stateRef.stolen.has(diff.kindId)) continue;
    const distance = Math.hypot(diff.x - sx, diff.y - sy);
    if (distance <= Math.max(HIT_RADIUS, diff.r) && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}

function anyDiffAt(stateRef, sx, sy) {
  for (const diff of stateRef.plate.diffs) {
    if (Math.hypot(diff.x - sx, diff.y - sy) <= Math.max(HIT_RADIUS, diff.r)) return diff;
  }
  return null;
}

function doChoice(choice) {
  const result = resolvePending(state, choice);
  if (result.ok) {
    audio.play(choice === 'bank' ? 'bank' : 'carry');
  }
  return result;
}

function handleTap(viewX, viewY, scene) {
  audio.unlock();
  if (state.mode === 'bell') {
    restartRun(state);
    audio.play('bank');
    return;
  }
  if (state.mode === 'codex' || state.mode === 'atlas') {
    state.mode = 'hunt';
    return;
  }

  const button = decisionButtonAt(viewX, viewY);
  if (button === 1) {
    doChoice('bank');
    return;
  }
  if (button === 2) {
    doChoice('carry');
    return;
  }
  if (button === 3) {
    if (useUv(state)) audio.play('uv');
    return;
  }
  if (button === 4) {
    if (useHint(state)) audio.play('hint');
    return;
  }

  if (!scene) return;
  const unfound = diffAt(state, scene.side, scene.sx, scene.sy);
  if (unfound) {
    const result = findDiff(state, unfound.kindId);
    if (result.ok) audio.play('find');
    return;
  }
  const already = anyDiffAt(state, scene.sx, scene.sy);
  if (already) return;
  const result = wrongTap(state, scene.sx, scene.sy, scene.side);
  if (result.ok) {
    audio.play('wrong');
    if (state.finalBell) audio.play('bell');
  }
}

function handleKey(key) {
  audio.unlock();
  if (key === 'c') {
    if (state.mode === 'codex') state.mode = 'hunt';
    else if (state.mode === 'hunt' || state.mode === 'cover') state.mode = 'codex';
    return;
  }
  if (key === 'a') {
    if (state.mode === 'atlas') state.mode = 'hunt';
    else if (state.mode === 'hunt' || state.mode === 'cover') state.mode = 'atlas';
    return;
  }
  if (key === 'Escape') {
    if (state.mode === 'codex' || state.mode === 'atlas') state.mode = 'hunt';
    return;
  }
  if (key === 'Enter' || key === ' ') {
    if (state.mode === 'bell') {
      restartRun(state);
      audio.play('bank');
    } else if (state.mode === 'codex' || state.mode === 'atlas') {
      state.mode = 'hunt';
    }
    return;
  }
  if (key === 'r' && state.mode === 'bell') {
    restartRun(state);
    audio.play('bank');
    return;
  }
  if (key === 'm') {
    state.soundOn = !state.soundOn;
    audio.setEnabled(state.soundOn);
    return;
  }
  if (state.mode !== 'hunt' && state.mode !== 'cover') return;
  if (key === '1') doChoice('bank');
  else if (key === '2') doChoice('carry');
  else if (key === '3') {
    if (useUv(state)) audio.play('uv');
  } else if (key === '4') {
    if (useHint(state)) audio.play('hint');
  }
}

createInput(canvas, {
  onHover(scene) {
    if (state.mode === 'hunt' || state.mode === 'cover') state.hover = scene;
    else state.hover = null;
  },
  onTap: handleTap,
  onKey: handleKey,
});

let last = performance.now();
function frame(now) {
  const time = now / 1000;
  if (!isShot) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const prevSteals = state.rivalSteals;
    const prevBell = state.finalBell;
    const prevCleared = state.platesClearedThisRun;
    tick(state, dt);
    if (state.rivalSteals > prevSteals) audio.play('rival');
    if (state.platesClearedThisRun > prevCleared) audio.play('clear');
    if (state.finalBell && !prevBell) audio.play('bell');
  }
  renderer.render(state, time);
  window.requestAnimationFrame(frame);
}

// Draw immediately so headless screenshots never catch a blank canvas.
renderer.render(state, performance.now() / 1000);
window.__atlas = { state, renderer };

if (isShot) {
  // Frozen staged shot: keep animating ring pulses but do not tick the timer.
  window.requestAnimationFrame(frame);
  document.documentElement.dataset.shot = shotName;
} else {
  window.requestAnimationFrame(frame);
}
