// Lantern Cove boot + input: keyboard and mouse drive the simulation,
// the painter draws every frame. One canvas, no network, no assets.

import { VIEW, BAITS } from './world.js';
import {
  createState, updateState, startCharge, releaseCast, hookAttempt,
  switchSpot, selectBait, buyBait, upgradeRod, dismissCard, say,
} from './state.js';
import { drawScene } from './render.js';
import { drawHud, hudRegions } from './hud.js';
import { unlockAudio, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
const params = new URLSearchParams(window.location.search);
applyShot(state, params.get('shot'));

const keys = new Set();
let mouseDown = false;

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * VIEW.w / rect.width,
    y: (event.clientY - rect.top) * VIEW.h / rect.height,
  };
}

function pressAction() {
  unlockAudio();
  if (state.showHelp) { state.showHelp = false; return; }
  if (state.showJournal) { state.showJournal = false; return; }
  if (state.phase === 'bite' || state.phase === 'waiting') hookAttempt(state);
  else if (state.phase === 'reeling') state.reelHeld = true;
  else startCharge(state);
}

function releaseAction() {
  state.reelHeld = false;
  if (state.charging) releaseCast(state);
}

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const p = canvasPoint(event);
  for (const region of hudRegions(state)) {
    if (p.x >= region.x && p.x <= region.x + region.w && p.y >= region.y && p.y <= region.y + region.h) {
      if (region.action === 'spot') switchSpot(state, region.value);
      else if (region.action === 'bait') selectBait(state, region.value);
      else if (region.action === 'buy') buyBait(state);
      else if (region.action === 'rod') upgradeRod(state);
      else if (region.action === 'dismiss') dismissCard(state);
      return;
    }
  }
  mouseDown = true;
  pressAction();
});

window.addEventListener('pointerup', () => {
  if (mouseDown) { mouseDown = false; releaseAction(); }
});

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPoint(event);
  if (state.phase === 'ready' && !state.shot) {
    const ang = Math.atan2(p.y - 252, Math.max(60, p.x - 262));
    state.aim = Math.max(-1.05, Math.min(-0.28, ang));
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
  if (event.repeat) return;
  keys.add(key);
  unlockAudio();
  if (key === ' ' || key === 'enter') pressAction();
  else if (key >= '1' && key <= '4') selectBait(state, BAITS[Number(key) - 1].id);
  else if (key === 'b') buyBait(state);
  else if (key === 'u') upgradeRod(state);
  else if (key === 'q') switchSpot(state, (state.spot + 2) % 3);
  else if (key === 'e') switchSpot(state, (state.spot + 1) % 3);
  else if (key === 'h') { state.showHelp = !state.showHelp; state.showJournal = false; }
  else if (key === 'j') { state.showJournal = !state.showJournal; state.showHelp = false; }
  else if (key === 'p') state.paused = !state.paused;
  else if (key === 'm') say(state, toggleMute() ? 'Sound off' : 'Sound on', 1.6);
  else if (key === 'escape') { state.showHelp = false; state.showJournal = false; }
});

window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  keys.delete(key);
  if (key === ' ' || key === 'enter') releaseAction();
});

function applyHeldKeys(dt) {
  if (state.shot) return;
  if (state.phase === 'ready') {
    if (keys.has('arrowleft')) state.aim = Math.max(-1.05, state.aim - dt * 0.9);
    if (keys.has('arrowright')) state.aim = Math.min(-0.28, state.aim + dt * 0.9);
  }
  if (state.phase === 'waiting') {
    if (keys.has('w') || keys.has('arrowup')) state.lure.depth = Math.max(0.05, state.lure.depth - dt * 0.45);
    if (keys.has('s') || keys.has('arrowdown')) state.lure.depth = Math.min(0.95, state.lure.depth + dt * 0.45);
  }
  state.lean = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0);
  if (keys.has(' ') && state.phase === 'reeling') state.reelHeld = true;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  applyHeldKeys(dt);
  if (state.shot) {
    state.t += dt;
    for (const f of state.fish) f.phase += dt * 2.4;
  } else {
    updateState(state, dt);
  }
  drawScene(ctx, state);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
