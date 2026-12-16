// Seeded generator for one plate: 14 families, 14 named kinds, 14 hit positions.
// The same plateIndex always produces the same plate.

import { createRandom, hash32 } from './random.js';
import { FAMILIES, kindByFamilyVariant, kindById } from './kinds.js';
import {
  PLATE_COUNT,
  localPlateIndex,
  plateNumber,
  regionForPlate,
  regionIndexForPlate,
} from './atlas-regions.js';
import { SLOTS } from './plate-slots.js';
import { makeRiddle } from './riddles.js';
import { HIT_RADIUS, MIN_DIFF_SPACING } from './config.js';

const FAMILY_INDEX = new Map(FAMILIES.map((family) => [family.id, family.index]));

export function generatePlate(plateIndex) {
  const index = ((plateIndex % PLATE_COUNT) + PLATE_COUNT) % PLATE_COUNT;
  const regionIndex = regionIndexForPlate(index);
  const region = regionForPlate(index);
  const localIndex = localPlateIndex(index);
  const number = plateNumber(index);
  const seed = hash32(0x5eed1234, index, regionIndex);
  const rng = createRandom(seed);

  const diffs = SLOTS.map((slot, slotIndex) => {
    const familyIndex = FAMILY_INDEX.get(slot.family);
    const variantIndex = (index * ((familyIndex % 10) + 1) + familyIndex * 4 + regionIndex) % 11;
    const kind = kindByFamilyVariant(slot.family, variantIndex);
    const jitterX = (rng() * 2 - 1) * slot.jitter;
    const jitterY = (rng() * 2 - 1) * slot.jitter;
    const x = Math.round((slot.x + jitterX) * 10) / 10;
    const y = Math.round((slot.y + jitterY) * 10) / 10;
    const mutationSide = rng() < 0.5 ? 'left' : 'right';
    return {
      slotIndex,
      family: slot.family,
      familyIndex,
      variantIndex,
      kindId: kind.id,
      kindName: kind.name,
      kindDesc: kind.desc,
      x,
      y,
      r: HIT_RADIUS,
      mutationSide,
    };
  });

  const targetIndex = Math.floor(rng() * diffs.length) % diffs.length;
  const targetKind = kindById(diffs[targetIndex].kindId);
  const nextIndex = (index + 1) % PLATE_COUNT;
  const nextRegion = regionForPlate(nextIndex);
  const nextNumber = plateNumber(nextIndex);
  const riddle = makeRiddle(targetKind, nextRegion, nextNumber);

  return {
    index,
    number,
    regionId: region.id,
    regionName: region.name,
    regionShort: region.short,
    regionIndex,
    localIndex,
    seed,
    diffs,
    riddle,
    targetSlotIndex: targetIndex,
  };
}

export function plateSignature(plate) {
  return plate.diffs
    .map((diff) => `${diff.family}:${diff.variantIndex}:${diff.mutationSide}@${diff.x.toFixed(1)},${diff.y.toFixed(1)}`)
    .join('|');
}

export function diffByFamily(plate, family) {
  return plate.diffs.find((diff) => diff.family === family) || null;
}

export function diffMap(plate) {
  const map = {};
  for (const diff of plate.diffs) map[diff.family] = diff;
  return map;
}

export function minPairDistance(plate) {
  let best = Infinity;
  for (let i = 0; i < plate.diffs.length; i += 1) {
    for (let j = i + 1; j < plate.diffs.length; j += 1) {
      const a = plate.diffs[i];
      const b = plate.diffs[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance < best) best = distance;
    }
  }
  return best;
}

export function plateMeetsSpacing(plate) {
  return minPairDistance(plate) >= MIN_DIFF_SPACING;
}
