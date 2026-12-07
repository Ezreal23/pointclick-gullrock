// The Last Light of Gull Rock — shared constants: canvas, palette, layout.
// One job: every number the scene, the logic and the renderer agree on.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const FLOOR_TOP = 556;
export const WALK_Y = 580;
export const WALK_MIN_X = 120;
export const WALK_MAX_X = 1220;

// Dusk palette: cold storm blue outside, warm brass inside.
export const PALETTE = {
  wall: '#3a3f52',
  wallDark: '#2c3040',
  stone: '#4a5068',
  floor: '#5a4632',
  floorDark: '#463626',
  brass: '#c9973f',
  brassDark: '#8a6420',
  lampGlass: '#ffd98a',
  lampGlow: '#ffbf4d',
  sea: '#1d3a52',
  seaDark: '#122636',
  sky: '#2c3e57',
  rain: '#9db8d6',
  paper: '#e8dcc0',
  ink: '#3a2f22',
  red: '#b03a2e',
  scarf: '#e8b93a',
  navy: '#2e4057',
  cream: '#f2e8d5',
  amber: '#ffc857',
  panel: 'rgba(12, 14, 24, 0.82)',
  panelEdge: '#6b5a3a',
};

// Hotspot rectangles in scene coordinates. `verb` is the default action with
// nothing selected; `use` names what an inventory item can do here.
export const HOTSPOTS = [
  { id: 'door', label: 'Door', verb: 'Look', x: 24, y: 300, w: 80, h: 256 },
  { id: 'oilcan', label: 'Oil can', verb: 'Take', x: 180, y: 428, w: 70, h: 52 },
  { id: 'drawer', label: 'Drawer', verb: 'Open', x: 176, y: 506, w: 124, h: 48 },
  { id: 'window', label: 'Window', verb: 'Look', x: 400, y: 80, w: 220, h: 320 },
  { id: 'lamp', label: 'Great lamp', verb: 'Look', x: 632, y: 168, w: 116, h: 340 },
  { id: 'bram', label: 'Bram', verb: 'Talk', x: 800, y: 396, w: 84, h: 164 },
  { id: 'chart', label: 'Tide chart', verb: 'Look', x: 920, y: 128, w: 92, h: 124 },
  { id: 'logbook', label: 'Logbook', verb: 'Take', x: 1096, y: 128, w: 72, h: 44 },
  { id: 'crank', label: 'Crank', verb: 'Turn', x: 1060, y: 396, w: 160, h: 164 },
];

// Where Wren stands to work each hotspot.
export const STAND_X = {
  door: 150,
  oilcan: 235,
  drawer: 235,
  window: 510,
  lamp: 690,
  bram: 760,
  chart: 966,
  logbook: 1130,
  crank: 1100,
};

// Inventory items, in the order they are drawn in the strip.
export const ITEMS = {
  logbook: { name: 'Logbook', blurb: 'Three years of tides, in Bram\u2019s hand.' },
  oil: { name: 'Oil can', blurb: 'Lamp oil, cold-pressed. It smells of the sea.' },
  key: { name: 'Brass key', blurb: 'Worn smooth by forty years of hands.' },
};
