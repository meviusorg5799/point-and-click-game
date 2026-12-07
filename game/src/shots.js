// Screenshot staging: ?shot=start|play|end puts the real game into a fixed,
// deterministic state so a screenshot is a frame the game itself can reach.
// Shot mode freezes the dusk timer and keeps the dialogue line on screen.
import { DIALOGUE, freshState } from './config.js';
import { showLine } from './dialogue.js';

/** Stage `name` on a fresh state and return it. Any other name stages start. */
export function stageShot(name) {
  const state = freshState();
  state.shotMode = true;
  state.elapsed = 2.4;
  if (name === 'play') {
    state.screen = 'play';
    state.keeperX = 470;
    state.keeperFacing = 1;
    state.hasOil = true;
    state.hasMatches = true;
    state.inventory = ['oil', 'matches'];
    state.keyRevealed = true;
    state.hoverHotspot = 'door';
    state.focusedHotspot = 4;
    state.timeLeft = 182;
    showLine(state, ['Brin', 'Oil and matches, both in hand. The key is next — Marmalade knows something.'], 9999);
    return state;
  }
  if (name === 'end') {
    state.screen = 'end';
    state.keeperX = 1010;
    state.keeperFacing = 1;
    state.hasOil = true;
    state.hasMatches = true;
    state.hasKey = true;
    state.keyRevealed = true;
    state.doorOpen = true;
    state.lampLit = true;
    state.inventory = ['oil', 'matches', 'key'];
    state.timeLeft = 96;
    showLine(state, DIALOGUE.lampLit, 9999);
    return state;
  }
  state.screen = 'title';
  return state;
}
