// Hotspots: what each clickable thing does, and the puzzle chain.
// Order of the story: oil (shelf) -> the cat remembers the key -> matches
// (drawer) -> the lamp-room door -> oil + matches into the great lamp.
import { DIALOGUE, HOTSPOTS } from './config.js';
import { addItem } from './inventory.js';
import { showLine } from './dialogue.js';
import { soundIgnite, soundMeow, soundPickup, soundUnlock } from './audio.js';

/** Hotspots the player can use right now (the lamp hides until the door opens). */
export function activeHotspots(state) {
  return HOTSPOTS.filter((h) => !(h.needsDoor && !state.doorOpen));
}

/** The hotspot at scene point (x, y), or null. */
export function hotspotAt(state, x, y) {
  const list = activeHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** Start walking to a hotspot; the use fires on arrival. */
export function walkToHotspot(state, hotspot) {
  state.keeperTarget = hotspot.walkX;
  state.pendingUse = hotspot.id;
  state.walking = true;
}

/** Run the hotspot's effect once the keeper has arrived. Returns a log line. */
export function useHotspot(state, id) {
  switch (id) {
    case 'oil': {
      if (state.hasOil) { showLine(state, DIALOGUE.oilAgain); return 'oil already taken'; }
      state.hasOil = true;
      addItem(state, 'oil');
      soundPickup();
      showLine(state, DIALOGUE.oilFound);
      return 'picked up oil';
    }
    case 'drawer': {
      if (state.hasMatches) { showLine(state, DIALOGUE.drawerAgain); return 'drawer already open'; }
      state.hasMatches = true;
      addItem(state, 'matches');
      soundPickup();
      showLine(state, DIALOGUE.drawer);
      return 'picked up matches';
    }
    case 'cat': {
      if (!state.hasOil) {
        soundMeow();
        showLine(state, DIALOGUE.catBefore);
        return 'cat sleeps';
      }
      if (!state.keyRevealed) {
        state.keyRevealed = true;
        soundMeow();
        showLine(state, DIALOGUE.catAfterOil);
        return 'cat reveals key';
      }
      if (!state.hasKey) {
        state.hasKey = true;
        addItem(state, 'key');
        soundPickup();
        showLine(state, DIALOGUE.catKey);
        return 'picked up key';
      }
      soundMeow();
      showLine(state, DIALOGUE.catAfterKey);
      return 'cat purrs';
    }
    case 'window': {
      showLine(state, DIALOGUE.window);
      return 'looked out';
    }
    case 'door': {
      if (state.doorOpen) { showLine(state, DIALOGUE.doorAgain); return 'door already open'; }
      if (!state.hasKey) { showLine(state, DIALOGUE.doorLocked); return 'door locked'; }
      state.doorOpen = true;
      soundUnlock();
      showLine(state, DIALOGUE.doorUnlocked);
      return 'door unlocked';
    }
    case 'lamp': {
      if (state.lampLit) { showLine(state, DIALOGUE.lampLit); return 'lamp already lit'; }
      if (!state.hasOil) { showLine(state, DIALOGUE.lampNeedOil); return 'lamp needs oil'; }
      if (!state.hasMatches) { showLine(state, DIALOGUE.lampNeedMatches); return 'lamp needs matches'; }
      state.lampOiled = true;
      state.lampLit = true;
      state.screen = 'end';
      soundIgnite();
      showLine(state, DIALOGUE.lampLit, 8);
      return 'lamp lit — end';
    }
    default:
      return 'nothing';
  }
}
