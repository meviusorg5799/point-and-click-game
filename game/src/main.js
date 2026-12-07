// The Lantern Keeper: main loop, walking, the dusk timer and click handling.
import { DIALOGUE, DUSK_SECONDS, FLOOR_Y, INVENTORY_Y, VIEW_H, VIEW_W, freshState } from './config.js';
import { render } from './render.js';
import { bindInput, scenePoint } from './input.js';
import { hotspotAt, useHotspot, walkToHotspot } from './hotspots.js';
import { showLine, updateDialogue } from './dialogue.js';
import { setMuted, soundClick, soundFail, soundStep } from './audio.js';
import { stageShot } from './shots.js';

const WALK_SPEED = 230;
const ARRIVE_DIST = 6;

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let state = shotName ? stageShot(shotName) : freshState();
let lastTime = performance.now();
let stepSoundAt = 0;

/** The game API the input module and the headless play-test drive. */
const game = {
  get state() { return state; },
  startGame,
  restart,
  toggleMute,
  clickAt,
};
window.__lantern = game;

function startGame() {
  state.screen = 'play';
  state.startedAt = performance.now();
  soundClick();
  showLine(state, DIALOGUE.intro, 6);
}

function restart() {
  const keepShot = state.shotMode;
  state = freshState();
  state.shotMode = keepShot;
  if (!keepShot) {
    state.screen = 'title';
  }
  soundClick();
}

/** Click at scene coordinates: buttons, hotspots, or walk-to a floor point. */
function clickAt(x, y) {
  if (state.screen === 'title') {
    if (y > 360 && y < 460) startGame();
    else startGame();
    return;
  }
  if (state.screen === 'end' || state.screen === 'fail') {
    if (y > 320 && y < 400) restart();
    return;
  }
  if (state.screen !== 'play') return;
  if (y >= INVENTORY_Y) return; // The satchel is read-only.
  const hot = hotspotAt(state, x, y);
  if (hot) {
    soundClick();
    walkToHotspot(state, hot);
    return;
  }
  if (y > FLOOR_Y - 120 && y < INVENTORY_Y) {
    state.keeperTarget = Math.max(40, Math.min(VIEW_W - 40, x));
    state.pendingUse = null;
    state.walking = true;
    state.keeperFacing = x >= state.keeperX ? 1 : -1;
    soundClick();
  }
}

function toggleMute() {
  state.muted = !state.muted;
  setMuted(state.muted);
  const status = document.getElementById('status');
  if (status) status.textContent = state.muted ? 'Sound off.' : 'Sound on.';
}

/** One frame: walk, arrive, tick the dusk timer, draw. */
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  state.elapsed += dt;
  state.titleBob = state.elapsed;

  if (state.screen === 'play' && !state.shotMode) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = 'fail';
      soundFail();
      showLine(state, ['Brin', 'Night fell before the lamp was lit…'], 8);
    }
  }

  if (state.walking && state.keeperTarget !== null) {
    const dx = state.keeperTarget - state.keeperX;
    const step = WALK_SPEED * dt;
    state.walkStep += dt;
    if (Math.abs(dx) <= Math.max(step, ARRIVE_DIST)) {
      state.keeperX = state.keeperTarget;
      state.walking = false;
      state.keeperTarget = null;
      if (state.pendingUse) {
        const id = state.pendingUse;
        state.pendingUse = null;
        useHotspot(state, id);
      }
    } else {
      state.keeperX += Math.sign(dx) * step;
      state.keeperFacing = Math.sign(dx);
      if (state.elapsed - stepSoundAt > 0.28) {
        stepSoundAt = state.elapsed;
        soundStep();
      }
    }
  }

  updateDialogue(state);
  render(g, state);
  requestAnimationFrame(frame);
}

bindInput(canvas, game);
requestAnimationFrame(frame);
