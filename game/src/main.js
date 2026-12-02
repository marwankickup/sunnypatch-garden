// Sunnypatch Garden — boot, the fixed-step loop, and the ?shot= screenshot scenes.

import { FIELD, STEP } from './config.js';
import { draw } from './render.js';
import { handleClick, handleKey, toGarden } from './input.js';
import { createGarden } from './state.js';
import { step } from './sim.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1');
const shot = params.get('shot');
const garden = createGarden(seed);
window.__garden = garden; // debug handle: lets a test drive the garden
let mouse = { x: FIELD.width / 2, y: FIELD.height / 2 };
let t = 0;

function fit() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

canvas.addEventListener('mousemove', (event) => {
  mouse = toGarden(canvas, event.clientX, event.clientY);
});
canvas.addEventListener('click', (event) => {
  const point = toGarden(canvas, event.clientX, event.clientY);
  handleClick(garden, point.x, point.y);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  handleKey(garden, event.key);
});

// A screenshot scene: stage the garden once, draw one still frame, and stop.
// The same seed always gives the same frame.
if (shot) {
  mouse = stageShot(shot, garden);
  draw(ctx, garden, 0, mouse);
  document.title = `Sunnypatch Garden — ${shot}`;
  window.__shotReady = true;
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      step(garden, STEP);
      acc -= STEP;
      t += STEP;
    }
    draw(ctx, garden, t, mouse);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
