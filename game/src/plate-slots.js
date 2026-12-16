// The 14 feature anchors in the 720x480 scene. Base spacing is at least 67px,
// and jitter stays within +/-6px, so every plate keeps >= 50px between hits.

export const SLOTS = [
  { family: 'sun', x: 118, y: 78, jitter: 6 },
  { family: 'cloud', x: 330, y: 70, jitter: 6 },
  { family: 'kite', x: 612, y: 96, jitter: 6 },
  { family: 'birds', x: 470, y: 142, jitter: 6 },
  { family: 'distant', x: 78, y: 188, jitter: 6 },
  { family: 'mainisle', x: 360, y: 300, jitter: 6 },
  { family: 'tree', x: 232, y: 318, jitter: 6 },
  { family: 'fruit', x: 132, y: 404, jitter: 6 },
  { family: 'cottage', x: 566, y: 338, jitter: 6 },
  { family: 'lantern', x: 520, y: 188, jitter: 6 },
  { family: 'bridge', x: 444, y: 390, jitter: 6 },
  { family: 'boat', x: 648, y: 246, jitter: 6 },
  { family: 'crate', x: 620, y: 420, jitter: 6 },
  { family: 'sign', x: 60, y: 330, jitter: 6 },
];

export const SLOT_COUNT = SLOTS.length;
