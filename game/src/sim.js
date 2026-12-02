// The garden's rules: crops grow when watered, soil dries, the weather
// turns, weeds and aphids appear, compost becomes fertilizer, and each day
// ends with a summary.

import {
  COMPOST_PER_WEED, CROPS, CROP_KEYS, DAY_SECONDS, FERTILIZER_BOOST,
  FERTILIZER_COST, GRID, PEST, SEASONS, WEATHERS,
} from './config.js';
import { isFestival, newOrder, saleValue, say, seasonOf } from './state.js';
import { pick } from './rng.js';

/** Advance the garden by `dt` seconds of real play. */
export function step(garden, dt) {
  if (garden.screen !== 'play') return;
  garden.dayTime += dt;
  const season = SEASONS[seasonOf(garden.day).index];

  // Growth and drying happen on a per-day rate, scaled by the season.
  // A fertilized plot grows twice as fast until the day ends.
  const rate = (dt / DAY_SECONDS) * season.growth;
  for (const plot of garden.plots) {
    if (plot.sparkle > 0) plot.sparkle -= dt;
    if (!plot.crop) continue;
    const crop = CROPS[plot.crop];
    plot.moisture = Math.max(0, plot.moisture - (crop.waterNeed * rate) / crop.growDays);
    if (plot.moisture > 0.15 && !plot.weed) {
      const boost = plot.fed ? FERTILIZER_BOOST : 1;
      plot.growth = Math.min(1, plot.growth + (rate * boost) / crop.growDays);
    }
  }

  // Rain waters every plot a little; a storm also invites aphids.
  if (garden.weather === 'rain') {
    for (const plot of garden.plots) {
      plot.moisture = Math.min(1, plot.moisture + (dt / DAY_SECONDS) * 0.6);
    }
  }

  // Toasts fade.
  for (const message of garden.messages) message.ttl -= dt;
  garden.messages = garden.messages.filter((m) => m.ttl > 0);

  if (garden.dayTime >= DAY_SECONDS) endDay(garden);
}

/** Plant the selected seed in an empty plot. */
export function plant(garden, plot) {
  if (plot.crop) return;
  const seed = garden.selectedSeed;
  if (garden.seeds[seed] <= 0) {
    say(garden, `No ${CROPS[seed].name} seeds left — buy more at the shop (B).`);
    return;
  }
  garden.seeds[seed] -= 1;
  plot.crop = seed;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 0.4);
  say(garden, `${CROPS[seed].name} planted.`);
}

/** Pour the can on a plot: soil drinks it at once. */
export function water(garden, plot) {
  plot.moisture = 1;
  if (plot.weed) {
    plot.weed = false;
    garden.compost += COMPOST_PER_WEED;
    say(garden, 'Weeds washed away — +1 compost.');
  }
}

/** Spread fertilizer on a planted plot: it grows twice as fast today. */
export function fertilize(garden, plot) {
  if (!plot.crop) {
    say(garden, 'Fertilizer needs a planted crop.');
    return;
  }
  if (plot.fed) {
    say(garden, 'This plot is already fed today.');
    return;
  }
  if (garden.compost < FERTILIZER_COST) {
    say(garden, `Need ${FERTILIZER_COST} compost — pull weeds with the trowel.`);
    return;
  }
  garden.compost -= FERTILIZER_COST;
  plot.fed = true;
  say(garden, `${CROPS[plot.crop].name} fertilized — growing twice as fast!`);
}

/** Pick a ripe crop: coins in, orders filled, a sparkle left behind. */
export function harvest(garden, plot) {
  if (!plot.crop || plot.growth < 1) return;
  const value = saleValue(garden, plot);
  const crop = CROPS[plot.crop];
  garden.coins += value;
  garden.earned += value;
  garden.harvested += 1;
  garden.summary = garden.summary || { earnedToday: 0, harvestedToday: 0 };
  garden.summary.earnedToday += value;
  garden.summary.harvestedToday += 1;
  for (const order of garden.orders) {
    if (!order.done && order.crop === plot.crop) {
      order.have += 1;
      if (order.have >= order.want) {
        order.done = true;
        garden.coins += 12;
        garden.earned += 12;
        say(garden, 'Order done! +12 coins bonus.');
      }
    }
  }
  plot.crop = null;
  plot.growth = 0;
  plot.aphid = false;
  plot.fed = false;
  plot.sparkle = 1.2;
  const festival = isFestival(garden.day) ? ' 🎉 Festival price!' : '';
  say(garden, `Harvested a ${crop.name} (+${value} coins).${festival}`);
}

/** Clear a weed or shoo the aphids off a plot with the trowel. */
export function tend(garden, plot) {
  if (plot.weed) {
    plot.weed = false;
    garden.compost += COMPOST_PER_WEED;
    say(garden, `Weed pulled — +${COMPOST_PER_WEED} compost.`);
    return;
  }
  if (plot.aphid) {
    plot.aphid = false;
    say(garden, 'Aphids shooed away.');
  }
}

/** Buy one seed of a crop, if the purse allows. */
export function buySeed(garden, crop) {
  const price = CROPS[crop].seedCost;
  if (garden.coins < price) {
    say(garden, `Not enough coins for ${CROPS[crop].name} seeds.`);
    return;
  }
  garden.coins -= price;
  garden.seeds[crop] += 1;
  say(garden, `Bought a ${CROPS[crop].name} seed.`);
}

/** Roll the weather, the pests and the orders for a new day, then show the summary. */
export function endDay(garden) {
  const earned = garden.summary ? garden.summary.earnedToday : 0;
  const picked = garden.summary ? garden.summary.harvestedToday : 0;
  garden.summary = { earnedToday: earned, harvestedToday: picked };
  garden.day += 1;
  garden.dayTime = 0;
  // Tomorrow's weather is the first day of the forecast; roll a new third day.
  garden.weather = garden.forecast[0];
  garden.forecast = [garden.forecast[1], garden.forecast[2], pick(garden.rng, WEATHERS)];
  // Fertilizer only lasts the day it was spread.
  for (const plot of garden.plots) plot.fed = false;

  // A new day brings new troubles: weeds and aphids on random planted plots.
  const planted = garden.plots.filter((p) => p.crop);
  if (planted.length > 0) {
    if (garden.rng() < PEST.weedChancePerDay) {
      const plot = planted[Math.floor(garden.rng() * planted.length)];
      plot.weed = true;
    }
    if (garden.rng() < PEST.aphidChancePerDay || garden.weather === 'storm') {
      const plot = planted[Math.floor(garden.rng() * planted.length)];
      plot.aphid = true;
    }
  }
  // Stale orders leave; fresh ones arrive.
  garden.orders = garden.orders.filter((o) => !o.done);
  while (garden.orders.length < 2) garden.orders.push(newOrder(garden.rng, garden.day));
  garden.screen = 'summary';
}

/** Start the next day after the summary. */
export function nextDay(garden) {
  garden.summary = { earnedToday: 0, harvestedToday: 0 };
  garden.screen = 'play';
}

/** The plot under a point in garden coordinates, or null. */
export function plotAt(x, y) {
  const col = Math.floor((x - GRID.x) / (GRID.plotW + GRID.gapX));
  const row = Math.floor((y - GRID.y) / (GRID.plotH + GRID.gapY));
  if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
  const px = GRID.x + col * (GRID.plotW + GRID.gapX);
  const py = GRID.y + row * (GRID.plotH + GRID.gapY);
  if (x > px + GRID.plotW || y > py + GRID.plotH) return null;
  return { col, row };
}
