// Flattened catalog of all 154 kinds and lookup helpers.

import { FAMILY_DATA, FAMILY_COUNT, VARIANTS_PER_FAMILY } from './kinds-data.js';

export { FAMILY_COUNT, VARIANTS_PER_FAMILY };

export const KINDS = [];
export const FAMILIES = [];

FAMILY_DATA.forEach((family, familyIndex) => {
  const familyEntry = {
    index: familyIndex,
    id: family.id,
    name: family.name,
    place: family.place,
    base: family.base,
    kinds: [],
  };
  family.variants.forEach((variant, variantIndex) => {
    const kind = {
      index: KINDS.length,
      id: `${family.id}.${String(variantIndex).padStart(2, '0')}`,
      family: family.id,
      familyIndex,
      familyName: family.name,
      place: family.place,
      base: family.base,
      variantIndex,
      variantId: variantIndex,
      name: variant.name,
      desc: variant.desc,
      mutation: `${family.id}:${variantIndex}`,
    };
    KINDS.push(kind);
    familyEntry.kinds.push(kind);
  });
  FAMILIES.push(familyEntry);
});

export const KIND_COUNT = KINDS.length;

export function kindByFamilyVariant(familyId, variantIndex) {
  const family = FAMILIES.find((entry) => entry.id === familyId);
  if (!family) throw new Error(`Unknown kind family: ${familyId}`);
  const kind = family.kinds[variantIndex];
  if (!kind) throw new Error(`Unknown variant ${variantIndex} for ${familyId}`);
  return kind;
}

export function kindById(id) {
  const kind = KINDS.find((entry) => entry.id === id);
  if (!kind) throw new Error(`Unknown kind id: ${id}`);
  return kind;
}

export function familyById(id) {
  const family = FAMILIES.find((entry) => entry.id === id);
  if (!family) throw new Error(`Unknown family id: ${id}`);
  return family;
}

export function kindsForFamily(familyId) {
  return familyById(familyId).kinds;
}

export function codexProgress(seenIds) {
  const seen = seenIds instanceof Set ? seenIds : new Set(seenIds || []);
  return {
    seen: KINDS.filter((kind) => seen.has(kind.id)).length,
    total: KIND_COUNT,
  };
}
