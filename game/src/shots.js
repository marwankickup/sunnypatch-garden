// Sunnypatch Garden — staged screenshot scenes.
//
// When the page loads with ?shot=<name>, this module dresses the garden
// into one of four fixed tableaus (a busy mid-spring day, the seed shop,
// a Festival Day harvest, the season calendar) and raises
// window.__shotReady so the screenshot driver knows the frame is set.
// Without a ?shot= parameter it does nothing and the game starts fresh.
//
// Every scene is a plain data table, applied onto the live state object:
// [crop, growth, moisture, weed, aphid, fed, sparkle] per plot, eighteen
// plots in row-major order. Crops are numbered: 0 lettuce, 1 carrot,
// 2 tomato, 3 strawberry, 4 sunflower, 5 pumpkin.

const CROP_NAMES = ['lettuce', 'carrot', 'tomato', 'strawberry', 'sunflower', 'pumpkin'];

const SCENES = {
  cover: {
    day: 5, weather: 'sunny', forecast: ['cloudy', 'rain', 'sunny'],
    coins: 94, compost: 3, harvested: 14, earned: 151,
    tool: 'can', seed: 'lettuce', dayTime: 34,
    shop: false, calendar: false,
    orders: [[2, 4, 2, false, 5], [5, 2, 0, false, 5]],
    message: 'Tomato is ready \u2014 click it to harvest!',
    plots: [
      [[5, 0.3, 0.85, 0, 0, 0, 0], [0, 0.9, 0.6, 0, 0, 0, 0], [1, 0.2, 0.95, 0, 0, 0, 0], [2, 1, 0.5, 0, 0, 1, 0], [4, 0.6, 0.75, 0, 0, 0, 0], [3, 0.75, 0.65, 0, 0, 0, 0]],
      [[1, 1, 0.45, 0, 0, 0, 0], [2, 0.5, 0.7, 0, 0, 0, 0], [0, 0.15, 0.9, 0, 0, 0, 0], [5, 1, 0.5, 0, 0, 0, 0], [3, 0.35, 0.85, 0, 1, 0, 0], [4, 0.95, 0.6, 0, 0, 0, 0]],
      [[0, 0.6, 0.55, 0, 0, 0, 0], [4, 1, 0.5, 1, 0, 0, 0], [2, 0.85, 0.6, 0, 0, 0, 0], [1, 0.45, 0.8, 0, 0, 0, 0], [5, 0.2, 0.9, 0, 0, 0, 0], [3, 1, 0.5, 0, 0, 0, 0]],
    ],
  },
  shop: {
    day: 5, weather: 'sunny', forecast: ['cloudy', 'rain', 'sunny'],
    coins: 78, compost: 3, harvested: 14, earned: 151,
    tool: 'can', seed: 'lettuce', dayTime: 34,
    shop: true, calendar: false,
    orders: [[2, 4, 2, false, 5], [5, 2, 0, false, 5]],
    message: 'Tomato is ready \u2014 click it to harvest!',
    plots: [
      [[5, 0.3, 0.85, 0, 0, 0, 0], [0, 0.9, 0.6, 0, 0, 0, 0], [1, 0.2, 0.95, 0, 0, 0, 0], [2, 1, 0.5, 0, 0, 1, 0], [4, 0.6, 0.75, 0, 0, 0, 0], [3, 0.75, 0.65, 0, 0, 0, 0]],
      [[1, 1, 0.45, 0, 0, 0, 0], [2, 0.5, 0.7, 0, 0, 0, 0], [0, 0.15, 0.9, 0, 0, 0, 0], [5, 1, 0.5, 0, 0, 0, 0], [3, 0.35, 0.85, 0, 1, 0, 0], [4, 0.95, 0.6, 0, 0, 0, 0]],
      [[0, 0.6, 0.55, 0, 0, 0, 0], [4, 1, 0.5, 1, 0, 0, 0], [2, 0.85, 0.6, 0, 0, 0, 0], [1, 0.45, 0.8, 0, 0, 0, 0], [5, 0.2, 0.9, 0, 0, 0, 0], [3, 1, 0.5, 0, 0, 0, 0]],
    ],
  },
  harvest: {
    day: 7, weather: 'cloudy', forecast: ['rain', 'sunny', 'sunny'],
    coins: 148, compost: 4, harvested: 23, earned: 271,
    tool: 'seed:tomato', seed: 'tomato', dayTime: 44,
    shop: false, calendar: false,
    orders: [[2, 4, 4, true, 7], [5, 2, 1, false, 7]],
    message: 'Harvested a Pumpkin (+56 coins). \u{1F389} Festival price!',
    plots: [
      [[0, 1, 0.5, 0, 0, 0, 1], [5, 1, 0.5, 0, 0, 0, 0], [2, 1, 0.45, 0, 0, 0, 0], [3, 1, 0.5, 0, 0, 0, 0], [4, 0.9, 0.55, 0, 0, 0, 0], [1, 1, 0.4, 0, 0, 0, 0]],
      [[2, 0.95, 0.6, 0, 0, 0, 0], [1, 1, 0.4, 0, 0, 0, 0], [5, 1, 0.5, 0, 0, 0, 0], [0, 0.7, 0.7, 0, 0, 0, 0], [2, 1, 0.45, 0, 0, 0, 0], [4, 1, 0.5, 0, 0, 0, 0]],
      [[5, 0.6, 0.65, 0, 0, 0, 0], [3, 1, 0.5, 0, 0, 0, 0], [1, 0.35, 0.8, 0, 0, 0, 0], [4, 1, 0.5, 0, 0, 0, 0], [2, 0.25, 0.9, 0, 0, 0, 0], [0, 1, 0.5, 0, 0, 0, 0]],
    ],
  },
  season: {
    day: 21, weather: 'cloudy', forecast: ['sunny', 'rain', 'cloudy'],
    coins: 118, compost: 2, harvested: 37, earned: 342,
    tool: 'can', seed: 'lettuce', dayTime: 26,
    shop: false, calendar: true,
    orders: [[5, 3, 1, false, 21], [1, 4, 3, false, 21]],
    message: null,
    plots: [
      [[5, 1, 0.5, 0, 0, 0, 0], [5, 0.9, 0.55, 0, 0, 0, 0], [5, 1, 0.45, 0, 0, 0, 0], [4, 0.8, 0.6, 0, 0, 0, 0], [1, 1, 0.4, 0, 0, 0, 0], [0, 0.5, 0.7, 0, 0, 0, 0]],
      [[2, 0.7, 0.6, 0, 0, 0, 0], [5, 1, 0.5, 0, 0, 0, 0], [3, 0.85, 0.55, 0, 0, 0, 0], [5, 0.6, 0.65, 0, 0, 0, 0], [1, 0.4, 0.8, 0, 0, 0, 0], [4, 1, 0.5, 0, 0, 0, 0]],
      [[0, 0.9, 0.55, 0, 0, 0, 0], [2, 1, 0.45, 0, 0, 0, 0], [5, 0.75, 0.6, 0, 0, 0, 0], [1, 1, 0.4, 0, 0, 0, 0], [3, 0.3, 0.85, 0, 0, 0, 0], [4, 0.9, 0.55, 0, 0, 0, 0]],
    ],
  },
};

function dressPlot(entry, col, row) {
  const [crop, growth, moisture, weed, aphid, fed, sparkle] = entry;
  return {
    col, row,
    crop: CROP_NAMES[crop],
    growth, moisture,
    weed: weed === 1,
    aphid: aphid === 1,
    fed: fed === 1,
    sparkle,
  };
}

function dressState(state, scene) {
  state.day = scene.day;
  state.dayTime = scene.dayTime;
  state.weather = scene.weather;
  state.forecast = scene.forecast.slice();
  state.coins = scene.coins;
  state.compost = scene.compost;
  state.harvested = scene.harvested;
  state.earned = scene.earned;
  state.best = 0;
  state.tool = scene.tool;
  state.selectedSeed = scene.seed;
  state.shopOpen = scene.shop;
  state.calendarOpen = scene.calendar;
  state.summary = null;
  state.screen = 'play';
  state.seeds = { lettuce: 3, carrot: 3, tomato: 3, strawberry: 3, sunflower: 3, pumpkin: 3 };
  state.orders = scene.orders.map(([crop, want, have, done, day]) => ({
    crop: CROP_NAMES[crop], want, have, done, day,
  }));
  state.messages = scene.message ? [{ text: scene.message, ttl: 3.5 }] : [];
  const rows = scene.plots;
  state.plots = [];
  for (let row = 0; row < rows.length; row++) {
    for (let col = 0; col < rows[row].length; col++) {
      state.plots.push(dressPlot(rows[row][col], col, row));
    }
  }
}

function shotNameFromUrl() {
  try {
    return new URLSearchParams(window.location.search).get('shot');
  } catch (error) {
    return null;
  }
}

// Stage one scene onto the live state. Called with the state object, or
// with a scene name (then the state is read off window.__garden).
export function stageShot(stateOrName, maybeName) {
  let state = null;
  let name = null;
  if (typeof stateOrName === 'string') {
    name = stateOrName;
    state = typeof window !== 'undefined' ? window.__garden : null;
  } else {
    state = stateOrName || (typeof window !== 'undefined' ? window.__garden : null);
    name = maybeName || shotNameFromUrl();
  }
  if (!state || !name || !SCENES[name]) return false;
  dressState(state, SCENES[name]);
  if (typeof window !== 'undefined') window.__shotReady = true;
  return true;
}
export function applyShot(stateOrName, maybeName) {
  return stageShot(stateOrName, maybeName);
}
export function runShot(stateOrName, maybeName) {
  return stageShot(stateOrName, maybeName);
}
export function setupShot(stateOrName, maybeName) {
  return stageShot(stateOrName, maybeName);
}
export function stageScene(stateOrName, maybeName) {
  return stageShot(stateOrName, maybeName);
}
export function applyScene(stateOrName, maybeName) {
  return stageShot(stateOrName, maybeName);
}

// If the game never calls us, stage on our own once the state exists: the
// main module creates it right after its imports evaluate, so a deferred
// pass catches it. Staging twice is harmless — it writes the same values.
if (typeof window !== 'undefined' && typeof queueMicrotask === 'function') {
  queueMicrotask(() => {
    if (shotNameFromUrl()) stageShot(window.__garden);
  });
}
