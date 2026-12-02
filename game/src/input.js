// Mouse and keyboard: plant, water, harvest, tend, fertilize, shop,
// and the calendar. Hit boxes come from the renderer's own slot layout,
// so a click and a drawing can never drift apart.

import { CROP_KEYS, CROPS, FIELD, GRID } from './config.js';
import { buySeed, fertilize, harvest, nextDay, plant, plotAt, tend, water } from './sim.js';
import { inventorySlots } from './render.js';
import { say } from './state.js';

/** Convert a client point on the canvas to garden coordinates. */
export function toGarden(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

function inBox(x, y, bx, by, bw, bh) {
  return x >= bx && x <= bx + bw && y >= by && y <= by + bh;
}

/** The inventory slot under the point, or null. */
function slotAt(garden, x, y) {
  for (const slot of inventorySlots(garden)) {
    if (inBox(x, y, slot.x, slot.y, slot.w, slot.h)) return slot;
  }
  return null;
}

/** A click on the garden while playing. */
function clickPlay(garden, x, y) {
  const slot = slotAt(garden, x, y);
  if (slot) {
    if (slot.kind === 'seed') {
      garden.tool = `seed:${slot.key}`;
      garden.selectedSeed = slot.key;
    } else if (slot.kind === 'tool') {
      garden.tool = slot.id;
    } else if (slot.kind === 'shop') {
      garden.shopOpen = !garden.shopOpen;
      garden.calendarOpen = false;
    }
    return;
  }
  const found = plotAt(x, y);
  if (!found) return;
  const plot = garden.plots[found.row * GRID.cols + found.col];
  if (plot.crop && plot.growth >= 1) {
    harvest(garden, plot);
    return;
  }
  if (garden.tool === 'can') water(garden, plot);
  else if (garden.tool === 'trowel') tend(garden, plot);
  else if (garden.tool === 'feed') fertilize(garden, plot);
  else if (garden.tool.startsWith('seed:')) plant(garden, plot);
}

/** A click on the shop panel: a row buys one seed of that crop. */
function clickShop(garden, x, y) {
  const panelX = (FIELD.width - 620) / 2;
  const panelY = 120;
  let rowY = panelY + 72;
  for (const key of CROP_KEYS) {
    if (inBox(x, y, panelX + 24, rowY, 620 - 48, 48)) {
      buySeed(garden, key);
      return;
    }
    rowY += 54;
  }
  // A click outside the panel closes it.
  if (!inBox(x, y, panelX, panelY, 620, 440)) garden.shopOpen = false;
}

/** Handle one click at garden coordinates. */
export function handleClick(garden, x, y) {
  if (garden.screen === 'title') {
    garden.screen = 'play';
    say(garden, 'Welcome to Sunnypatch! Plant a seed to begin.');
    return;
  }
  if (garden.screen === 'summary') {
    nextDay(garden);
    return;
  }
  if (garden.shopOpen) {
    clickShop(garden, x, y);
    return;
  }
  if (garden.calendarOpen) {
    garden.calendarOpen = false;
    return;
  }
  clickPlay(garden, x, y);
}

/** Handle one key press. */
export function handleKey(garden, key) {
  if (key === 'Escape') {
    garden.shopOpen = false;
    garden.calendarOpen = false;
    return;
  }
  if (garden.screen !== 'play') return;
  const lower = key.toLowerCase();
  if (lower === 'w') garden.tool = 'can';
  else if (lower === 't') garden.tool = 'trowel';
  else if (lower === 'f') garden.tool = 'feed';
  else if (lower === 'b') {
    garden.shopOpen = !garden.shopOpen;
    garden.calendarOpen = false;
  } else if (lower === 'c') {
    garden.calendarOpen = !garden.calendarOpen;
    garden.shopOpen = false;
  } else {
    for (const crop of CROP_KEYS) {
      if (CROPS[crop].key === key) {
        garden.tool = `seed:${crop}`;
        garden.selectedSeed = crop;
      }
    }
  }
}
