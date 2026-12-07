// The inventory strip: what the keeper carries, in pick-up order.
import { ITEMS } from './config.js';

export const MAX_SLOTS = 4;

/** Add an item id once; returns true when it was newly added. */
export function addItem(state, id) {
  if (state.inventory.includes(id)) return false;
  if (state.inventory.length >= MAX_SLOTS) return false;
  state.inventory.push(id);
  return true;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function itemName(id) {
  return (ITEMS[id] && ITEMS[id].name) || id;
}

/** Draw one inventory item icon (oil can, matches box, brass key) at x,y,size. */
export function drawItemIcon(g, id, x, y, s) {
  g.save();
  g.translate(x, y);
  if (id === 'oil') {
    g.fillStyle = '#c98f2e';
    g.fillRect(-s * 0.32, -s * 0.2, s * 0.64, s * 0.5);
    g.fillStyle = '#8a5f14';
    g.fillRect(-s * 0.32, -s * 0.2, s * 0.64, s * 0.1);
    g.strokeStyle = '#8a5f14';
    g.lineWidth = s * 0.07;
    g.beginPath();
    g.moveTo(s * 0.32, -s * 0.12);
    g.quadraticCurveTo(s * 0.52, -s * 0.28, s * 0.42, -s * 0.42);
    g.stroke();
    g.fillStyle = '#e8c15a';
    g.fillRect(-s * 0.1, -s * 0.42, s * 0.2, s * 0.14);
  } else if (id === 'matches') {
    g.fillStyle = '#b8452f';
    g.fillRect(-s * 0.4, -s * 0.3, s * 0.8, s * 0.6);
    g.fillStyle = '#f2e3c2';
    g.fillRect(-s * 0.4, -s * 0.3, s * 0.8, s * 0.22);
    g.fillStyle = '#3a2a1c';
    g.fillRect(-s * 0.28, -s * 0.02, s * 0.08, s * 0.24);
    g.fillRect(-s * 0.08, -s * 0.02, s * 0.08, s * 0.24);
    g.fillRect(s * 0.12, -s * 0.02, s * 0.08, s * 0.24);
    g.fillStyle = '#e8c15a';
    g.fillRect(-s * 0.28, -s * 0.06, s * 0.08, s * 0.06);
    g.fillRect(-s * 0.08, -s * 0.06, s * 0.08, s * 0.06);
    g.fillRect(s * 0.12, -s * 0.06, s * 0.08, s * 0.06);
  } else if (id === 'key') {
    g.strokeStyle = '#e8c15a';
    g.fillStyle = '#e8c15a';
    g.lineWidth = s * 0.09;
    g.beginPath();
    g.arc(-s * 0.22, 0, s * 0.2, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(-s * 0.02, 0);
    g.lineTo(s * 0.42, 0);
    g.stroke();
    g.fillRect(s * 0.28, 0, s * 0.06, s * 0.16);
    g.fillRect(s * 0.38, 0, s * 0.06, s * 0.12);
  }
  g.restore();
}
