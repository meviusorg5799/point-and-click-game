// The painted scene: the keeper's cottage at dusk — wall, window on the sea,
// shelf, desk, fireplace, rug and the lamp-room door. All art is drawn here.
import { FLOOR_Y, INVENTORY_Y, VIEW_W } from './config.js';

function roundedRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** The dusk sky, sea and lighthouse seen through the cottage window. */
function drawWindowView(g, lit) {
  const x = 60, y = 70, w = 220, h = 250;
  const sky = g.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#2b3a6e');
  sky.addColorStop(0.55, '#c96a4a');
  sky.addColorStop(0.8, '#e8a35c');
  sky.addColorStop(1, '#3a4a7a');
  g.fillStyle = sky;
  g.fillRect(x, y, w, h);
  // Low sun, half sunk.
  g.fillStyle = '#ffd98a';
  g.beginPath();
  g.arc(x + 150, y + 168, 26, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,217,138,0.35)';
  g.beginPath();
  g.arc(x + 150, y + 168, 44, 0, Math.PI * 2);
  g.fill();
  // Stars, first ones out.
  g.fillStyle = 'rgba(255,255,255,0.85)';
  const stars = [[24, 22], [70, 40], [120, 16], [190, 34], [96, 62], [160, 78], [40, 90]];
  for (const [sx, sy] of stars) { g.fillRect(x + sx, y + sy, 2, 2); }
  // Sea.
  g.fillStyle = '#274b63';
  g.fillRect(x, y + 190, w, h - 190);
  g.strokeStyle = 'rgba(232,163,92,0.6)';
  g.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    g.beginPath();
    g.moveTo(x + 12 + i * 8, y + 206 + i * 12);
    g.lineTo(x + 90 + i * 30, y + 206 + i * 12);
    g.stroke();
  }
  // The lighthouse on its rock, lamp dark until lit.
  g.fillStyle = '#1c2438';
  g.beginPath();
  g.moveTo(x + 52, y + 250);
  g.lineTo(x + 66, y + 196);
  g.lineTo(x + 92, y + 196);
  g.lineTo(x + 106, y + 250);
  g.closePath();
  g.fill();
  g.fillStyle = '#e8e0c8';
  g.fillRect(x + 58, y + 150, 42, 46);
  g.fillStyle = '#1c2438';
  g.fillRect(x + 58, y + 164, 42, 5);
  g.fillRect(x + 58, y + 180, 42, 5);
  g.fillStyle = lit ? '#ffe9a8' : '#3a3f52';
  g.fillRect(x + 64, y + 138, 30, 14);
  if (lit) {
    g.fillStyle = 'rgba(255,233,168,0.5)';
    g.beginPath();
    g.moveTo(x + 64, y + 145);
    g.lineTo(x + 10, y + 118);
    g.lineTo(x + 10, y + 172);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(x + 94, y + 145);
    g.lineTo(x + 214, y + 118);
    g.lineTo(x + 214, y + 172);
    g.closePath();
    g.fill();
  }
  // Window frame and crossbars.
  g.strokeStyle = '#4a3220';
  g.lineWidth = 10;
  g.strokeRect(x, y, w, h);
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(x + w / 2, y);
  g.lineTo(x + w / 2, y + h);
  g.moveTo(x, y + h / 2);
  g.lineTo(x + w, y + h / 2);
  g.stroke();
}

/** The cottage interior behind the keeper. `state` decides door/lamp/oil/cat. */
export function drawScene(g, state) {
  // Wall.
  const wall = g.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#5d4a68');
  wall.addColorStop(1, '#7a5a52');
  g.fillStyle = wall;
  g.fillRect(0, 0, VIEW_W, FLOOR_Y);
  // Wall planks.
  g.strokeStyle = 'rgba(0,0,0,0.12)';
  g.lineWidth = 2;
  for (let y = 40; y < FLOOR_Y; y += 46) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(VIEW_W, y); g.stroke();
  }
  // Floor.
  g.fillStyle = '#6b4a2f';
  g.fillRect(0, FLOOR_Y, VIEW_W, INVENTORY_Y - FLOOR_Y);
  g.strokeStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < VIEW_W; x += 90) {
    g.beginPath(); g.moveTo(x, FLOOR_Y); g.lineTo(x - 24, INVENTORY_Y); g.stroke();
  }
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.fillRect(0, FLOOR_Y, VIEW_W, 6);

  drawWindowView(g, state.lampLit);

  // Shelf with the oil can.
  g.fillStyle = '#4a3220';
  g.fillRect(340, 222, 220, 12);
  g.fillStyle = '#3a2818';
  g.fillRect(352, 234, 10, 26);
  g.fillRect(538, 234, 10, 26);
  if (!state.hasOil) {
    g.fillStyle = '#c98f2e';
    g.fillRect(392, 168, 56, 54);
    g.fillStyle = '#8a5f14';
    g.fillRect(392, 168, 56, 10);
    g.strokeStyle = '#8a5f14';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(448, 182);
    g.quadraticCurveTo(470, 168, 460, 148);
    g.stroke();
    g.fillStyle = '#e8c15a';
    g.fillRect(404, 150, 16, 14);
    // A warm glint so the can reads as usable.
    g.fillStyle = 'rgba(255,240,180,0.7)';
    g.fillRect(400, 176, 6, 38);
  }
  // A jar and a book keep the shelf a shelf.
  g.fillStyle = '#7a8a9a';
  g.fillRect(490, 190, 26, 32);
  g.fillStyle = '#5a3a2a';
  g.fillRect(520, 182, 12, 40);
  g.fillStyle = '#c96a4a';
  g.fillRect(522, 182, 8, 40);

  // Desk and drawer.
  g.fillStyle = '#4a3220';
  g.fillRect(560, 380, 280, 16);
  g.fillStyle = '#3a2818';
  g.fillRect(572, 396, 12, 124);
  g.fillRect(816, 396, 12, 124);
  g.fillStyle = '#5d4128';
  roundedRect(g, 608, 408, 148, 84, 6);
  g.fill();
  g.strokeStyle = '#2e1e10';
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = '#e8c15a';
  g.beginPath();
  g.arc(682, 450, 7, 0, Math.PI * 2);
  g.fill();
  // Inkwell and papers on the desk.
  g.fillStyle = '#2e3440';
  g.fillRect(588, 356, 22, 24);
  g.fillStyle = '#f2e3c2';
  g.save();
  g.translate(760, 372);
  g.rotate(-0.08);
  g.fillRect(-32, -12, 64, 24);
  g.restore();

  // Fireplace with a low fire.
  g.fillStyle = '#3a3f52';
  g.fillRect(856, 280, 160, 240);
  g.fillStyle = '#1c1c26';
  roundedRect(g, 884, 380, 104, 140, 8);
  g.fill();
  const flame = 0.85 + Math.sin(state.elapsed * 6) * 0.15;
  g.fillStyle = `rgba(232,120,40,${0.55 * flame})`;
  g.beginPath();
  g.moveTo(912, 500);
  g.quadraticCurveTo(900, 450, 926, 420);
  g.quadraticCurveTo(940, 452, 956, 470);
  g.quadraticCurveTo(972, 480, 960, 500);
  g.closePath();
  g.fill();
  g.fillStyle = `rgba(255,200,90,${0.8 * flame})`;
  g.beginPath();
  g.moveTo(924, 500);
  g.quadraticCurveTo(922, 470, 936, 452);
  g.quadraticCurveTo(948, 472, 946, 500);
  g.closePath();
  g.fill();
  g.fillStyle = '#2e1e10';
  g.fillRect(884, 500, 104, 10);
  // Mantel: a ship in a bottle, a clock.
  g.fillStyle = '#4a3220';
  g.fillRect(848, 268, 176, 12);
  g.fillStyle = '#c96a4a';
  g.beginPath();
  g.arc(896, 248, 14, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e8e0c8';
  g.beginPath();
  g.arc(960, 250, 12, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#2e1e10';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(960, 250); g.lineTo(960, 240);
  g.moveTo(960, 250); g.lineTo(968, 254);
  g.stroke();

  // Rug.
  g.fillStyle = '#8a3a3a';
  roundedRect(g, 470, 540, 340, 66, 30);
  g.fill();
  g.strokeStyle = '#e8c15a';
  g.lineWidth = 3;
  roundedRect(g, 486, 550, 308, 46, 22);
  g.stroke();
  // The key glints under the rug once the cat reveals it.
  if (state.keyRevealed && !state.hasKey) {
    g.fillStyle = '#e8c15a';
    g.save();
    g.translate(560, 596);
    g.rotate(-0.4);
    g.fillRect(-16, -3, 32, 6);
    g.fillRect(8, -3, 4, 10);
    g.fillRect(14, -3, 4, 8);
    g.restore();
    g.fillStyle = 'rgba(255,240,180,0.6)';
    g.beginPath();
    g.arc(560, 596, 18 + Math.sin(state.elapsed * 4) * 4, 0, Math.PI * 2);
    g.fill();
  }

  // Lamp-room door, arched, with a winding stair behind it once open.
  g.fillStyle = '#2e1e10';
  g.beginPath();
  g.moveTo(1050, 522);
  g.lineTo(1050, 190);
  g.quadraticCurveTo(1130, 110, 1210, 190);
  g.lineTo(1210, 522);
  g.closePath();
  g.fill();
  if (state.doorOpen) {
    const glow = g.createLinearGradient(0, 150, 0, 522);
    glow.addColorStop(0, '#3a2a4a');
    glow.addColorStop(1, '#1c1426');
    g.fillStyle = glow;
    g.beginPath();
    g.moveTo(1062, 522);
    g.lineTo(1062, 196);
    g.quadraticCurveTo(1130, 128, 1198, 196);
    g.lineTo(1198, 522);
    g.closePath();
    g.fill();
    // The great lamp glowing at the top of the stair.
    g.fillStyle = state.lampLit ? '#ffe9a8' : '#c98f2e';
    g.fillRect(1106, 176, 48, 40);
    g.fillStyle = '#2e1e10';
    g.fillRect(1100, 168, 60, 8);
    g.fillRect(1100, 216, 60, 8);
    if (state.lampLit) {
      g.fillStyle = 'rgba(255,233,168,0.45)';
      g.beginPath();
      g.moveTo(1130, 196);
      g.lineTo(1062, 150);
      g.lineTo(1062, 242);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(1130, 196);
      g.lineTo(1198, 150);
      g.lineTo(1198, 242);
      g.closePath();
      g.fill();
    }
    // Stair steps winding down.
    g.strokeStyle = 'rgba(232,193,90,0.5)';
    g.lineWidth = 3;
    for (let i = 0; i < 6; i += 1) {
      g.beginPath();
      g.moveTo(1078 + i * 4, 300 + i * 34);
      g.lineTo(1182 - i * 4, 300 + i * 34);
      g.stroke();
    }
  } else {
    g.fillStyle = '#5d4128';
    g.beginPath();
    g.moveTo(1062, 522);
    g.lineTo(1062, 196);
    g.quadraticCurveTo(1130, 128, 1198, 196);
    g.lineTo(1198, 522);
    g.closePath();
    g.fill();
    g.strokeStyle = '#2e1e10';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(1130, 140);
    g.lineTo(1130, 522);
    g.stroke();
    g.fillStyle = '#e8c15a';
    g.beginPath();
    g.arc(1190, 340, 8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#3a2818';
    g.beginPath();
    g.arc(1190, 340, 3, 0, Math.PI * 2);
    g.fill();
  }
}
