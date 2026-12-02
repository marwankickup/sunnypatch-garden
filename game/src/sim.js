// Sunnypatch Garden — garden simulation core.
//
// Pure state machine for the garden: crops, growth, moisture, orders,
// weather, seasons, festivals, shop and the per-frame tick. The renderer
// and input layers sit on top of this module; nothing here touches the
// DOM or the canvas. A game state is a plain object created by state.js
// and mutated in place by the functions below.

// ---------------------------------------------------------------------------
// Catalogue
// ---------------------------------------------------------------------------

export const CROPS = {
  lettuce: { name: 'Lettuce', growDays: 2, sell: 6, seedPrice: 3 },
  carrot: { name: 'Carrot', growDays: 3, sell: 9, seedPrice: 4 },
  tomato: { name: 'Tomato', growDays: 4, sell: 15, seedPrice: 6 },
  strawberry: { name: 'Strawberry', growDays: 4, sell: 19, seedPrice: 8 },
  sunflower: { name: 'Sunflower', growDays: 5, sell: 17, seedPrice: 7 },
  pumpkin: { name: 'Pumpkin', growDays: 6, sell: 28, seedPrice: 10 },
};

export const CROP_KEYS = ['lettuce', 'carrot', 'tomato', 'strawberry', 'sunflower', 'pumpkin'];

export const WEATHERS = ['sunny', 'cloudy', 'rain'];

export const SEASONS = [
  { name: 'Spring', mult: 1.25 },
  { name: 'Summer', mult: 1 },
  { name: 'Autumn', mult: 0.75 },
  { name: 'Winter', mult: 0.5 },
];

// A day lasts 60 seconds of play.
export const DAY_LENGTH = 60;

// Grid geometry in screen pixels (measured from the rendered board).
export const GRID = {
  x0: 16,
  y0: 108,
  cellW: 162,
  cellH: 154,
  plotW: 151,
  plotH: 141,
  cols: 6,
  rows: 3,
};

const MOISTURE_DRAIN = 0.003125; // per second on dry weather
const RAIN_GAIN = 0.01; // per second while it rains
const MESSAGE_TTL = 3.5;
const SPARKLE_DECAY = 0.3; // per second
const ORDER_BONUS = 12;

// Per-day tallies for the day summary. They live outside the state so a
// fresh summary object can be built at rollover; they reset every rollover.
let dayEarned = 0;
let dayHarvested = 0;

// ---------------------------------------------------------------------------
// Seasons and festivals
// ---------------------------------------------------------------------------

// Seasons run in 28-day cycles: 7 days each of Spring, Summer, Autumn, Winter.
export function seasonOf(day) {
  const slot = Math.floor(((day - 1) % 28) / 7);
  return SEASONS[slot];
}

export function seasonName(day) {
  return seasonOf(day).name;
}

export function seasonMult(day) {
  return seasonOf(day).mult;
}

// Every seventh day is a festival: sale prices double.
export function isFestival(day) {
  return day % 7 === 0;
}

export function festivalDay(day) {
  return isFestival(day);
}

// ---------------------------------------------------------------------------
// Prices
// ---------------------------------------------------------------------------

export function cropPrice(state, crop) {
  const base = CROPS[crop].sell;
  return isFestival(state.day) ? base * 2 : base;
}

export function salePrice(state, crop) {
  return cropPrice(state, crop);
}

export function sellPrice(state, crop) {
  return cropPrice(state, crop);
}

export function priceOf(state, crop) {
  return cropPrice(state, crop);
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export function say(state, text) {
  if (!state.messages) state.messages = [];
  state.messages.push({ text, ttl: MESSAGE_TTL });
}

export function announce(state, text) {
  say(state, text);
}

export function addMessage(state, text) {
  say(state, text);
}

// ---------------------------------------------------------------------------
// Plot helpers
// ---------------------------------------------------------------------------

export function isReady(plot) {
  return !!plot.crop && plot.growth >= 1;
}

export function ready(plot) {
  return isReady(plot);
}

// Growth gained per second for a planted plot on the given day.
export function growthRate(state, plot) {
  if (!plot.crop) return 0;
  if (plot.moisture <= 0) return 0;
  if (plot.weed) return 0;
  const speed = plot.fed ? 2 : 1;
  return (seasonMult(state.day) * speed) / (CROPS[plot.crop].growDays * DAY_LENGTH);
}

export function growthPerSecond(state, plot) {
  return growthRate(state, plot);
}

// Map a screen pixel to a plot coordinate, or null when the pixel falls
// on a gap, a margin, or outside the board entirely.
export function plotAt(x, y) {
  const col = Math.floor((x - GRID.x0) / GRID.cellW);
  const row = Math.floor((y - GRID.y0) / GRID.cellH);
  if (col < 0 || col >= GRID.cols) return null;
  if (row < 0 || row >= GRID.rows) return null;
  const insideX = x - GRID.x0 - col * GRID.cellW;
  const insideY = y - GRID.y0 - row * GRID.cellH;
  if (insideX < 0 || insideX >= GRID.plotW) return null;
  if (insideY < 0 || insideY >= GRID.plotH) return null;
  return { col, row };
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

function rollInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

export function makeOrder(state, day, excludeCrop) {
  const rng = state.rng || Math.random;
  const choices = CROP_KEYS.filter((key) => key !== excludeCrop);
  const crop = choices[Math.floor(rng() * choices.length)];
  return {
    crop,
    want: rollInt(rng, 2, 4),
    have: 0,
    day,
    done: false,
  };
}

export function newOrder(state, day, excludeCrop) {
  return makeOrder(state, day, excludeCrop);
}

// ---------------------------------------------------------------------------
// Weather
// ---------------------------------------------------------------------------

export function rollWeather(state) {
  const rng = state.rng || Math.random;
  return WEATHERS[Math.floor(rng() * WEATHERS.length)];
}

// ---------------------------------------------------------------------------
// Player actions — each takes the state and a plot object from state.plots.
// ---------------------------------------------------------------------------

export function plant(state, plot, crop) {
  const kind = crop || state.selectedSeed;
  if (!plot || plot.crop) return false;
  if (!kind || !CROPS[kind]) return false;
  if ((state.seeds[kind] || 0) <= 0) return false;
  state.seeds[kind] -= 1;
  plot.crop = kind;
  plot.growth = 0;
  plot.fed = false;
  say(state, CROPS[kind].name + ' planted.');
  return true;
}

export function plantCrop(state, plot, crop) {
  return plant(state, plot, crop);
}

export function sowSeed(state, plot, crop) {
  return plant(state, plot, crop);
}

export function water(state, plot) {
  if (!plot) return false;
  plot.moisture = 1;
  return true;
}

export function waterPlot(state, plot) {
  return water(state, plot);
}

export function harvest(state, plot) {
  if (!plot || !plot.crop || plot.growth < 1) return false;
  const kind = plot.crop;
  const price = cropPrice(state, kind);
  state.coins += price;
  state.earned += price;
  state.harvested += 1;
  dayEarned += price;
  dayHarvested += 1;
  // Orders are checked before the harvest line so the bonus message
  // appears first in the message feed.
  const order = (state.orders || []).find((o) => o.crop === kind && !o.done);
  if (order) {
    order.have += 1;
    if (order.have >= order.want) {
      order.done = true;
      state.coins += ORDER_BONUS;
      say(state, 'Order done! +' + ORDER_BONUS + ' coins bonus.');
    }
  }
  let line = 'Harvested a ' + CROPS[kind].name + ' (+' + price + ' coins).';
  if (isFestival(state.day)) line += ' 🎉 Festival price!';
  say(state, line);
  plot.crop = null;
  plot.growth = 0;
  plot.fed = false;
  plot.sparkle = 1;
  return true;
}

export function harvestPlot(state, plot) {
  return harvest(state, plot);
}

export function fertilize(state, plot) {
  if (!plot || !plot.crop || plot.fed) return false;
  if ((state.compost || 0) < 2) return false;
  state.compost -= 2;
  plot.fed = true;
  say(state, CROPS[plot.crop].name + ' fertilized — growing twice as fast!');
  return true;
}

export function fertilise(state, plot) {
  return fertilize(state, plot);
}

export function feed(state, plot) {
  return fertilize(state, plot);
}

export function feedPlot(state, plot) {
  return fertilize(state, plot);
}

// Trowel work: pull a weed first (it yields compost), otherwise shoo aphids.
export function tend(state, plot) {
  if (!plot) return false;
  if (plot.weed) {
    plot.weed = false;
    state.compost = (state.compost || 0) + 1;
    say(state, 'Weed pulled. +1 compost.');
    return true;
  }
  if (plot.aphid) {
    plot.aphid = false;
    say(state, 'Aphid shooed away.');
    return true;
  }
  return false;
}

export function tendPlot(state, plot) {
  return tend(state, plot);
}

export function pullWeed(state, plot) {
  if (!plot || !plot.weed) return false;
  plot.weed = false;
  state.compost = (state.compost || 0) + 1;
  say(state, 'Weed pulled. +1 compost.');
  return true;
}

export function removeWeed(state, plot) {
  return pullWeed(state, plot);
}

export function shooAphid(state, plot) {
  if (!plot || !plot.aphid) return false;
  plot.aphid = false;
  say(state, 'Aphid shooed away.');
  return true;
}

export function removeAphid(state, plot) {
  return shooAphid(state, plot);
}

// ---------------------------------------------------------------------------
// Shop
// ---------------------------------------------------------------------------

export function buySeed(state, crop) {
  if (!crop || !CROPS[crop]) return false;
  const price = CROPS[crop].seedPrice;
  if (state.coins < price) return false;
  state.coins -= price;
  state.seeds[crop] = (state.seeds[crop] || 0) + 1;
  say(state, 'Bought a ' + CROPS[crop].name + ' seed.');
  return true;
}

export function buy(state, crop) {
  return buySeed(state, crop);
}

// ---------------------------------------------------------------------------
// Day cycle
// ---------------------------------------------------------------------------

// Roll the day over: advance the calendar, shift the forecast in, open a
// fresh order for every completed one, and show the day summary.
export function endDay(state) {
  state.day += 1;
  state.dayTime = 0;
  state.weather = state.forecast[0];
  state.forecast = [state.forecast[1], state.forecast[2], rollWeather(state)];
  const other = state.orders[1] ? state.orders[1].crop : null;
  state.orders = (state.orders || []).map((order, index) => {
    if (!order.done) return order;
    const sibling = state.orders[1 - index] ? state.orders[1 - index].crop : other;
    return makeOrder(state, state.day, sibling);
  });
  state.summary = { earnedToday: dayEarned, harvestedToday: dayHarvested };
  dayEarned = 0;
  dayHarvested = 0;
  state.screen = 'summary';
}

// Dismiss the day summary and start the new day.
export function nextDay(state) {
  state.screen = 'play';
}

export function advanceDay(state) {
  endDay(state);
}

// ---------------------------------------------------------------------------
// Per-frame tick
// ---------------------------------------------------------------------------

export function step(state, dt) {
  const seconds = Math.min(dt, 0.25);
  // Message and sparkle timers always run.
  if (state.messages) {
    for (const message of state.messages) message.ttl -= seconds;
    state.messages = state.messages.filter((message) => message.ttl > 0);
  }
  for (const plot of state.plots) {
    if (plot.sparkle > 0) plot.sparkle = Math.max(0, plot.sparkle - SPARKLE_DECAY * seconds);
  }
  // Nothing grows or ages while the player is not on the field.
  if (state.screen !== 'play') return;
  state.dayTime += seconds;
  if (state.dayTime >= DAY_LENGTH) {
    endDay(state);
    return;
  }
  for (const plot of state.plots) {
    if (state.weather === 'rain') {
      plot.moisture = Math.min(1, plot.moisture + RAIN_GAIN * seconds);
    } else {
      plot.moisture = Math.max(0, plot.moisture - MOISTURE_DRAIN * seconds);
    }
    if (plot.crop && plot.growth < 1) {
      const before = plot.growth;
      plot.growth = Math.min(1, plot.growth + growthRate(state, plot) * seconds);
      if (before < 1 && plot.growth >= 1) {
        say(state, CROPS[plot.crop].name + ' is ready — click it to harvest!');
      }
    }
  }
}

export function tick(state, dt) {
  step(state, dt);
}

export function update(state, dt) {
  step(state, dt);
}
