// Riddle text and the chain that links every plate to the next one.

export function makeRiddle(kind, nextRegion, nextPlateNumber) {
  return {
    targetKindId: kind.id,
    text: `${kind.desc} Seek the ${kind.name} before the bell.`,
    bridge: `Then climb toward ${nextRegion.name}.`,
    nextRegionId: nextRegion.id,
    nextRegionName: nextRegion.name,
    nextPlate: nextPlateNumber,
  };
}

export function riddleLine(riddle) {
  return `${riddle.text} ${riddle.bridge}`;
}

export function chainIsValid(plate, nextPlate) {
  const riddle = plate.riddle;
  return Boolean(
    riddle
      && riddle.targetKindId
      && plate.diffs.some((diff) => diff.kindId === riddle.targetKindId)
      && riddle.nextRegionId === nextPlate.regionId
      && riddle.nextRegionName === nextPlate.regionName
      && riddle.nextPlate === nextPlate.number
      && riddle.bridge.includes(nextPlate.regionName),
  );
}
