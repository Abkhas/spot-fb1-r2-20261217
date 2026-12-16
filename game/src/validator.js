// Atlas validator: proves counts, coverage, uniqueness, spacing, riddle chain,
// and that blind tapping is negative-EV.

import {
  HIT_RADIUS,
  MIN_DIFF_SPACING,
  SCENE,
  SCENE_MARGIN,
  SCORING,
  TIMING,
} from './config.js';
import {
  PLATE_COUNT,
  REGIONS,
  REGION_COUNT,
} from './atlas-regions.js';
import {
  FAMILIES,
  FAMILY_COUNT,
  KINDS,
  KIND_COUNT,
  VARIANTS_PER_FAMILY,
} from './kinds.js';
import { generatePlate, minPairDistance, plateSignature } from './plate.js';
import { chainIsValid } from './riddles.js';
import { sha256Hex } from './sha256.js';

export function blindTapAnalysis() {
  const sceneArea = SCENE.width * SCENE.height;
  const hitArea = Math.PI * HIT_RADIUS * HIT_RADIUS;
  const hitProbability = Math.min(1, (14 * hitArea) / sceneArea);
  const timeValue = SCORING.bank / TIMING.rivalEvery;
  let bestEv = -Infinity;
  let bestStreak = 0;
  for (let streak = 0; streak <= 14; streak += 1) {
    const reward = SCORING.carryBase + SCORING.streakBonus * (streak + 1);
    const missCost = TIMING.wrongTapCost * timeValue + SCORING.streakBonus * streak;
    const ev = hitProbability * reward - (1 - hitProbability) * missCost;
    if (ev > bestEv) {
      bestEv = ev;
      bestStreak = streak;
    }
  }
  return {
    hitProbability,
    timeValue,
    maxEv: bestEv,
    bestStreak,
    evAtZero: hitProbability * SCORING.carryBase
      - (1 - hitProbability) * TIMING.wrongTapCost * timeValue,
  };
}

export function validateAtlas(options = {}) {
  const plates = options.plates || Array.from({ length: PLATE_COUNT }, (_, i) => generatePlate(i));
  const failures = [];
  const fail = (message) => {
    if (failures.length < 40) failures.push(message);
  };

  const regionCounts = new Array(REGION_COUNT).fill(0);
  const kindCounts = new Map(KINDS.map((kind) => [kind.id, 0]));
  const signatures = new Map();
  const kindIds = new Set(KINDS.map((kind) => kind.id));
  const kindNames = new Set(KINDS.map((kind) => kind.name));
  const familyIds = new Set(FAMILIES.map((family) => family.id));

  let totalDiffs = 0;
  let globalMinSpacing = Infinity;
  let riddleLinks = 0;
  let boundsOk = true;

  for (let i = 0; i < plates.length; i += 1) {
    const plate = plates[i];
    const region = REGIONS[plate.regionIndex];
    if (region) regionCounts[plate.regionIndex] += 1;
    else fail(`plate ${i}: bad region index ${plate.regionIndex}`);

    if (plate.diffs.length !== 14) fail(`plate ${i}: ${plate.diffs.length} diffs`);
    totalDiffs += plate.diffs.length;

    const plateKindIds = new Set();
    const plateFamilies = new Set();
    for (const diff of plate.diffs) {
      const kind = KINDS.find((entry) => entry.id === diff.kindId);
      if (!kind) {
        fail(`plate ${i}: unknown kind ${diff.kindId}`);
        continue;
      }
      if (kind.family !== diff.family || kind.variantIndex !== diff.variantIndex) {
        fail(`plate ${i}: kind/family mismatch ${diff.kindId}`);
      }
      if (!diff.kindName || !diff.kindDesc) fail(`plate ${i}: unnamed diff ${diff.kindId}`);
      if (plateKindIds.has(diff.kindId)) fail(`plate ${i}: duplicate kind ${diff.kindId}`);
      if (plateFamilies.has(diff.family)) fail(`plate ${i}: duplicate family ${diff.family}`);
      plateKindIds.add(diff.kindId);
      plateFamilies.add(diff.family);
      kindCounts.set(diff.kindId, (kindCounts.get(diff.kindId) || 0) + 1);
      if (
        diff.x < SCENE_MARGIN || diff.x > SCENE.width - SCENE_MARGIN
        || diff.y < SCENE_MARGIN || diff.y > SCENE.height - SCENE_MARGIN
      ) {
        boundsOk = false;
        fail(`plate ${i}: diff out of bounds ${diff.family}`);
      }
    }
    if (plateKindIds.size !== 14) fail(`plate ${i}: ${plateKindIds.size} unique kinds`);
    if (plateFamilies.size !== 14) fail(`plate ${i}: ${plateFamilies.size} unique families`);

    const spacing = minPairDistance(plate);
    if (spacing < globalMinSpacing) globalMinSpacing = spacing;
    if (spacing < MIN_DIFF_SPACING) fail(`plate ${i}: spacing ${spacing.toFixed(2)}`);

    const signature = plateSignature(plate);
    const digest = sha256Hex(signature);
    if (signatures.has(digest)) fail(`plate ${i}: duplicate signature with plate ${signatures.get(digest)}`);
    else signatures.set(digest, i);

    const nextPlate = plates[(i + 1) % plates.length];
    if (nextPlate && chainIsValid(plate, nextPlate)) riddleLinks += 1;
    else fail(`plate ${i}: riddle chain broken`);
  }

  const coveredKinds = [...kindCounts.values()].filter((count) => count > 0).length;
  const minKindOccurrences = Math.min(...kindCounts.values());
  const maxKindOccurrences = Math.max(...kindCounts.values());
  const regionPlateCounts = regionCounts.slice();
  const expectedRegionCounts = REGIONS.map((region) => region.plates);
  const regionCountsMatch = regionPlateCounts.every((count, index) => count === expectedRegionCounts[index]);
  const blind = blindTapAnalysis();

  const checks = {
    plateCount: plates.length === 2880,
    diffCount: totalDiffs === 40320,
    perPlateDiffs: failures.every((message) => !message.includes(' diffs')),
    kindCount: KIND_COUNT === 154,
    familyCount: FAMILY_COUNT === 14 && FAMILIES.every((family) => family.kinds.length === VARIANTS_PER_FAMILY),
    regionCount: REGION_COUNT === 11 && regionCountsMatch,
    allKindsCovered: coveredKinds === KIND_COUNT,
    uniqueKindIds: kindIds.size === KIND_COUNT,
    uniqueKindNames: kindNames.size === KIND_COUNT,
    allFamiliesPerPlate: failures.every((message) => !message.includes('unique families')),
    everyDiffNamed: failures.every((message) => !message.includes('unnamed diff')),
    noDuplicateKindsInPlate: failures.every((message) => !message.includes('duplicate kind') && !message.includes('unique kinds')),
    noFillers: KINDS.every((kind) => kind.name.trim().length > 0 && kind.desc.trim().length > 0 && kind.mutation.includes(':')),
    spacing: globalMinSpacing >= MIN_DIFF_SPACING,
    bounds: boundsOk,
    uniquePlates: signatures.size === plates.length,
    riddleChain: riddleLinks === plates.length,
    blindTapNegativeEv: blind.maxEv < 0,
  };

  const ok = Object.values(checks).every(Boolean) && failures.length === 0;

  return {
    ok,
    checks,
    stats: {
      plateCount: plates.length,
      diffCount: totalDiffs,
      kindCount: KIND_COUNT,
      familyCount: FAMILY_COUNT,
      variantsPerFamily: VARIANTS_PER_FAMILY,
      regionCount: REGION_COUNT,
      regionPlateCounts,
      kindsCovered: coveredKinds,
      minKindOccurrences,
      maxKindOccurrences,
      uniqueSha256Signatures: signatures.size,
      minDiffSpacing: Number(globalMinSpacing.toFixed(2)),
      riddleChainLinks: riddleLinks,
      blindTapHitProbability: Number(blind.hitProbability.toFixed(5)),
      blindTapTimeValue: Number(blind.timeValue.toFixed(3)),
      blindTapEvAtZero: Number(blind.evAtZero.toFixed(3)),
      blindTapEvMax: Number(blind.maxEv.toFixed(3)),
      blindTapBestStreak: blind.bestStreak,
    },
    failures,
  };
}
