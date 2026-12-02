// Every pixel of Sunnypatch Garden: the sky, the beds, the crops at four
// growth stages, the watering can in hand, the seed and harvest inventory,
// the side rail with orders, forecast and compost, and the season calendar.

import {
  CROPS, CROP_KEYS, DAY_SECONDS, FESTIVAL_DAY, FIELD, GRID, PALETTE,
  RAIL, SEASONS, SEASON_DAYS,
} from './config.js';
import { isFestival, seasonOf } from './state.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align = 'left', weight = '600') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** A leaf: an ellipse rotated around its base point. */
function leaf(ctx, x, y, len, wid, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, wid, len / 2, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** A small round fruit with a highlight dot. */
function fruit(ctx, x, y, r, colour, hi = '#ffffff') {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = hi;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Growth stage 0..3 for growth `g` (0..1). */
function stageOf(g) {
  if (g < 0.25) return 0;
  if (g < 0.55) return 1;
  if (g < 0.9) return 2;
  return 3;
}

/**
 * A crop drawn at growth `g` inside a plot of `w` by `h`. `t` animates the
 * sway. `iconScale` shrinks it for small slots. Four visible stages: a
 * sprout, a leafy bush, buds, then the fruit itself.
 */
export function drawCrop(ctx, crop, g, x, y, w, h, t, iconScale = 1) {
  const cx = x + w / 2;
  const ground = y + h - 12;
  const stage = stageOf(g);
  const sway = Math.sin(t * 1.6 + cx * 0.02) * 1.5;
  // A soft shadow grounds the plant on the soil.
  ctx.fillStyle = 'rgba(30,18,6,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx, ground + 2, (14 + 16 * g) * iconScale, 5 * iconScale, 0, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.translate(cx + sway, ground);
  const s = (0.55 + 0.55 * g) * iconScale;
  ctx.scale(s, s);
  if (stage === 0) {
    // A sprout: two small leaves over the soil.
    ctx.strokeStyle = '#3f8f2f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14);
    ctx.stroke();
    leaf(ctx, 0, -12, 12, 5, -0.7, '#69c24a');
    leaf(ctx, 0, -12, 12, 5, 0.7, '#69c24a');
  } else if (crop === 'lettuce') {
    leaf(ctx, -8, -6, 26, 10, -0.9, '#4d9c33');
    leaf(ctx, 8, -6, 26, 10, 0.9, '#4d9c33');
    leaf(ctx, 0, -10, 30, 11, 0, '#5fb53a');
    if (stage >= 2) {
      ctx.fillStyle = '#8fe06a';
      ctx.beginPath(); ctx.arc(-6, -16, 11, 0, TAU); ctx.arc(7, -14, 10, 0, TAU); ctx.arc(0, -24, 11, 0, TAU); ctx.fill();
    }
    if (stage >= 3) {
      ctx.fillStyle = '#b8ec8a';
      ctx.beginPath(); ctx.arc(-3, -20, 7, 0, TAU); ctx.arc(5, -16, 6, 0, TAU); ctx.fill();
    }
  } else if (crop === 'carrot') {
    leaf(ctx, -6, -8, 30, 6, -0.45, '#3f8f2f');
    leaf(ctx, 0, -8, 34, 6, 0, '#4d9c33');
    leaf(ctx, 6, -8, 30, 6, 0.45, '#3f8f2f');
    if (stage >= 2) {
      ctx.fillStyle = '#e8862e';
      ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(11, -6); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
    }
    if (stage >= 3) {
      ctx.fillStyle = '#f5a623';
      ctx.beginPath(); ctx.ellipse(0, -6, 11, 4, 0, 0, TAU); ctx.fill();
    }
  } else if (crop === 'tomato') {
    ctx.strokeStyle = '#3f8f2f';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-4, -30); ctx.moveTo(0, 0); ctx.lineTo(5, -34); ctx.stroke();
    leaf(ctx, -4, -20, 18, 7, -0.8, '#4d9c33');
    leaf(ctx, 5, -22, 18, 7, 0.8, '#4d9c33');
    leaf(ctx, 0, -30, 20, 7, 0.2, '#5fb53a');
    if (stage >= 2) {
      ctx.fillStyle = '#c9e39a';
      ctx.beginPath(); ctx.arc(-10, -26, 4, 0, TAU); ctx.arc(10, -30, 4, 0, TAU); ctx.fill();
    }
    if (stage >= 3) {
      fruit(ctx, -11, -18, 7, '#ef4b3f');
      fruit(ctx, 9, -24, 7, '#ef4b3f');
      fruit(ctx, 1, -8, 7, '#d9382b');
    }
  } else if (crop === 'strawberry') {
    leaf(ctx, -12, -6, 20, 8, -0.9, '#2f7d32');
    leaf(ctx, 12, -6, 20, 8, 0.9, '#2f7d32');
    leaf(ctx, 0, -8, 24, 9, 0, '#3f8f2f');
    if (stage >= 2) {
      ctx.fillStyle = '#ffe9f1';
      ctx.beginPath(); ctx.arc(-8, -14, 3, 0, TAU); ctx.arc(8, -16, 3, 0, TAU); ctx.fill();
    }
    if (stage >= 3) {
      for (const [dx, dy] of [[-11, -2], [10, -6], [0, 4]]) {
        ctx.fillStyle = '#ff5c8a';
        ctx.beginPath(); ctx.moveTo(dx, dy + 7);
        ctx.quadraticCurveTo(dx - 7, dy - 2, dx, dy - 6);
        ctx.quadraticCurveTo(dx + 7, dy - 2, dx, dy + 7); ctx.fill();
      }
    }
  } else if (crop === 'sunflower') {
    ctx.strokeStyle = '#3f8f2f';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -44); ctx.stroke();
    leaf(ctx, 0, -18, 16, 6, -0.7, '#4d9c33');
    leaf(ctx, 0, -26, 16, 6, 0.7, '#4d9c33');
    if (stage >= 2) {
      ctx.fillStyle = '#ffd94d';
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * TAU;
        ctx.save(); ctx.translate(0, -52); ctx.rotate(a);
        ctx.beginPath(); ctx.ellipse(12, 0, 8, 4, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = '#8a6530';
      ctx.beginPath(); ctx.arc(0, -52, 8, 0, TAU); ctx.fill();
    }
    if (stage >= 3) {
      ctx.fillStyle = '#6b4a1f';
      ctx.beginPath(); ctx.arc(0, -52, 10, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffd94d';
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * TAU;
        ctx.save(); ctx.translate(0, -52); ctx.rotate(a);
        ctx.beginPath(); ctx.ellipse(14, 0, 10, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = '#6b4a1f';
      ctx.beginPath(); ctx.arc(0, -52, 11, 0, TAU); ctx.fill();
    }
  } else if (crop === 'pumpkin') {
    ctx.strokeStyle = '#3f8f2f';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14, -8, -22, -4); ctx.stroke();
    leaf(ctx, -10, -6, 18, 8, -0.6, '#4d9c33');
    leaf(ctx, 6, -8, 20, 8, 0.7, '#5fb53a');
    if (stage >= 2) {
      ctx.fillStyle = '#f2a94d';
      ctx.beginPath(); ctx.ellipse(0, -10, 16, 11, 0, 0, TAU); ctx.fill();
    }
    if (stage >= 3) {
      ctx.fillStyle = '#e07b1f';
      ctx.beginPath(); ctx.ellipse(0, -12, 26, 18, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#b85c10'; ctx.lineWidth = 2;
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath(); ctx.ellipse(dx * 0.6, -12, 8, 18, 0, 0, TAU); ctx.stroke();
      }
      ctx.strokeStyle = '#3f8f2f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.quadraticCurveTo(4, -36, 10, -34); ctx.stroke();
    }
  }
  ctx.restore();
}

/** A four-point sparkle star, for ripe crops and fresh harvests. */
function sparkleStar(ctx, x, y, r, alpha) {
  ctx.fillStyle = `rgba(255, 244, 170, ${alpha})`;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/**
 * The garden's trim: a picket fence along the top of the beds and a
 * flower border in the grass strip below them, so the field reads as a
 * tended garden and not a bare grid. Positions are fixed arithmetic —
 * the same frame every render, no randomness.
 */
function drawGardenTrim(ctx, garden, t) {
  const left = GRID.x - 6;
  const right = GRID.x + GRID.cols * (GRID.plotW + GRID.gapX) - GRID.gapX + 6;
  // Picket fence: two rails and a row of slats just above the first bed row.
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(left, GRID.y - 16, right - left, 4);
  ctx.fillRect(left, GRID.y - 7, right - left, 4);
  ctx.fillStyle = '#bd8750';
  for (let x = left + 2; x < right - 6; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, GRID.y - 2);
    ctx.lineTo(x, GRID.y - 20);
    ctx.lineTo(x + 4, GRID.y - 24);
    ctx.lineTo(x + 8, GRID.y - 20);
    ctx.lineTo(x + 8, GRID.y - 2);
    ctx.closePath();
    ctx.fill();
  }
  // Flower border in the strip between the beds and the inventory bar.
  const stripTop = GRID.y + GRID.rows * (GRID.plotH + GRID.gapY) + 2;
  const petals = ['#ff8fb5', '#ffd94d', '#ffffff', '#c39bff'];
  for (let i = 0; i < 46; i += 1) {
    const fx = left + 12 + ((i * 89) % (right - left - 24));
    const fy = stripTop + 8 + ((i * 37) % 34);
    const sway = Math.sin(t * 2 + i) * 1.2;
    ctx.strokeStyle = '#3f8f2f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx, fy + 8);
    ctx.lineTo(fx + sway, fy);
    ctx.stroke();
    ctx.fillStyle = petals[i % petals.length];
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * TAU;
      ctx.beginPath();
      ctx.arc(fx + sway + Math.cos(a) * 3.4, fy + Math.sin(a) * 3.4, 2.6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.arc(fx + sway, fy, 2, 0, TAU);
    ctx.fill();
  }
}

/** One plot of soil with its crop, weeds, aphids, water state and fertilizer. */
function drawPlot(ctx, plot, garden, t) {
  const x = GRID.x + plot.col * (GRID.plotW + GRID.gapX);
  const y = GRID.y + plot.row * (GRID.plotH + GRID.gapY);
  const w = GRID.plotW, h = GRID.plotH;
  const dry = plot.moisture < 0.25;
  ctx.fillStyle = dry ? '#9a6b3f' : plot.moisture > 0.7 ? '#5d3d22' : '#7d4f2c';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + 8, y + (h / 4) * i); ctx.lineTo(x + w - 8, y + (h / 4) * i); ctx.stroke();
  }
  if (plot.moisture > 0.7) {
    // Freshly watered soil glistens.
    ctx.fillStyle = 'rgba(190,225,255,0.5)';
    for (const [dx, dy] of [[26, 30], [64, 18], [108, 36], [44, 108], [122, 96]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.2, 0, TAU); ctx.fill();
    }
  }
  if (dry) {
    ctx.strokeStyle = 'rgba(60,30,10,0.5)';
    ctx.beginPath(); ctx.moveTo(x + 30, y + 20); ctx.lineTo(x + 44, y + 40);
    ctx.moveTo(x + 100, y + 70); ctx.lineTo(x + 86, y + 92); ctx.stroke();
    text(ctx, '💧', x + w - 26, y + 24, 18, '#fff');
  }
  if (plot.fed) {
    ctx.fillStyle = 'rgba(120,220,90,0.28)';
    roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 10);
    ctx.fill();
    text(ctx, 'FED ×2', x + w - 10, y + h - 16, 11, '#c8f5a8', 'right', '800');
  }
  if (plot.crop) {
    drawCrop(ctx, plot.crop, plot.growth, x + 14, y + 10, w - 28, h - 30, t);
    if (plot.growth >= 1) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 4);
      ctx.strokeStyle = '#ffd75a';
      ctx.lineWidth = 2;
      ctx.fillStyle = `rgba(255, 215, 90, ${0.25 + 0.3 * pulse})`;
      roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 10);
      ctx.fill();
      ctx.stroke();
      text(ctx, 'READY', x + w / 2, y + 14, 13, '#ffe9a8', 'center', '800');
      sparkleStar(ctx, x + 22, y + 34, 7 + 2 * pulse, 0.55 + 0.45 * pulse);
      sparkleStar(ctx, x + w - 24, y + h - 40, 5 + 2 * pulse, 0.55 + 0.45 * pulse);
    } else {
      // Growth bar.
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      roundRect(ctx, x + 14, y + h - 14, w - 28, 7, 3); ctx.fill();
      ctx.fillStyle = '#8fe06a';
      roundRect(ctx, x + 14, y + h - 14, (w - 28) * plot.growth, 7, 3); ctx.fill();
    }
  }
  if (plot.weed) {
    ctx.strokeStyle = '#2c5d1e';
    ctx.lineWidth = 3;
    for (const [dx, dy] of [[14, 18], [22, 14], [30, 20]]) {
      ctx.beginPath(); ctx.moveTo(x + dx, y + h - 12); ctx.lineTo(x + dx + 3, y + h - dy); ctx.stroke();
    }
  }
  if (plot.aphid) {
    ctx.fillStyle = '#222';
    for (const [dx, dy] of [[w - 34, 26], [w - 22, 34], [w - 30, 44]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 3.5, 0, TAU); ctx.fill();
    }
    text(ctx, '🐛', x + w - 24, y + 52, 14, '#fff');
  }
  if (plot.sparkle > 0) {
    ctx.fillStyle = `rgba(255, 240, 150, ${Math.min(1, plot.sparkle)})`;
    for (const [dx, dy] of [[30, 40], [w - 30, 60], [w / 2, 30]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 3, 0, TAU); ctx.fill();
    }
  }
}

function drawSky(ctx, garden, t) {
  const { index } = seasonOf(garden.day);
  const season = SEASONS[index];
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, season.sky);
  g.addColorStop(0.55, season.grass);
  g.addColorStop(1, '#3d2c17');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // The sun crosses the sky through the day, below the HUD bar.
  const progress = garden.dayTime / DAY_SECONDS;
  const sunX = 120 + progress * 1040;
  const sunY = 86 + Math.sin(progress * Math.PI) * -24;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(sunX, sunY, 26, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 77, 0.25)';
  ctx.beginPath(); ctx.arc(sunX, sunY, 40, 0, TAU); ctx.fill();
  // Clouds drift; rain streaks when the weather says so.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((t * 12 + i * 420) % 1400) - 60;
    const cy = 42 + i * 26;
    ctx.beginPath(); ctx.ellipse(cx, cy, 52, 16, 0, 0, TAU); ctx.ellipse(cx + 34, cy + 6, 38, 13, 0, 0, TAU); ctx.fill();
  }
  if (garden.weather === 'rain' || garden.weather === 'storm') {
    ctx.strokeStyle = garden.weather === 'storm' ? 'rgba(180,200,230,0.7)' : 'rgba(120,170,220,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const rx = (i * 97 + t * 260) % 1300;
      const ry = (i * 53 + t * 420) % 720;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
    if (garden.weather === 'storm') {
      ctx.fillStyle = 'rgba(40,50,80,0.18)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
  }
  // A butterfly drifts over the beds on fair days.
  if (garden.weather === 'sunny' || garden.weather === 'cloudy') {
    const bx = 300 + ((t * 30) % 700);
    const by = 90 + Math.sin(t * 2) * 12;
    const flap = Math.sin(t * 14) * 0.5;
    ctx.fillStyle = '#ff9ecf';
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(flap * 0.4);
    ctx.beginPath(); ctx.ellipse(-6, 0, 7, 4, -0.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, 0, 7, 4, 0.5, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

const WEATHER_ICON = { sunny: '☀️', cloudy: '☁️', rain: '🌧️', storm: '⛈️' };

function drawHud(ctx, garden) {
  const { index, dayInSeason } = seasonOf(garden.day);
  const season = SEASONS[index];
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  ctx.fillRect(0, 0, FIELD.width, 52);
  text(ctx, '🌻 Sunnypatch Garden', 16, 27, 22, PALETTE.text, 'left', '800');
  // The season's calendar strip: seven day cells, today lit, festival gold.
  const calX = 400, calY = 10, cell = 34;
  text(ctx, season.name, calX - 8, 27, 15, PALETTE.gold, 'right', '700');
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const x = calX + (d - 1) * (cell + 4);
    const today = d === dayInSeason;
    const festival = d === FESTIVAL_DAY;
    ctx.fillStyle = today ? PALETTE.gold : festival ? '#c98f3d' : 'rgba(255,255,255,0.16)';
    roundRect(ctx, x, calY, cell, cell, 7); ctx.fill();
    text(ctx, festival ? '🎉' : String(d), x + cell / 2, calY + cell / 2 + 1, festival ? 13 : 14, today || festival ? '#3d2c17' : PALETTE.text, 'center', '700');
  }
  text(ctx, `${WEATHER_ICON[garden.weather]} ${garden.weather}`, 690, 27, 15, PALETTE.text, 'left', '600');
  if (isFestival(garden.day)) {
    text(ctx, '🎉 Festival Day — sales ×2!', 830, 27, 15, PALETTE.gold, 'left', '800');
  } else {
    text(ctx, `Day ${garden.day}`, 830, 27, 15, PALETTE.text, 'left', '600');
  }
  text(ctx, `🪙 ${garden.coins}`, 1050, 27, 18, PALETTE.gold, 'left', '800');
  text(ctx, `🌾 ${garden.harvested}`, 1170, 27, 15, PALETTE.text, 'left', '600');
  // A slim sun-track along the bar's foot: how much of the day is left.
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 52, FIELD.width, 4);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 52, FIELD.width * Math.min(1, garden.dayTime / DAY_SECONDS), 4);
}

/** The right rail: market orders, the 3-day forecast, and the compost bin. */
function drawRail(ctx, garden) {
  const x = RAIL.x, w = RAIL.width;
  // Market orders.
  let y = GRID.y;
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  roundRect(ctx, x, y, w, 196, 12); ctx.fill();
  text(ctx, '📋 Market orders', x + 14, y + 22, 14, PALETTE.gold, 'left', '700');
  let oy = y + 52;
  for (const order of garden.orders) {
    const crop = CROPS[order.crop];
    text(ctx, `${crop.name} ${order.have}/${order.want}`, x + 14, oy, 14, order.done ? '#8fe06a' : PALETTE.text);
    text(ctx, order.done ? '✓ done' : `+${crop.value * order.want + 12} coins`, x + 14, oy + 18, 12, PALETTE.muted);
    oy += 52;
  }
  text(ctx, 'Harvest crops to fill orders', x + 14, oy + 6, 12, PALETTE.muted);
  text(ctx, 'and earn bonus coins.', x + 14, oy + 24, 12, PALETTE.muted);
  // Weather forecast.
  y = GRID.y + 204;
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  roundRect(ctx, x, y, w, 118, 12); ctx.fill();
  text(ctx, '🔮 Forecast', x + 14, y + 22, 14, PALETTE.gold, 'left', '700');
  const labels = ['Tomorrow', '+2 days', '+3 days'];
  garden.forecast.forEach((weather, i) => {
    const fy = y + 52 + i * 22;
    text(ctx, `${WEATHER_ICON[weather]} ${labels[i]}`, x + 14, fy, 13, PALETTE.text);
    text(ctx, weather, x + w - 14, fy, 13, PALETTE.muted, 'right');
  });
  // Compost bin.
  y = GRID.y + 330;
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  roundRect(ctx, x, y, w, 118, 12); ctx.fill();
  text(ctx, '🌱 Compost bin', x + 14, y + 22, 14, PALETTE.gold, 'left', '700');
  text(ctx, `${garden.compost} compost`, x + 14, y + 52, 16, PALETTE.text, 'left', '700');
  text(ctx, 'Pull weeds to fill it.', x + 14, y + 76, 12, PALETTE.muted);
  text(ctx, 'F (2 compost) feeds a plot ×2 growth.', x + 14, y + 96, 12, PALETTE.muted);
}

/**
 * The inventory bar's slots, shared by the renderer and the click handling:
 * six seed slots, three tool slots, and the shop button.
 */
export function inventorySlots(garden) {
  const y = 652, h = 58;
  const slots = [];
  let x = 16;
  for (const key of CROP_KEYS) {
    slots.push({ kind: 'seed', key, x, y, w: 110, h });
    x += 110 + 8;
  }
  for (const id of ['can', 'trowel', 'feed']) {
    slots.push({ kind: 'tool', id, x, y, w: 118, h });
    x += 118 + 8;
  }
  slots.push({ kind: 'shop', x, y, w: 162, h });
  return slots;
}

function drawInventory(ctx, garden) {
  const y = 622;
  ctx.fillStyle = 'rgba(20,16,8,0.6)';
  ctx.fillRect(0, y, FIELD.width, 98);
  text(ctx, 'Seeds', 16, y + 20, 13, PALETTE.muted, 'left', '700');
  text(ctx, 'Tools', 724, y + 20, 13, PALETTE.muted, 'left', '700');
  for (const slot of inventorySlots(garden)) {
    if (slot.kind === 'seed') {
      const crop = CROPS[slot.key];
      const selected = garden.tool === `seed:${slot.key}`;
      ctx.fillStyle = selected ? '#f2c230' : 'rgba(255,255,255,0.12)';
      roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
      if (selected) { ctx.strokeStyle = '#3d2c17'; ctx.lineWidth = 2; ctx.stroke(); }
      drawCrop(ctx, slot.key, 1, slot.x + 4, slot.y + 4, 38, 48, 0, 0.55);
      text(ctx, crop.name, slot.x + 46, slot.y + 18, 13, selected ? '#3d2c17' : PALETTE.text, 'left', '700');
      text(ctx, `×${garden.seeds[slot.key]}  [${crop.key}]`, slot.x + 46, slot.y + 38, 12, selected ? '#3d2c17' : PALETTE.muted);
    } else if (slot.kind === 'tool') {
      const labels = { can: ['🚿 Watering can', '[W]'], trowel: ['🪏 Trowel', '[T]'], feed: ['🌱 Fertilizer', '[F]'] };
      const selected = garden.tool === slot.id;
      ctx.fillStyle = selected ? (slot.id === 'can' ? '#4db2e8' : slot.id === 'feed' ? '#8fe06a' : '#c9a86a') : 'rgba(255,255,255,0.12)';
      roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
      const ink = selected ? '#0d2c40' : PALETTE.text;
      const sub = selected ? '#0d2c40' : PALETTE.muted;
      text(ctx, labels[slot.id][0], slot.x + 12, slot.y + 20, 12, ink, 'left', '700');
      text(ctx, slot.id === 'feed' ? `${labels[slot.id][1]} · ${garden.compost}/2` : labels[slot.id][1], slot.x + 12, slot.y + 40, 11, sub);
    } else {
      ctx.fillStyle = '#f2c230';
      roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
      text(ctx, '🛒 Seed shop', slot.x + slot.w / 2, slot.y + 20, 14, '#3d2c17', 'center', '800');
      text(ctx, '[B]', slot.x + slot.w / 2, slot.y + 40, 11, '#3d2c17', 'center');
    }
  }
}

function drawShop(ctx, garden) {
  ctx.fillStyle = 'rgba(10,8,4,0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const w = 620, h = 440, x = (FIELD.width - w) / 2, y = 120;
  ctx.fillStyle = '#2c2417';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, '🛒 Seed shop', x + 24, y + 36, 22, PALETTE.gold, 'left', '800');
  text(ctx, `Your coins: ${garden.coins}`, x + w - 24, y + 36, 16, PALETTE.text, 'right', '700');
  let rowY = y + 72;
  for (const key of CROP_KEYS) {
    const crop = CROPS[key];
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundRect(ctx, x + 24, rowY, w - 48, 48, 10); ctx.fill();
    drawCrop(ctx, key, 1, x + 30, rowY + 2, 40, 44, 0, 0.55);
    text(ctx, crop.name, x + 84, rowY + 16, 15, PALETTE.text, 'left', '700');
    text(ctx, `grows in ${crop.growDays} days · sells for ${crop.value} coins`, x + 84, rowY + 34, 12, PALETTE.muted);
    text(ctx, `×${garden.seeds[key]} owned`, x + w - 170, rowY + 16, 13, PALETTE.text, 'right');
    text(ctx, `${crop.seedCost} coins`, x + w - 170, rowY + 34, 13, PALETTE.gold, 'right', '700');
    rowY += 54;
  }
  text(ctx, 'Click a row to buy one seed · press B or Esc to close', x + w / 2, y + h - 20, 13, PALETTE.muted, 'center');
}

function drawCalendar(ctx, garden) {
  ctx.fillStyle = 'rgba(10,8,4,0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const w = 640, h = 400, x = (FIELD.width - w) / 2, y = 130;
  ctx.fillStyle = '#2c2417';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, '📅 Season calendar', x + 24, y + 36, 22, PALETTE.gold, 'left', '800');
  text(ctx, `Today is Day ${garden.day}`, x + w - 24, y + 36, 15, PALETTE.text, 'right', '700');
  const { index, dayInSeason } = seasonOf(garden.day);
  let rowY = y + 80;
  SEASONS.forEach((season, s) => {
    text(ctx, season.name, x + 24, rowY + 14, 16, s === index ? PALETTE.gold : PALETTE.text, 'left', '700');
    text(ctx, `growth ×${season.growth}`, x + 150, rowY + 14, 13, PALETTE.muted);
    for (let d = 1; d <= SEASON_DAYS; d += 1) {
      const cx = x + 250 + (d - 1) * 48;
      const today = s === index && d === dayInSeason;
      const festival = d === FESTIVAL_DAY;
      ctx.fillStyle = today ? PALETTE.gold : festival ? '#c98f3d' : 'rgba(255,255,255,0.12)';
      roundRect(ctx, cx, rowY, 40, 32, 7); ctx.fill();
      text(ctx, festival ? '🎉' : String(d), cx + 20, rowY + 17, festival ? 13 : 14, today || festival ? '#3d2c17' : PALETTE.text, 'center', '700');
    }
    rowY += 52;
  });
  text(ctx, 'Each season lasts 7 days. Spring grows fastest, winter slowest.', x + w / 2, y + h - 66, 13, PALETTE.muted, 'center');
  text(ctx, '🎉 Day 7 of every season is Festival Day — all sales pay double.', x + w / 2, y + h - 44, 13, PALETTE.muted, 'center');
  text(ctx, `Tomorrow: ${WEATHER_ICON[garden.forecast[0]]} ${garden.forecast[0]} — rain waters every plot for free.`, x + w / 2, y + h - 22, 13, PALETTE.muted, 'center');
}

function drawTitle(ctx, garden, t) {
  drawSky(ctx, garden, t);
  for (const plot of garden.plots) drawPlot(ctx, plot, garden, t);
  ctx.fillStyle = 'rgba(10,8,4,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, '🌻', FIELD.width / 2, 150, 90, '#fff', 'center');
  text(ctx, 'Sunnypatch Garden', FIELD.width / 2, 250, 64, PALETTE.text, 'center', '800');
  text(ctx, 'Plant seeds, water them, chase the aphids away — and sell a fine harvest.', FIELD.width / 2, 300, 20, PALETTE.muted, 'center');
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(242,194,48,${0.85 + 0.15 * pulse})`;
  roundRect(ctx, FIELD.width / 2 - 170, 350, 340, 62, 14); ctx.fill();
  text(ctx, 'Click to start gardening', FIELD.width / 2, 382, 20, '#3d2c17', 'center', '800');
  text(ctx, 'Keys 1-6 pick seeds · W watering can · T trowel · F fertilizer · B shop · C calendar', FIELD.width / 2, 450, 15, PALETTE.text, 'center');
  text(ctx, 'Click a plot to plant or water · click a ripe crop to harvest it', FIELD.width / 2, 476, 15, PALETTE.text, 'center');
  text(ctx, 'A day lasts 60 seconds · fill market orders for bonus coins', FIELD.width / 2, 502, 15, PALETTE.text, 'center');
}

function drawSummary(ctx, garden) {
  drawSky(ctx, garden, 0);
  for (const plot of garden.plots) drawPlot(ctx, plot, garden, 0);
  ctx.fillStyle = 'rgba(10,8,4,0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const w = 520, h = 330, x = (FIELD.width - w) / 2, y = 170;
  ctx.fillStyle = '#2c2417';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `Day ${garden.day - 1} is done`, x + w / 2, y + 46, 26, PALETTE.gold, 'center', '800');
  const s = garden.summary || { earnedToday: 0, harvestedToday: 0 };
  text(ctx, `🌾 Harvested: ${s.harvestedToday} crops`, x + w / 2, y + 110, 18, PALETTE.text, 'center');
  text(ctx, `🪙 Earned today: ${s.earnedToday} coins`, x + w / 2, y + 148, 18, PALETTE.text, 'center');
  text(ctx, `Total coins: ${garden.coins}  ·  Total harvest: ${garden.harvested}`, x + w / 2, y + 186, 16, PALETTE.muted, 'center');
  const { index } = seasonOf(garden.day);
  text(ctx, `Tomorrow: Day ${garden.day} of ${SEASONS[index].name} — ${garden.forecast[0]}`, x + w / 2, y + 224, 15, PALETTE.text, 'center');
  text(ctx, 'Click to start the next day', x + w / 2, y + 272, 18, PALETTE.gold, 'center', '700');
}

function drawToasts(ctx, garden) {
  let y = 606;
  for (const message of garden.messages) {
    ctx.globalAlpha = Math.min(1, message.ttl);
    text(ctx, message.text, FIELD.width / 2, y, 15, '#fff', 'center', '600');
    ctx.globalAlpha = 1;
    y -= 24;
  }
}

/** The tool that follows the mouse: can, seed packet, trowel, or fertilizer bag. */
function drawCursor(ctx, garden, mouse) {
  if (!mouse) return;
  const { x, y } = mouse;
  if (garden.tool === 'can') {
    ctx.fillStyle = '#4db2e8';
    roundRect(ctx, x - 14, y - 10, 30, 20, 5); ctx.fill();
    ctx.fillRect(x + 14, y - 14, 18, 6);
    ctx.fillStyle = '#2b7fb8';
    ctx.fillRect(x - 18, y - 14, 8, 6);
    ctx.fillStyle = '#9fd8f5';
    for (const [dx, dy] of [[26, 2], [30, 10], [24, 14]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.5, 0, TAU); ctx.fill();
    }
  } else if (garden.tool.startsWith('seed:')) {
    const crop = CROPS[garden.tool.slice(5)];
    ctx.fillStyle = '#f5e6c8';
    roundRect(ctx, x - 12, y - 16, 24, 32, 4); ctx.fill();
    ctx.fillStyle = crop.colour;
    ctx.beginPath(); ctx.arc(x, y - 4, 6, 0, TAU); ctx.fill();
    text(ctx, crop.name, x, y + 28, 11, '#fff', 'center', '700');
  } else if (garden.tool === 'trowel') {
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x + 10, y + 4); ctx.lineTo(x - 10, y + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x - 3, y + 4, 6, 14);
  } else if (garden.tool === 'feed') {
    ctx.fillStyle = '#8a6b3a';
    roundRect(ctx, x - 12, y - 14, 24, 28, 4); ctx.fill();
    ctx.fillStyle = '#8fe06a';
    ctx.beginPath(); ctx.arc(x - 4, y + 2, 3, 0, TAU); ctx.arc(x + 4, y - 2, 3, 0, TAU); ctx.arc(x + 1, y + 6, 3, 0, TAU); ctx.fill();
    text(ctx, 'Fertilizer', x, y + 28, 11, '#fff', 'center', '700');
  }
}

/** Draw one frame of the garden. `t` is seconds since boot, `mouse` the pointer. */
export function draw(ctx, garden, t, mouse) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (garden.screen === 'title') {
    drawTitle(ctx, garden, t);
    return;
  }
  drawSky(ctx, garden, t);
  drawGardenTrim(ctx, garden, t);
  for (const plot of garden.plots) drawPlot(ctx, plot, garden, t);
  drawHud(ctx, garden);
  drawRail(ctx, garden);
  drawInventory(ctx, garden);
  drawToasts(ctx, garden);
  if (garden.screen === 'summary') drawSummary(ctx, garden);
  else if (garden.shopOpen) drawShop(ctx, garden);
  else if (garden.calendarOpen) drawCalendar(ctx, garden);
  else drawCursor(ctx, garden, mouse);
}
