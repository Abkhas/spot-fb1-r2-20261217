// The eleven atlas wings. Ten wings hold 262 plates and the last holds 260:
// 10 * 262 + 260 = 2,880 plates, 40,320 differences.

export const REGIONS = [
  { id: 'emberwing', name: 'Emberwing Terrace', short: 'EMBER', plates: 262, color: '#f26b4e', light: '#ffd2a8', dark: '#9c332d', blurb: 'Coral roofs and kite winds over the first orchard shelf.' },
  { id: 'honeyfall', name: 'Honeyfall Steps', short: 'HONEY', plates: 262, color: '#f5b83d', light: '#fff0b8', dark: '#9a5d12', blurb: 'Golden terraces where the waterfalls run warm.' },
  { id: 'kitewind', name: 'Kitewind Reach', short: 'KITE', plates: 262, color: '#2bb3a6', light: '#c9f4e8', dark: '#0d5f66', blurb: 'Long breezes, bright sails and a hundred paper tails.' },
  { id: 'lanternroot', name: 'Lanternroot Isle', short: 'LANTERN', plates: 262, color: '#e85b7a', light: '#ffd3dc', dark: '#8f2947', blurb: 'Root bridges lit by strings of little suns.' },
  { id: 'peachglow', name: 'Peachglow Atrium', short: 'PEACH', plates: 262, color: '#ff8e6e', light: '#ffe0cf', dark: '#a8402f', blurb: 'A sheltered orchard bowl blushing at first light.' },
  { id: 'brassbell', name: 'Brassbell Shoal', short: 'BRASS', plates: 262, color: '#d99a2b', light: '#ffe6a3', dark: '#7d4c0c', blurb: 'Floating shoals that ring when the tide of cloud turns.' },
  { id: 'mistribbon', name: 'Mistribbon Gardens', short: 'MIST', plates: 262, color: '#6fb7d8', light: '#d9f2ff', dark: '#2d6686', blurb: 'Ribbons of mist braided between hanging gardens.' },
  { id: 'cinderplume', name: 'Cinderplume Crest', short: 'CINDER', plates: 262, color: '#b46ad6', light: '#efd4ff', dark: '#5d2c7a', blurb: 'Warm plum smoke and orchards on the high ridge.' },
  { id: 'dewglass', name: 'Dewglass Orchard', short: 'DEW', plates: 262, color: '#4fb7c7', light: '#d2f6f7', dark: '#1c6574', blurb: 'Clear fruit, glassy pools and bright morning edges.' },
  { id: 'saffron', name: 'Saffron Skyway', short: 'SAFFRON', plates: 262, color: '#f08a2e', light: '#ffe0b0', dark: '#95470e', blurb: 'A long golden stair of islands above the sunrise.' },
  { id: 'aurora', name: 'Aurora Crown', short: 'AURORA', plates: 260, color: '#7f7be8', light: '#dedcff', dark: '#3a378f', blurb: 'The top wing, where the sunrise bends into ribbons.' },
];

export const REGION_COUNT = REGIONS.length;

let cursor = 0;
for (const region of REGIONS) {
  region.start = cursor;
  region.end = cursor + region.plates - 1;
  cursor += region.plates;
}

export const PLATE_COUNT = cursor;

export function regionIndexForPlate(plateIndex) {
  const index = ((plateIndex % PLATE_COUNT) + PLATE_COUNT) % PLATE_COUNT;
  for (let i = 0; i < REGIONS.length; i += 1) {
    const region = REGIONS[i];
    if (index >= region.start && index <= region.end) return i;
  }
  return REGIONS.length - 1;
}

export function regionForPlate(plateIndex) {
  return REGIONS[regionIndexForPlate(plateIndex)];
}

export function localPlateIndex(plateIndex) {
  const region = regionForPlate(plateIndex);
  return ((plateIndex % PLATE_COUNT) + PLATE_COUNT) % PLATE_COUNT - region.start;
}

export function plateNumber(plateIndex) {
  return ((plateIndex % PLATE_COUNT) + PLATE_COUNT) % PLATE_COUNT + 1;
}

export function regionPlateLabel(plateIndex) {
  const region = regionForPlate(plateIndex);
  const local = localPlateIndex(plateIndex) + 1;
  return `${region.short} ${String(local).padStart(3, '0')}/${region.plates}`;
}
