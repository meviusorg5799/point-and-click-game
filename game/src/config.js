// The Lantern Keeper: shared constants, hotspot geometry and dialogue lines.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 560;
export const INVENTORY_Y = 648;
export const DUSK_SECONDS = 240;

export const ITEM_OIL = 'oil';
export const ITEM_MATCHES = 'matches';
export const ITEM_KEY = 'key';

export const ITEMS = {
  [ITEM_OIL]: { id: ITEM_OIL, name: 'Oil Can', color: '#c98f2e' },
  [ITEM_MATCHES]: { id: ITEM_MATCHES, name: 'Matches', color: '#b8452f' },
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Brass Key', color: '#e8c15a' },
};

// Hotspots in scene coordinates. `walkX` is where the keeper stops to use it.
export const HOTSPOTS = [
  { id: 'window', label: 'Window', hint: 'Look out to sea', x: 60, y: 70, w: 220, h: 250, walkX: 170 },
  { id: 'oil', label: 'Oil Can', hint: 'Lamp oil, on the shelf', x: 372, y: 138, w: 96, h: 84, walkX: 420 },
  { id: 'drawer', label: 'Desk Drawer', hint: 'Something rattles inside', x: 608, y: 408, w: 148, h: 84, walkX: 682 },
  { id: 'cat', label: 'Marmalade the Cat', hint: 'Asleep on the rug', x: 688, y: 486, w: 116, h: 78, walkX: 746 },
  { id: 'door', label: 'Lamp Room Door', hint: 'Up the winding stair', x: 1050, y: 130, w: 160, h: 392, walkX: 1010 },
  { id: 'lamp', label: 'The Great Lamp', hint: 'Light it before night falls', x: 1078, y: 168, w: 112, h: 118, walkX: 1010, needsDoor: true },
];

export const DIALOGUE = {
  intro: ['Brin', 'Dusk already. The lamp must burn tonight, or the ships will miss the rocks.'],
  oilFound: ['Brin', 'Oil — the lamp drinks a gallon a night. One thing found.'],
  oilAgain: ['Brin', 'The shelf is bare now. The oil is in my pocket.'],
  drawer: ['Brin', 'Matches! Dry ones, too. The drawer always keeps a box.'],
  drawerAgain: ['Brin', 'Empty drawer. Only dust and a drawing of a fish.'],
  catBefore: ['Marmalade', 'Mrrp. (The cat sleeps on, one ear twitching.)'],
  catAfterOil: ['Marmalade', 'Mrrp! (She stretches, bats at the rug — something brass glints beneath it.)'],
  catKey: ['Brin', 'The lamp-room key! Marmalade, you clever thief — you hid it all along.'],
  catAfterKey: ['Marmalade', 'Purrr. (She curls up, pleased with herself.)'],
  window: ['Brin', 'Grey water, grey sky. The first stars will be out soon. Hurry.'],
  doorLocked: ['Brin', 'Locked tight. The lamp-room key is missing — where did I leave it?'],
  doorUnlocked: ['Brin', 'The key turns! The stair winds up to the great lamp.'],
  doorAgain: ['Brin', 'The stair is open. The lamp waits at the top.'],
  lampNeedOil: ['Brin', 'The lamp is dry. It needs oil first.'],
  lampNeedMatches: ['Brin', 'Oil is in, but I have nothing to light it with. Matches!'],
  lampLit: ['Brin', 'Burn, little sun. Burn for every ship out there.'],
  walkBlocked: ['Brin', 'Not yet — one thing at a time.'],
};

/** A fresh game state. */
export function freshState() {
  return {
    screen: 'title', // title | play | end | fail
    timeLeft: DUSK_SECONDS,
    keeperX: 640,
    keeperTarget: null,
    keeperFacing: 1,
    walking: false,
    walkStep: 0,
    pendingUse: null,
    inventory: [],
    hasOil: false,
    hasMatches: false,
    hasKey: false,
    keyRevealed: false,
    doorOpen: false,
    lampLit: false,
    lampOiled: false,
    dialogue: null, // { speaker, text }
    dialogueUntil: 0,
    hoverHotspot: null,
    focusedHotspot: 0,
    message: '',
    muted: false,
    startedAt: 0,
    elapsed: 0,
    titleBob: 0,
  };
}
