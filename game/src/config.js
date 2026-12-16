// Fixed geometry, timing, scoring and palette for THE SUNRISE ORCHARD ATLAS.
// All drawing uses the 1024x640 view space and the 720x480 scene space.

export const VIEW = { width: 1024, height: 640 };
export const SCENE = { width: 720, height: 480 };

export const LAYOUT = {
  header: { x: 0, y: 0, w: 1024, h: 92 },
  leftPanel: { x: 16, y: 96, w: 486, h: 324 },
  rightPanel: { x: 522, y: 96, w: 486, h: 324 },
  riddle: { x: 16, y: 424, w: 992, h: 20 },
  decision: { x: 16, y: 448, w: 604, h: 140 },
  keeper: { x: 632, y: 448, w: 376, h: 140 },
  footer: { x: 0, y: 594, w: 1024, h: 44 },
};

export const TIMING = {
  startSeconds: 95,
  rivalEvery: 18,
  uvCost: 10,
  uvReveal: 4.5,
  hintCost: 15,
  wrongTapCost: 5,
  flashSeconds: 0.45,
  plateClearSeconds: 1.8,
};

export const SCORING = {
  bank: 100,
  carryBase: 100,
  streakBonus: 25,
};

export const HIT_RADIUS = 24;
export const MIN_DIFF_SPACING = 50;
export const SCENE_MARGIN = 22;

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

export const PALETTE = {
  ink: '#351d2b',
  inkSoft: '#5d3a45',
  cream: '#fff6dc',
  creamDeep: '#ffe7b4',
  paper: '#fffaf0',
  coral: '#f26b4e',
  coralDeep: '#c73e35',
  gold: '#f5b83d',
  goldDeep: '#b86b16',
  teal: '#1f9c98',
  tealDeep: '#0e6670',
  plum: '#4b2440',
  plumDeep: '#2c1628',
  rose: '#e85b7a',
  sky: '#ffb56b',
  mint: '#8fd6a8',
  leaf: '#3f9d58',
  leafDeep: '#1f6b45',
  white: '#ffffff',
  shadow: 'rgba(53, 29, 43, 0.24)',
  glass: 'rgba(255, 250, 240, 0.92)',
  glassDark: 'rgba(44, 22, 40, 0.88)',
  ring: '#fff1a8',
  ringHot: '#ff5a4d',
  uv: '#c98cff',
  good: '#39b97a',
  bad: '#e24b4b',
  muted: '#8a6b6f',
};

export const SHOT_NAMES = ['cover', 'hunt', 'codex', 'atlas', 'bell'];
