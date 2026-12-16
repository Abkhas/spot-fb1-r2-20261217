// Staged states for the four required screenshots and the final-bell screen.
// All staged plates are real generated plates from the same 2,880-plate atlas.

import { FAMILIES } from './kinds.js';
import {
  KEEPER_NAME,
  RIVAL_NAME,
  createGameState,
} from './game-state.js';

const ATLAS_STAGE = [262, 262, 188, 97, 54, 12, 0, 0, 0, 0, 0];

function stagedCodexSeen() {
  const seen = [];
  FAMILIES.forEach((family, fi) => {
    const count = 4 + (fi % 3);
    family.kinds.slice(0, count).forEach((kind) => seen.push(kind.id));
  });
  return seen;
}

function pickFound(plate, indices) {
  return indices.map((index) => plate.diffs[index].kindId);
}

function logEntry(who, text, time) {
  return { who, text, time };
}

export function stageShot(name) {
  const codexSeen = stagedCodexSeen();

  if (name === 'cover') {
    const plateIndex = 1203; // Peachglow Atrium
    const state = createGameState({
      fresh: true,
      plateIndex,
      mode: 'cover',
      elapsed: 12,
      timeLeft: 68,
      rivalTimer: 6,
      rivalSteals: 2,
      rivalScore: 200,
      streak: 3,
      carry: 375,
      banked: 1250,
      atlasCleared: ATLAS_STAGE,
      codexSeen,
      keeperLog: [
        logEntry(KEEPER_NAME, 'Found Copper-Rimmed Sun. Choose BANK or CARRY.', 7),
        logEntry(KEEPER_NAME, 'CARRIED +150 at risk. Streak x3.', 9),
        logEntry(RIVAL_NAME, 'Stole the Short Cloud. Next steal in 18s.', 10),
        logEntry(RIVAL_NAME, 'I will take one every 18s. Bank before I do.', 11),
      ],
    });
    const found = pickFound(state.plate, [0, 1, 3, 5, 7, 9]);
    const stolen = pickFound(state.plate, [11]);
    state.found = new Set(found);
    state.stolen = new Set(stolen);
    state.pending = { kindId: state.plate.diffs[9].kindId, slotIndex: 9, time: 11.6 };
    const stolenDiff = state.plate.diffs[11];
    state.stealFlash = {
      x: stolenDiff.x,
      y: stolenDiff.y,
      side: stolenDiff.mutationSide,
      time: 11.7,
    };
    state.totalFound = 24;
    state.shotName = 'cover';
    return state;
  }

  if (name === 'hunt') {
    const plateIndex = 742; // Kitewind Reach
    const state = createGameState({
      fresh: true,
      plateIndex,
      mode: 'hunt',
      elapsed: 18,
      timeLeft: 52,
      rivalTimer: 9,
      rivalSteals: 1,
      rivalScore: 100,
      streak: 4,
      carry: 550,
      banked: 900,
      atlasCleared: ATLAS_STAGE,
      codexSeen,
      keeperLog: [
        logEntry(KEEPER_NAME, 'Found Rose-Bellied Cloud. Choose BANK or CARRY.', 12),
        logEntry(KEEPER_NAME, 'CARRIED +175 at risk. Streak x4.', 14),
        logEntry(KEEPER_NAME, 'BANKED +475 safe. Streak reset.', 15),
        logEntry(RIVAL_NAME, 'Stole the Short Cloud. Next steal in 9s.', 17),
      ],
    });
    const found = pickFound(state.plate, [0, 2, 4, 6, 8, 10, 12]);
    const stolen = pickFound(state.plate, [13]);
    state.found = new Set(found);
    state.stolen = new Set(stolen);
    state.pending = { kindId: state.plate.diffs[12].kindId, slotIndex: 12, time: 17.6 };
    state.totalFound = 31;
    state.shotName = 'hunt';
    return state;
  }

  if (name === 'codex') {
    const state = createGameState({
      fresh: true,
      plateIndex: 2090,
      mode: 'codex',
      elapsed: 24,
      timeLeft: 41,
      rivalTimer: 7,
      rivalSteals: 3,
      rivalScore: 300,
      streak: 2,
      carry: 225,
      banked: 2450,
      atlasCleared: ATLAS_STAGE,
      codexSeen,
      keeperLog: [
        logEntry(KEEPER_NAME, 'Codex opened: 154 named kinds across 14 families.', 24),
      ],
    });
    const found = pickFound(state.plate, [0, 2, 4, 6, 8]);
    state.found = new Set(found);
    state.totalFound = 44;
    state.shotName = 'codex';
    return state;
  }

  if (name === 'atlas') {
    const state = createGameState({
      fresh: true,
      plateIndex: 2700, // Aurora Crown
      mode: 'atlas',
      elapsed: 26,
      timeLeft: 41,
      rivalTimer: 7,
      rivalSteals: 3,
      rivalScore: 300,
      streak: 2,
      carry: 225,
      banked: 2450,
      atlasCleared: ATLAS_STAGE,
      codexSeen,
      keeperLog: [
        logEntry(KEEPER_NAME, 'Atlas opened: 2 wings complete, 875 plates cleared.', 26),
      ],
    });
    const found = pickFound(state.plate, [0, 2, 4, 6, 8]);
    state.found = new Set(found);
    state.totalFound = 44;
    state.shotName = 'atlas';
    return state;
  }

  // Final bell.
  const state = createGameState({
    fresh: true,
    plateIndex: 742,
    mode: 'bell',
    elapsed: 95,
    timeLeft: 0,
    rivalTimer: 0,
    rivalSteals: 5,
    rivalScore: 500,
    streak: 0,
    carry: 0,
    banked: 3150,
    atlasCleared: ATLAS_STAGE,
    codexSeen,
    keeperLog: [
      logEntry(KEEPER_NAME, 'FINAL BELL. Run banked 3150; carry 0 lost.', 95),
    ],
  });
  state.finalBell = true;
  state.platesClearedThisRun = 4;
  state.totalFound = 38;
  state.totalPlatesCleared = 875;
  state.shotName = 'bell';
  return state;
}
