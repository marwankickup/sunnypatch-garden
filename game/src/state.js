// The garden's whole state: plots, coins, seeds, the calendar, the weather
// forecast, the market orders, the compost bin, and what the player holds.

import { CROPS, CROP_KEYS, GRID, SEASON_DAYS, WEATHERS, FESTIVAL_DAY } from './config.js';
import { makeRng, pick } from './rng.js';

/** A plot of soil: empty, or holding one crop at a growth stage. */
export function emptyPlot(col, row) {
  return {
    col, row,
    crop: null,        // crop key, or null when bare soil
    growth: 0,         // 0..1, 1 is ready to harvest
    moisture: 0.5,     // 0..1, crops only grow while this is above 0.15
    weed: false,
    aphid: false,
    fed: false,        // fertilized: grows twice as fast until the day ends
    sparkle: 0,        // seconds left of the harvest sparkle
  };
}

/** A fresh garden: 18 plots, a starter purse and a few seeds of each kind. */
export function createGarden(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) plots.push(emptyPlot(col, row));
  }
  const seeds = {};
  for (const key of CROP_KEYS) seeds[key] = 3;
  const garden = {
    seed,
    rng,
    plots,
    coins: 40,
    seeds,
    compost: 0,            // weeds pulled; 2 buys one dose of fertilizer
    day: 1,
    dayTime: 0,            // seconds into the current day
    weather: 'sunny',
    forecast: [pick(rng, WEATHERS), pick(rng, WEATHERS), pick(rng, WEATHERS)],
    orders: [newOrder(rng, 1), newOrder(rng, 1)],
    harvested: 0,
    earned: 0,
    tool: 'can',           // 'can' | 'trowel' | 'feed' | 'seed:<crop>'
    selectedSeed: 'lettuce',
    shopOpen: false,
    calendarOpen: false,
    messages: [],          // { text, ttl } toasts
    screen: 'title',       // 'title' | 'play' | 'summary'
    summary: null,         // { earnedToday, harvestedToday } at day end
    best: 0,
  };
  return garden;
}

/** A market order: harvest this many of a crop before its day runs out. */
export function newOrder(rng, day) {
  const crop = pick(rng, CROP_KEYS);
  return {
    crop,
    want: 2 + Math.floor(rng() * 3),
    have: 0,
    day,
    done: false,
  };
}

/** The season index (0..3) and the day inside it (1..7) for a garden day. */
export function seasonOf(day) {
  const index = Math.floor((day - 1) / SEASON_DAYS) % 4;
  return { index, dayInSeason: ((day - 1) % SEASON_DAYS) + 1 };
}

/** True on the last day of a season: the Harvest Festival doubles all sales. */
export function isFestival(day) {
  return seasonOf(day).dayInSeason === FESTIVAL_DAY;
}

/** How many plots currently hold a crop of the given kind. */
export function countCrop(garden, crop) {
  let n = 0;
  for (const plot of garden.plots) if (plot.crop === crop) n += 1;
  return n;
}

/** Coins a harvest of this plot pays: aphids halve it, the festival doubles it. */
export function saleValue(garden, plot) {
  const crop = CROPS[plot.crop];
  if (!crop) return 0;
  let value = crop.value;
  if (plot.aphid) value = Math.floor(value * 0.5);
  if (isFestival(garden.day)) value *= 2;
  return value;
}

/** Push a toast message that fades after a few seconds. */
export function say(garden, text) {
  garden.messages.push({ text, ttl: 3.5 });
  if (garden.messages.length > 3) garden.messages.shift();
}
