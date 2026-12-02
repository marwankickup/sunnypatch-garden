// Sunnypatch Garden — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// fit the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** One garden day lasts this long in real seconds. */
export const DAY_SECONDS = 60;

/** Days in each season; the year cycles Spring, Summer, Autumn, Winter. */
export const SEASON_DAYS = 7;
export const SEASONS = [
  { name: 'Spring', growth: 1.25, sky: '#9fdcec', grass: '#86c957', soil: '#8a5a33' },
  { name: 'Summer', growth: 1.0, sky: '#7ec8f5', grass: '#62b43e', soil: '#7d4f2c' },
  { name: 'Autumn', growth: 0.75, sky: '#f2bd7d', grass: '#c78d3a', soil: '#6e4526' },
  { name: 'Winter', growth: 0.5, sky: '#dde8f0', grass: '#9fb08d', soil: '#5d3d22' },
];

/** The last day of every season is Festival Day: every sale pays double. */
export const FESTIVAL_DAY = 7;

/** The garden bed grid: 6 columns by 3 rows of plots, left of the side rail. */
export const GRID = {
  cols: 6,
  rows: 3,
  x: 16,
  y: 108,
  plotW: 150,
  plotH: 140,
  gapX: 12,
  gapY: 14,
};

/** The right-hand rail: market orders, the weather forecast, the compost bin. */
export const RAIL = { x: 992, width: 272 };

/**
 * Crops. growDays is in garden days at growth 1.0; waterNeed is how much
 * moisture a plot loses per day while the crop grows; value is the coins one
 * harvest pays (doubled on Festival Day).
 */
export const CROPS = {
  lettuce:    { name: 'Lettuce',    key: '1', seedCost: 3,  growDays: 2, waterNeed: 0.30, value: 6,  colour: '#69c24a', fruit: '#8fe06a' },
  carrot:     { name: 'Carrot',     key: '2', seedCost: 4,  growDays: 3, waterNeed: 0.35, value: 9,  colour: '#e8862e', fruit: '#f5a623' },
  tomato:     { name: 'Tomato',     key: '3', seedCost: 6,  growDays: 4, waterNeed: 0.45, value: 15, colour: '#d9382b', fruit: '#ef4b3f' },
  strawberry: { name: 'Strawberry', key: '4', seedCost: 8,  growDays: 4, waterNeed: 0.45, value: 19, colour: '#e83a6b', fruit: '#ff5c8a' },
  sunflower:  { name: 'Sunflower',  key: '5', seedCost: 7,  growDays: 5, waterNeed: 0.40, value: 17, colour: '#f2c230', fruit: '#ffd94d' },
  pumpkin:    { name: 'Pumpkin',    key: '6', seedCost: 10, growDays: 6, waterNeed: 0.55, value: 28, colour: '#e07b1f', fruit: '#f08c1e' },
};
export const CROP_KEYS = Object.keys(CROPS);

/** Market orders pay this bonus on top of the crops' own value. */
export const ORDER_BONUS = 12;

/** Compost: pulling a weed fills the bin; fertilizer feeds one plot. */
export const COMPOST_PER_WEED = 1;
export const FERTILIZER_COST = 2;
export const FERTILIZER_BOOST = 2;

/** Weeds and aphids: how often they appear, and what they cost if ignored. */
export const PEST = {
  weedChancePerDay: 0.22,
  aphidChancePerDay: 0.18,
  aphidYieldLoss: 0.5,
};

/** Weather for a day: rain waters every plot, storm brings pests, sun is plain. */
export const WEATHERS = ['sunny', 'cloudy', 'rain', 'storm'];

export const PALETTE = {
  panel: '#2c2417',
  panelEdge: '#4a3a22',
  text: '#fdf6e3',
  muted: '#cbb98a',
  gold: '#f2c230',
  water: '#4db2e8',
  leaf: '#3f8f2f',
  heart: '#ef6a7a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
