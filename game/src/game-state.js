// Game state and rules: BANK vs CARRY, rival steals, UV lamp, hint, wrong taps,
// plate clear, atlas progress, codex progress and the final bell.

import { PLATE_COUNT, REGIONS, REGION_COUNT, regionForPlate } from './atlas-regions.js';
import { SCORING, TIMING } from './config.js';
import { generatePlate } from './plate.js';

export const KEEPER_NAME = 'KEEPER JUNIPER QUINCE';
export const RIVAL_NAME = 'MARMALADE VANE';

const STORAGE_KEY = 'sunrise-orchard-atlas-progress-v1';

function freshAtlas() {
  return new Array(REGION_COUNT).fill(0);
}

export function loadProgress() {
  try {
    if (typeof localStorage === 'undefined') return { codexSeen: [], atlasCleared: freshAtlas() };
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { codexSeen: [], atlasCleared: freshAtlas() };
    const data = JSON.parse(raw);
    const atlas = freshAtlas();
    if (Array.isArray(data.atlasCleared)) {
      for (let i = 0; i < REGION_COUNT; i += 1) {
        atlas[i] = Math.max(0, Math.min(REGIONS[i].plates, Number(data.atlasCleared[i]) || 0));
      }
    }
    return {
      codexSeen: Array.isArray(data.codexSeen) ? data.codexSeen.filter((id) => typeof id === 'string') : [],
      atlasCleared: atlas,
    };
  } catch {
    return { codexSeen: [], atlasCleared: freshAtlas() };
  }
}

export function saveProgress(state) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      codexSeen: [...state.codexSeen],
      atlasCleared: state.atlasCleared,
    }));
  } catch {
    // Storage is optional; gameplay continues without it.
  }
}

export function addLog(state, who, text) {
  state.keeperLog.push({ who, text, time: state.elapsed });
  if (state.keeperLog.length > 8) state.keeperLog.shift();
}

export function carryValue(state) {
  return state.carry;
}

export function pendingCarryOffer(state) {
  return SCORING.carryBase + SCORING.streakBonus * state.streak;
}

export function pendingBankOffer(state) {
  return state.carry + SCORING.bank;
}

export function startPlate(state, plateIndex, options = {}) {
  const index = ((plateIndex % PLATE_COUNT) + PLATE_COUNT) % PLATE_COUNT;
  state.plateIndex = index;
  state.plate = generatePlate(index);
  state.found = new Set(options.found || []);
  state.stolen = new Set(options.stolen || []);
  state.pending = null;
  state.hintKindId = null;
  state.hintTime = 0;
  state.uvTime = 0;
  state.wrongMarks = [];
  state.stealFlash = null;
  state.plateClearTimer = 0;
  state.rivalTimer = options.rivalTimer ?? TIMING.rivalEvery;
  return state.plate;
}

export function createGameState(options = {}) {
  const progress = options.fresh ? { codexSeen: [], atlasCleared: freshAtlas() } : loadProgress();
  const plateIndex = options.plateIndex ?? 0;
  const state = {
    plateIndex,
    plate: generatePlate(plateIndex),
    found: new Set(),
    stolen: new Set(),
    pending: null,
    streak: options.streak ?? 0,
    carry: options.carry ?? 0,
    banked: options.banked ?? 0,
    timeLeft: options.timeLeft ?? TIMING.startSeconds,
    elapsed: options.elapsed ?? 0,
    rivalTimer: options.rivalTimer ?? TIMING.rivalEvery,
    rivalSteals: options.rivalSteals ?? 0,
    rivalScore: options.rivalScore ?? 0,
    uvTime: 0,
    hintTime: 0,
    hintKindId: null,
    wrongMarks: [],
    stealFlash: null,
    foundFlash: null,
    codexSeen: new Set(options.codexSeen || progress.codexSeen),
    atlasCleared: options.atlasCleared ? options.atlasCleared.slice() : progress.atlasCleared.slice(),
    keeperLog: [],
    totalFound: options.totalFound ?? 0,
    totalPlatesCleared: options.totalPlatesCleared ?? 0,
    platesClearedThisRun: 0,
    mode: options.mode || 'hunt',
    finalBell: false,
    message: '',
    messageTime: 0,
    soundOn: true,
    hover: null,
    lastTick: 0,
  };
  if (options.found) state.found = new Set(options.found);
  if (options.stolen) state.stolen = new Set(options.stolen);
  if (options.pending) state.pending = options.pending;
  if (options.keeperLog) state.keeperLog = options.keeperLog.slice();
  if (state.keeperLog.length === 0) {
    addLog(state, KEEPER_NAME, `Plate ${state.plate.number} is open. ${state.plate.regionName} awaits.`);
    addLog(state, RIVAL_NAME, `I will take one every ${TIMING.rivalEvery}s. Bank before I do.`);
  }
  return state;
}

export function isPlateResolved(state) {
  return state.found.size + state.stolen.size >= state.plate.diffs.length;
}

export function resolvePending(state, choice) {
  if (!state.pending) return { ok: false, amount: 0 };
  if (choice === 'bank') {
    const amount = state.carry + SCORING.bank;
    state.banked += amount;
    state.carry = 0;
    state.streak = 0;
    state.pending = null;
    addLog(state, KEEPER_NAME, `BANKED +${amount} safe. Streak reset.`);
    return { ok: true, amount, choice };
  }
  if (choice === 'carry') {
    const amount = SCORING.carryBase + SCORING.streakBonus * state.streak;
    state.carry += amount;
    state.streak += 1;
    state.pending = null;
    addLog(state, KEEPER_NAME, `CARRIED +${amount} at risk. Streak x${state.streak}.`);
    return { ok: true, amount, choice };
  }
  return { ok: false, amount: 0 };
}

export function findDiff(state, kindId) {
  if (state.finalBell || state.plateClearTimer > 0) return { ok: false, reason: 'closed' };
  const diff = state.plate.diffs.find((entry) => entry.kindId === kindId);
  if (!diff) return { ok: false, reason: 'unknown' };
  if (state.found.has(kindId) || state.stolen.has(kindId)) return { ok: false, reason: 'taken' };

  // A new find auto-carries an unresolved previous find, then opens the next decision.
  if (state.pending) resolvePending(state, 'carry');

  state.found.add(kindId);
  state.codexSeen.add(kindId);
  state.totalFound += 1;
  state.pending = { kindId, slotIndex: diff.slotIndex, time: state.elapsed };
  state.foundFlash = { kindId, time: state.elapsed };
  addLog(state, KEEPER_NAME, `Found ${diff.kindName}. Choose BANK or CARRY.`);

  if (isPlateResolved(state)) {
    state.plateClearTimer = TIMING.plateClearSeconds;
    addLog(state, KEEPER_NAME, `Plate ${state.plate.number} resolved. Next riddle is turning.`);
  }
  return { ok: true, diff };
}

export function wrongTap(state, x, y, side) {
  if (state.finalBell || state.plateClearTimer > 0) return { ok: false };
  state.timeLeft = Math.max(0, state.timeLeft - TIMING.wrongTapCost);
  const broken = state.streak;
  state.streak = 0;
  state.wrongMarks.push({ x, y, side, time: state.elapsed });
  addLog(state, KEEPER_NAME, `Wrong tap: -${TIMING.wrongTapCost}s, streak broken${broken ? ` (was x${broken})` : ''}.`);
  if (state.timeLeft <= 0) triggerFinalBell(state);
  return { ok: true, broken };
}

export function useUv(state) {
  if (state.finalBell || state.plateClearTimer > 0) return false;
  if (state.timeLeft <= TIMING.uvCost) return false;
  if (state.uvTime > 0) return false;
  state.timeLeft -= TIMING.uvCost;
  state.uvTime = TIMING.uvReveal;
  addLog(state, KEEPER_NAME, `UV lamp lit: -${TIMING.uvCost}s. Unfound rings glow for ${TIMING.uvReveal}s.`);
  return true;
}

export function useHint(state) {
  if (state.finalBell || state.plateClearTimer > 0) return false;
  if (state.timeLeft <= TIMING.hintCost) return false;
  if (state.hintTime > 0) return false;
  const target = state.plate.diffs.find((diff) => (
    diff.kindId === state.plate.riddle.targetKindId
    && !state.found.has(diff.kindId)
    && !state.stolen.has(diff.kindId)
  )) || state.plate.diffs.find((diff) => !state.found.has(diff.kindId) && !state.stolen.has(diff.kindId));
  if (!target) return false;
  state.timeLeft -= TIMING.hintCost;
  state.hintKindId = target.kindId;
  state.hintTime = TIMING.uvReveal;
  addLog(state, KEEPER_NAME, `Hint bought: -${TIMING.hintCost}s. The ${target.kindName} pulses.`);
  return true;
}

export function stealOne(state) {
  const candidates = state.plate.diffs.filter((diff) => (
    !state.found.has(diff.kindId) && !state.stolen.has(diff.kindId)
  ));
  if (candidates.length === 0) return null;
  const pickIndex = (state.plate.seed + state.rivalSteals * 7) % candidates.length;
  const target = candidates[pickIndex];
  state.stolen.add(target.kindId);
  state.rivalSteals += 1;
  state.rivalScore += SCORING.bank;
  if (state.pending && state.pending.kindId === target.kindId) state.pending = null;
  if (state.hintKindId === target.kindId) {
    state.hintKindId = null;
    state.hintTime = 0;
  }
  state.stealFlash = { x: target.x, y: target.y, side: target.mutationSide, time: state.elapsed };
  let lost = 0;
  if (state.carry > 0) {
    lost = state.carry;
    state.carry = 0;
    state.streak = 0;
    addLog(state, RIVAL_NAME, `Stole the ${target.kindName} and the ${lost}-point carry pot!`);
  } else {
    addLog(state, RIVAL_NAME, `Stole the ${target.kindName}. Next steal in ${TIMING.rivalEvery}s.`);
  }
  if (isPlateResolved(state)) {
    state.plateClearTimer = TIMING.plateClearSeconds;
    addLog(state, KEEPER_NAME, `Plate ${state.plate.number} resolved. Next riddle is turning.`);
  }
  return { target, lost };
}

export function advancePlate(state) {
  const region = REGIONS[state.plate.regionIndex];
  const cleared = state.atlasCleared[state.plate.regionIndex] || 0;
  if (cleared < region.plates) {
    state.atlasCleared[state.plate.regionIndex] = cleared + 1;
    if (cleared + 1 === region.plates) {
      addLog(state, KEEPER_NAME, `WING COMPLETE: ${region.name}!`);
    }
  }
  state.totalPlatesCleared += 1;
  state.platesClearedThisRun += 1;
  const nextIndex = (state.plateIndex + 1) % PLATE_COUNT;
  startPlate(state, nextIndex);
  addLog(state, KEEPER_NAME, `Plate ${state.plate.number} open: ${state.plate.regionName}. ${state.plate.riddle.text}`);
  saveProgress(state);
}

export function triggerFinalBell(state) {
  if (state.finalBell) return;
  state.finalBell = true;
  state.mode = 'bell';
  state.timeLeft = 0;
  const lost = state.carry;
  state.carry = 0;
  state.streak = 0;
  state.pending = null;
  addLog(state, KEEPER_NAME, `FINAL BELL. Run banked ${state.banked}${lost ? `; carry ${lost} lost` : ''}.`);
  saveProgress(state);
}

export function restartRun(state) {
  state.banked = 0;
  state.carry = 0;
  state.streak = 0;
  state.timeLeft = TIMING.startSeconds;
  state.elapsed = 0;
  state.rivalSteals = 0;
  state.rivalScore = 0;
  state.totalFound = 0;
  state.platesClearedThisRun = 0;
  state.finalBell = false;
  state.mode = 'hunt';
  state.keeperLog = [];
  startPlate(state, state.plateIndex);
  addLog(state, KEEPER_NAME, `Fresh run. ${state.plate.regionName}, plate ${state.plate.number}.`);
  addLog(state, RIVAL_NAME, `I will take one every ${TIMING.rivalEvery}s.`);
}

export function tick(state, dt) {
  if (state.mode !== 'hunt' || state.finalBell) return;
  const step = Math.min(dt, 0.1);
  state.elapsed += step;
  state.timeLeft = Math.max(0, state.timeLeft - step);

  if (state.uvTime > 0) state.uvTime = Math.max(0, state.uvTime - step);
  if (state.hintTime > 0) {
    state.hintTime = Math.max(0, state.hintTime - step);
    if (state.hintTime === 0) state.hintKindId = null;
  }
  state.wrongMarks = state.wrongMarks.filter((mark) => state.elapsed - mark.time < 0.8);
  if (state.stealFlash && state.elapsed - state.stealFlash.time > 1.1) state.stealFlash = null;
  if (state.foundFlash && state.elapsed - state.foundFlash.time > 0.6) state.foundFlash = null;

  if (state.plateClearTimer > 0) {
    state.plateClearTimer = Math.max(0, state.plateClearTimer - step);
    if (state.plateClearTimer === 0) advancePlate(state);
  } else {
    state.rivalTimer -= step;
    if (state.rivalTimer <= 0) {
      stealOne(state);
      state.rivalTimer = TIMING.rivalEvery;
    }
  }

  if (state.timeLeft <= 0) triggerFinalBell(state);
}

export function regionProgress(state, regionIndex) {
  const region = REGIONS[regionIndex];
  const cleared = state.atlasCleared[regionIndex] || 0;
  return {
    cleared,
    total: region.plates,
    ratio: region.plates ? cleared / region.plates : 0,
    complete: cleared >= region.plates,
  };
}

export function currentRegion(state) {
  return regionForPlate(state.plateIndex);
}
