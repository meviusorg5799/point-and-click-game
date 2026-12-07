// Rendering: the keeper, the cat, hotspot hints, the inventory strip,
// the dialogue box, the dusk timer, and the title / end / fail screens.
import { DUSK_SECONDS, FLOOR_Y, INVENTORY_Y, ITEMS, VIEW_H, VIEW_W } from './config.js';
import { drawItemIcon, MAX_SLOTS } from './inventory.js';
import { drawScene } from './scene.js';
import { activeHotspots } from './hotspots.js';

function roundedRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Marmalade the cat, asleep on the rug — she wakes when the oil is found. */
function drawCat(g, state) {
  const x = 746;
  const y = 528;
  const awake = state.hasOil;
  const bob = awake ? Math.sin(state.elapsed * 2) * 2 : Math.sin(state.elapsed * 0.8) * 1.5;
  g.save();
  g.translate(x, y + bob);
  // Body: a curled orange loaf.
  g.fillStyle = '#d98a3a';
  g.beginPath();
  g.ellipse(0, 0, 46, 22, 0, 0, Math.PI * 2);
  g.fill();
  // Stripes.
  g.strokeStyle = '#a8641f';
  g.lineWidth = 4;
  for (let i = -2; i <= 2; i += 1) {
    g.beginPath();
    g.moveTo(i * 14, -18);
    g.lineTo(i * 14, -8);
    g.stroke();
  }
  // Head.
  g.fillStyle = '#d98a3a';
  g.beginPath();
  g.arc(38, -14, 17, 0, Math.PI * 2);
  g.fill();
  // Ears.
  g.beginPath();
  g.moveTo(26, -26); g.lineTo(30, -38); g.lineTo(38, -27);
  g.moveTo(42, -28); g.lineTo(48, -38); g.lineTo(52, -25);
  g.fill();
  // Tail, curled round.
  g.strokeStyle = '#d98a3a';
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(-44, 4);
  g.quadraticCurveTo(-58, 14, -40, 18);
  g.stroke();
  if (awake) {
    g.fillStyle = '#1c2438';
    g.beginPath(); g.arc(32, -16, 2.5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(44, -16, 2.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#a8641f';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(24, -6); g.lineTo(34, -6); g.stroke();
    g.beginPath(); g.moveTo(42, -6); g.lineTo(52, -6); g.stroke();
  } else {
    g.strokeStyle = '#1c2438';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(28, -16); g.quadraticCurveTo(32, -13, 36, -16); g.stroke();
    g.beginPath(); g.moveTo(40, -16); g.quadraticCurveTo(44, -13, 48, -16); g.stroke();
  }
  g.restore();
}

/** Keeper Brin: a small cloaked figure with a brass lantern, readable by silhouette. */
function drawKeeper(g, state) {
  const x = state.keeperX;
  const bob = state.walking ? Math.abs(Math.sin(state.walkStep * 10)) * 3 : Math.sin(state.elapsed * 1.5) * 1;
  const y = FLOOR_Y + 46 - bob;
  g.save();
  g.translate(x, y);
  // Lantern glow.
  const glow = g.createRadialGradient(0, -52, 4, 0, -52, 70);
  glow.addColorStop(0, 'rgba(255,220,130,0.35)');
  glow.addColorStop(1, 'rgba(255,220,130,0)');
  g.fillStyle = glow;
  g.beginPath();
  g.arc(0, -52, 70, 0, Math.PI * 2);
  g.fill();
  // Cloak.
  g.fillStyle = '#3a5a7a';
  g.beginPath();
  g.moveTo(0, -96);
  g.quadraticCurveTo(20, -70, 22, -18);
  g.lineTo(-22, -18);
  g.quadraticCurveTo(-20, -70, 0, -96);
  g.closePath();
  g.fill();
  g.strokeStyle = '#e8c15a';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-18, -26);
  g.lineTo(18, -26);
  g.stroke();
  // Head and wide-brimmed hat.
  g.fillStyle = '#e8b98a';
  g.beginPath();
  g.arc(0, -104, 13, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#2e3440';
  g.beginPath();
  g.ellipse(0, -112, 24, 6, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(-11, -128, 22, 18);
  // Beard.
  g.fillStyle = '#e8e0c8';
  g.beginPath();
  g.moveTo(-9, -96);
  g.quadraticCurveTo(0, -84, 9, -96);
  g.quadraticCurveTo(4, -88, 0, -88);
  g.quadraticCurveTo(-4, -88, -9, -96);
  g.fill();
  // Boots.
  g.fillStyle = '#2e1e10';
  g.fillRect(-16, -20, 12, 8);
  g.fillRect(4, -20, 12, 8);
  // Lantern in the forward hand.
  const handX = state.keeperFacing >= 0 ? 22 : -22;
  g.strokeStyle = '#2e1e10';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(handX * 0.7, -58);
  g.lineTo(handX, -46);
  g.stroke();
  g.fillStyle = '#e8c15a';
  g.fillRect(handX - 7, -46, 14, 18);
  g.fillStyle = '#ffe9a8';
  g.fillRect(handX - 4, -42, 8, 10);
  g.restore();
}

/** Pulsing rings and labels over the hotspots that answer the mouse. */
function drawHotspots(g, state) {
  const showAll = state.shotMode || state.hoverHotspot !== null;
  for (const h of activeHotspots(state)) {
    const hovered = state.hoverHotspot === h.id || state.focusedHotspot === h.id;
    const pulse = 0.5 + Math.sin(state.elapsed * 3 + h.x) * 0.2;
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    if (hovered || showAll) {
      g.strokeStyle = `rgba(255,233,168,${hovered ? 0.95 : 0.45 * pulse + 0.25})`;
      g.lineWidth = hovered ? 3 : 2;
      g.setLineDash([8, 6]);
      roundedRect(g, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
      g.stroke();
      g.setLineDash([]);
      // Label tag under the hotspot.
      g.font = 'bold 15px Georgia, serif';
      const label = h.label;
      const tw = g.measureText(label).width;
      const lx = Math.max(8, Math.min(VIEW_W - tw - 24, cx - tw / 2 - 8));
      const ly = h.y + h.h + 10;
      g.fillStyle = 'rgba(20,16,30,0.85)';
      roundedRect(g, lx, ly, tw + 16, 24, 6);
      g.fill();
      g.fillStyle = '#ffe9a8';
      g.fillText(label, lx + 8, ly + 17);
      if (hovered && h.hint) {
        g.font = '13px Georgia, serif';
        g.fillStyle = '#f2e3c2';
        g.fillText(h.hint, lx + 8, ly + 42);
      }
    } else {
      // A quiet sparkle so an unhovered hotspot still looks usable.
      g.fillStyle = `rgba(255,233,168,${0.35 + 0.3 * pulse})`;
      g.beginPath();
      g.arc(cx, h.y + 6, 3, 0, Math.PI * 2);
      g.fill();
    }
  }
}

function drawInventory(g, state) {
  g.fillStyle = '#1c1426';
  g.fillRect(0, INVENTORY_Y, VIEW_W, VIEW_H - INVENTORY_Y);
  g.fillStyle = '#e8c15a';
  g.fillRect(0, INVENTORY_Y, VIEW_W, 3);
  g.font = 'bold 15px Georgia, serif';
  g.fillStyle = '#f2e3c2';
  g.fillText('Satchel', 24, INVENTORY_Y + 44);
  for (let i = 0; i < MAX_SLOTS; i += 1) {
    const x = 120 + i * 76;
    const y = INVENTORY_Y + 6;
    g.fillStyle = 'rgba(255,255,255,0.08)';
    roundedRect(g, x, y, 64, 60, 8);
    g.fill();
    g.strokeStyle = 'rgba(232,193,90,0.5)';
    g.lineWidth = 2;
    g.stroke();
    const id = state.inventory[i];
    if (id) {
      drawItemIcon(g, id, x + 32, y + 22, 30);
      g.font = '11px Georgia, serif';
      g.fillStyle = '#f2e3c2';
      g.textAlign = 'center';
      g.fillText(ITEMS[id].name, x + 32, y + 53);
      g.textAlign = 'left';
    }
  }
  // Objective reminder on the right.
  g.font = 'italic 15px Georgia, serif';
  g.fillStyle = '#c9b896';
  g.textAlign = 'right';
  const done = ['oil', 'matches', 'key'].filter((k) => state['has' + k[0].toUpperCase() + k.slice(1)]).length;
  g.fillText(`Light the lamp before night falls — ${done} of 3 found`, VIEW_W - 24, INVENTORY_Y + 44);
  g.textAlign = 'left';
}

function drawDialogue(g, state) {
  if (!state.dialogue) return;
  // A top banner, so the keeper and the cat stay visible below it.
  const x = 300, y = 8, w = 680, h = 96;
  g.fillStyle = 'rgba(20,16,30,0.92)';
  roundedRect(g, x, y, w, h, 12);
  g.fill();
  g.strokeStyle = '#e8c15a';
  g.lineWidth = 2;
  g.stroke();
  g.font = 'bold 15px Georgia, serif';
  g.fillStyle = '#e8c15a';
  g.fillText(state.dialogue.speaker, x + 18, y + 26);
  g.font = '17px Georgia, serif';
  g.fillStyle = '#f2e3c2';
  wrapText(g, state.dialogue.text, x + 18, y + 54, w - 36, 22);
}

function wrapText(g, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (g.measureText(test).width > maxWidth && line) {
      g.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  g.fillText(line, x, cy);
}

/** The dusk timer: a sun sinking toward the horizon, top right. */
function drawTimer(g, state) {
  const x = VIEW_W - 190, y = 14, w = 170, h = 46;
  g.fillStyle = 'rgba(20,16,30,0.7)';
  roundedRect(g, x, y, w, h, 8);
  g.fill();
  const frac = Math.max(0, state.timeLeft / DUSK_SECONDS);
  g.fillStyle = frac < 0.25 ? '#c94a3a' : '#e8a35c';
  const barW = (w - 40) * frac;
  roundedRect(g, x + 30, y + 9, Math.max(0, barW), 10, 5);
  g.fill();
  g.fillStyle = '#ffd98a';
  g.beginPath();
  g.arc(x + 16, y + 14, 7, 0, Math.PI * 2);
  g.fill();
  g.font = '13px Georgia, serif';
  g.fillStyle = '#f2e3c2';
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  g.fillText(`${mins}:${String(secs).padStart(2, '0')} to night`, x + 30, y + 36);
}

function drawTitle(g, state) {
  g.fillStyle = 'rgba(16,12,28,0.55)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  g.textAlign = 'center';
  g.font = 'bold 64px Georgia, serif';
  g.fillStyle = '#ffe9a8';
  g.fillText('THE LANTERN KEEPER', VIEW_W / 2, 220);
  g.font = 'italic 22px Georgia, serif';
  g.fillStyle = '#f2e3c2';
  g.fillText('A point-and-click tale of one lamp, one keeper, and the coming night.', VIEW_W / 2, 262);
  g.font = '17px Georgia, serif';
  g.fillText('Find the oil, the matches and the lamp-room key — then light the lamp.', VIEW_W / 2, 300);
  g.fillText('Click a glowing thing to walk to it. Arrow keys walk, Tab picks, Enter uses.', VIEW_W / 2, 328);
  const bob = Math.sin(state.elapsed * 2) * 4;
  g.fillStyle = '#e8c15a';
  roundedRect(g, VIEW_W / 2 - 130, 380 + bob, 260, 56, 12);
  g.fill();
  g.fillStyle = '#1c1426';
  g.font = 'bold 22px Georgia, serif';
  g.fillText('Begin the evening', VIEW_W / 2, 416 + bob);
  g.font = '14px Georgia, serif';
  g.fillStyle = '#c9b896';
  g.fillText('Click anywhere, or press Enter', VIEW_W / 2, 470);
  g.textAlign = 'left';
}

function drawEnd(g, state) {
  // The beam sweeps out of the lighthouse window over the sea.
  g.fillStyle = 'rgba(16,12,28,0.45)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  g.save();
  g.translate(172, 212);
  g.rotate(-0.1 + Math.sin(state.elapsed * 0.5) * 0.06);
  const beam = g.createLinearGradient(0, 0, 500, 0);
  beam.addColorStop(0, 'rgba(255,233,168,0.55)');
  beam.addColorStop(1, 'rgba(255,233,168,0)');
  g.fillStyle = beam;
  g.beginPath();
  g.moveTo(0, -18);
  g.lineTo(520, -90);
  g.lineTo(520, 90);
  g.lineTo(0, 18);
  g.closePath();
  g.fill();
  g.restore();
  g.textAlign = 'center';
  g.font = 'bold 56px Georgia, serif';
  g.fillStyle = '#ffe9a8';
  g.fillText('THE LAMP IS LIT', VIEW_W / 2, 200);
  g.font = 'italic 21px Georgia, serif';
  g.fillStyle = '#f2e3c2';
  g.fillText('The beam turns over the grey water, and every ship out there finds its way home.', VIEW_W / 2, 244);
  g.font = '17px Georgia, serif';
  g.fillText('Keeper Brin did it with oil, matches and a key — and one clever cat.', VIEW_W / 2, 278);
  g.fillStyle = '#e8c15a';
  roundedRect(g, VIEW_W / 2 - 110, 330, 220, 50, 10);
  g.fill();
  g.fillStyle = '#1c1426';
  g.font = 'bold 20px Georgia, serif';
  g.fillText('Play again  (R)', VIEW_W / 2, 362);
  g.textAlign = 'left';
}

function drawFail(g, state) {
  g.fillStyle = 'rgba(10,8,20,0.72)';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  g.textAlign = 'center';
  g.font = 'bold 52px Georgia, serif';
  g.fillStyle = '#c9b896';
  g.fillText('NIGHT FELL', VIEW_W / 2, 240);
  g.font = 'italic 20px Georgia, serif';
  g.fillStyle = '#f2e3c2';
  g.fillText('The dark came down before the lamp was lit. The ships will wait —', VIEW_W / 2, 282);
  g.fillText('but a keeper never gives up. Try the evening again.', VIEW_W / 2, 312);
  g.fillStyle = '#e8c15a';
  roundedRect(g, VIEW_W / 2 - 110, 360, 220, 50, 10);
  g.fill();
  g.fillStyle = '#1c1426';
  g.font = 'bold 20px Georgia, serif';
  g.fillText('Try again  (R)', VIEW_W / 2, 392);
  g.textAlign = 'left';
}

/** Draw the whole game for the current state. */
export function render(g, state) {
  g.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(g, state);
  drawCat(g, state);
  if (state.screen === 'play' || state.screen === 'end' || state.screen === 'fail') {
    drawKeeper(g, state);
  }
  if (state.screen === 'play') {
    drawHotspots(g, state);
    drawTimer(g, state);
  }
  drawInventory(g, state);
  drawDialogue(g, state);
  if (state.screen === 'title') drawTitle(g, state);
  if (state.screen === 'end') drawEnd(g, state);
  if (state.screen === 'fail') drawFail(g, state);
}
