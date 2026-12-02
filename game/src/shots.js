// The screenshot scenes behind ?shot=garden|shop|harvest|season. Each one
// sets the garden to a fixed, deterministic state and returns the mouse
// position to draw, so the frame is what real play looks like and the same
// seed always gives the same frame.

import { CROPS } from './config.js';
import { say } from './state.js';

/** Plant a crop at a stage in a plot: growth 0..1, moisture 0..1. */
function setPlot(garden, col, row, crop, growth, moisture) {
  const plot = garden.plots[row * 6 + col];
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
  return plot;
}

/** The cover: a mid-game garden with crops at several stages and the can in hand. */
function stageGarden(garden) {
  garden.screen = 'play';
  garden.day = 5;
  garden.dayTime = 34;
  garden.weather = 'sunny';
  garden.forecast = ['cloudy', 'rain', 'sunny'];
  garden.coins = 94;
  garden.compost = 3;
  garden.harvested = 14;
  garden.earned = 151;
  garden.tool = 'can';
  setPlot(garden, 0, 0, 'pumpkin', 0.3, 0.85);
  setPlot(garden, 1, 0, 'lettuce', 0.9, 0.6);
  setPlot(garden, 2, 0, 'carrot', 0.2, 0.95);
  setPlot(garden, 3, 0, 'tomato', 1, 0.5);
  setPlot(garden, 4, 0, 'sunflower', 0.6, 0.75);
  setPlot(garden, 5, 0, 'strawberry', 0.75, 0.65);
  setPlot(garden, 0, 1, 'carrot', 1, 0.45);
  setPlot(garden, 1, 1, 'tomato', 0.5, 0.7);
  setPlot(garden, 2, 1, 'lettuce', 0.15, 0.9);
  setPlot(garden, 3, 1, 'pumpkin', 1, 0.5);
  setPlot(garden, 4, 1, 'strawberry', 0.35, 0.85);
  setPlot(garden, 5, 1, 'sunflower', 0.95, 0.6);
  setPlot(garden, 0, 2, 'lettuce', 0.6, 0.55);
  setPlot(garden, 1, 2, 'sunflower', 1, 0.5);
  setPlot(garden, 2, 2, 'tomato', 0.85, 0.6);
  setPlot(garden, 3, 2, 'carrot', 0.45, 0.8);
  setPlot(garden, 4, 2, 'pumpkin', 0.2, 0.9);
  setPlot(garden, 5, 2, 'strawberry', 1, 0.5);
  garden.plots[2 * 6 + 1].weed = true;
  garden.plots[1 * 6 + 4].aphid = true;
  garden.plots[0 * 6 + 3].fed = true;
  garden.orders = [
    { crop: 'tomato', want: 4, have: 2, day: 5, done: false },
    { crop: 'pumpkin', want: 2, have: 0, day: 5, done: false },
  ];
  say(garden, 'Tomato is ready — click it to harvest!');
  return { x: 700, y: 300 };
}

/** The shop open over the garden, with a healthy purse. */
function stageShop(garden) {
  stageGarden(garden);
  garden.coins = 78;
  garden.shopOpen = true;
  return { x: 640, y: 360 };
}

/** Harvest time: ripe crops everywhere, a sparkle, and a full purse. */
function stageHarvest(garden) {
  garden.screen = 'play';
  garden.day = 7;
  garden.dayTime = 44;
  garden.weather = 'cloudy';
  garden.forecast = ['rain', 'sunny', 'sunny'];
  garden.coins = 148;
  garden.compost = 4;
  garden.harvested = 23;
  garden.earned = 271;
  garden.tool = 'seed:tomato';
  garden.selectedSeed = 'tomato';
  setPlot(garden, 0, 0, 'lettuce', 1, 0.5);
  setPlot(garden, 1, 0, 'pumpkin', 1, 0.5);
  setPlot(garden, 2, 0, 'tomato', 1, 0.45);
  setPlot(garden, 3, 0, 'strawberry', 1, 0.5);
  setPlot(garden, 4, 0, 'sunflower', 0.9, 0.55);
  setPlot(garden, 5, 0, 'carrot', 1, 0.4);
  setPlot(garden, 0, 1, 'tomato', 0.95, 0.6);
  setPlot(garden, 1, 1, 'carrot', 1, 0.4);
  setPlot(garden, 2, 1, 'pumpkin', 1, 0.5);
  setPlot(garden, 3, 1, 'lettuce', 0.7, 0.7);
  setPlot(garden, 4, 1, 'tomato', 1, 0.45);
  setPlot(garden, 5, 1, 'sunflower', 1, 0.5);
  setPlot(garden, 0, 2, 'pumpkin', 0.6, 0.65);
  setPlot(garden, 1, 2, 'strawberry', 1, 0.5);
  setPlot(garden, 2, 2, 'carrot', 0.35, 0.8);
  setPlot(garden, 3, 2, 'sunflower', 1, 0.5);
  setPlot(garden, 4, 2, 'tomato', 0.25, 0.9);
  setPlot(garden, 5, 2, 'lettuce', 1, 0.5);
  garden.plots[0].sparkle = 1;
  garden.orders = [
    { crop: 'tomato', want: 4, have: 4, day: 7, done: true },
    { crop: 'pumpkin', want: 2, have: 1, day: 7, done: false },
  ];
  say(garden, 'Harvested a Pumpkin (+56 coins). 🎉 Festival price!');
  return { x: 700, y: 330 };
}

/** Festival Day in autumn: the calendar open over a pumpkin patch. */
function stageSeason(garden) {
  garden.screen = 'play';
  garden.day = 21;
  garden.dayTime = 26;
  garden.weather = 'cloudy';
  garden.forecast = ['sunny', 'rain', 'cloudy'];
  garden.coins = 118;
  garden.compost = 2;
  garden.harvested = 37;
  garden.earned = 342;
  garden.tool = 'can';
  setPlot(garden, 0, 0, 'pumpkin', 1, 0.5);
  setPlot(garden, 1, 0, 'pumpkin', 0.9, 0.55);
  setPlot(garden, 2, 0, 'pumpkin', 1, 0.45);
  setPlot(garden, 3, 0, 'sunflower', 0.8, 0.6);
  setPlot(garden, 4, 0, 'carrot', 1, 0.4);
  setPlot(garden, 5, 0, 'lettuce', 0.5, 0.7);
  setPlot(garden, 0, 1, 'tomato', 0.7, 0.6);
  setPlot(garden, 1, 1, 'pumpkin', 1, 0.5);
  setPlot(garden, 2, 1, 'strawberry', 0.85, 0.55);
  setPlot(garden, 3, 1, 'pumpkin', 0.6, 0.65);
  setPlot(garden, 4, 1, 'carrot', 0.4, 0.8);
  setPlot(garden, 5, 1, 'sunflower', 1, 0.5);
  setPlot(garden, 0, 2, 'lettuce', 0.9, 0.55);
  setPlot(garden, 1, 2, 'tomato', 1, 0.45);
  setPlot(garden, 2, 2, 'pumpkin', 0.75, 0.6);
  setPlot(garden, 3, 2, 'carrot', 1, 0.4);
  setPlot(garden, 4, 2, 'strawberry', 0.3, 0.85);
  setPlot(garden, 5, 2, 'sunflower', 0.9, 0.55);
  garden.calendarOpen = true;
  garden.orders = [
    { crop: 'pumpkin', want: 3, have: 1, day: 21, done: false },
    { crop: 'carrot', want: 4, have: 3, day: 21, done: false },
  ];
  return { x: 640, y: 360 };
}

/** Set the garden to the named scene and return the mouse position to draw. */
export function stageShot(name, garden) {
  if (name === 'shop') return stageShop(garden);
  if (name === 'harvest') return stageHarvest(garden);
  if (name === 'season') return stageSeason(garden);
  return stageGarden(garden);
}

// Keep the import used: crop names feed the shop and order text.
export const CROP_NAMES = Object.values(CROPS).map((c) => c.name);
