// Input: mouse clicks (walk-to and use), hover cursor, and keyboard play.
// Pointer coordinates are converted from the page into scene coordinates.
import { VIEW_H, VIEW_W } from './config.js';
import { hotspotAt, walkToHotspot } from './hotspots.js';
import { activeHotspots } from './hotspots.js';
import { soundClick } from './audio.js';

export function scenePoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (VIEW_W / rect.width),
    y: (clientY - rect.top) * (VIEW_H / rect.height),
  };
}

/** Wire pointer + keyboard events onto the canvas. `game` is the main module's API. */
export function bindInput(canvas, game) {
  canvas.addEventListener('pointermove', (event) => {
    const p = scenePoint(canvas, event.clientX, event.clientY);
    const state = game.state;
    if (state.screen !== 'play') { canvas.style.cursor = 'default'; return; }
    const hot = hotspotAt(state, p.x, p.y);
    state.hoverHotspot = hot ? hot.id : null;
    canvas.style.cursor = hot ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = scenePoint(canvas, event.clientX, event.clientY);
    game.clickAt(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    const state = game.state;
    if (event.key === 'm' || event.key === 'M') { game.toggleMute(); return; }
    if (event.key === 'r' || event.key === 'R') { game.restart(); return; }
    if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      game.startGame();
      return;
    }
    if (state.screen === 'end' || state.screen === 'fail') {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); game.restart(); }
      return;
    }
    if (state.screen !== 'play') return;
    const spots = activeHotspots(state);
    if (event.key === 'Tab') {
      event.preventDefault();
      state.focusedHotspot = (state.focusedHotspot + 1) % spots.length;
      state.hoverHotspot = spots[state.focusedHotspot].id;
      soundClick();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const hot = spots[state.focusedHotspot];
      if (hot) walkToHotspot(state, hot);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const dir = event.key === 'ArrowLeft' ? -1 : 1;
      state.keeperTarget = Math.max(40, Math.min(VIEW_W - 40, state.keeperX + dir * 90));
      state.pendingUse = null;
      state.walking = true;
      state.keeperFacing = dir;
    } else if (event.key === 'Escape') {
      state.pendingUse = null;
      state.keeperTarget = null;
      state.walking = false;
    }
  });
}
