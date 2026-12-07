// The Last Light of Gull Rock — the interface over the scene. One job: the
// dialogue bar, the inventory strip, the hotspot glints, the custom cursor,
// and the ending card. The painted scene itself lives in art.js.

import { ITEMS, PALETTE } from './config.js';
import { currentLine } from './world.js';
import { drawScene } from './art.js';

/** Soft pulsing dots over the things Wren can use, so they read as usable. */
function drawGlints(ctx, state, tick) {
  const spots = [
    { id: 'lamp', x: 690, y: 200 },
    { id: 'oilcan', x: 215, y: 440 },
    { id: 'drawer', x: 238, y: 530 },
    { id: 'logbook', x: 1132, y: 140 },
    { id: 'crank', x: 1140, y: 470 },
    { id: 'bram', x: 842, y: 420 },
  ];
  for (const spot of spots) {
    if (spot.id === 'oilcan' && state.oilTaken) continue;
    if (spot.id === 'logbook' && (state.hasLogbook || state.gaveLogbook)) continue;
    const pulse = 0.45 + 0.35 * Math.sin(tick * 2 + spot.x);
    ctx.fillStyle = `rgba(255, 220, 140, ${pulse})`;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 220, 140, ${pulse * 0.7})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 12, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** The dialogue bar: speaker in amber, line in cream, a hint to turn the page. */
function drawDialogue(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  const [speaker, text] = line;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(24, 596, 1232, 72);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 596, 1232, 72);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(speaker, 48, 608);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '21px Georgia, serif';
  wrapText(ctx, text, 48, 634, 1140, 26);
  ctx.fillStyle = 'rgba(242, 232, 213, 0.55)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue', 1232, 648);
  ctx.textAlign = 'left';
}

/** Wrap one paragraph into the dialogue bar without splitting words. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

/** The inventory strip: two or three slots, each object drawn, selected raised. */
function drawInventory(ctx, state, hoverItem) {
  ctx.fillStyle = 'rgba(10, 12, 20, 0.88)';
  ctx.fillRect(0, 672, 1280, 48);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 672, 1280, 2);
  ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Wren\u2019s pockets', 24, 697);
  for (let i = 0; i < 3; i += 1) {
    const sx = 548 + i * 76;
    const sy = 678;
    const item = state.inventory[i];
    const selected = item && state.selected === item;
    const hovered = item && hoverItem === item;
    ctx.fillStyle = selected ? 'rgba(255, 200, 87, 0.25)' : 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(sx, sy, 64, 36);
    ctx.strokeStyle = selected ? PALETTE.amber : hovered ? '#a89a7a' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.strokeRect(sx, sy, 64, 36);
    if (item) drawItemIcon(ctx, item, sx + 32, sy + 18);
  }
  if (state.inventory.length === 0) {
    ctx.fillStyle = 'rgba(242, 232, 213, 0.4)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('empty pockets — look around the room', 800, 697);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(242, 232, 213, 0.45)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('M mute · 1–3 select · Esc put away', 1256, 697);
  ctx.textAlign = 'left';
}

/** A small painted icon for each inventory object. */
function drawItemIcon(ctx, item, cx, cy) {
  if (item === 'oil') {
    ctx.fillStyle = '#9a9da4';
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 10);
    ctx.lineTo(cx - 12, cy - 6);
    ctx.quadraticCurveTo(cx - 12, cy - 12, cx - 4, cy - 12);
    ctx.lineTo(cx + 8, cy - 12);
    ctx.quadraticCurveTo(cx + 14, cy - 12, cx + 14, cy - 4);
    ctx.lineTo(cx + 14, cy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6a6d74';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 14, cy - 6);
    ctx.lineTo(cx + 22, cy - 12);
    ctx.stroke();
  } else if (item === 'key') {
    ctx.strokeStyle = '#ffd778';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 4, 6, 0, Math.PI * 2);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 14, cy + 8);
    ctx.moveTo(cx + 8, cy + 4);
    ctx.lineTo(cx + 12, cy + 8);
    ctx.stroke();
  } else if (item === 'logbook') {
    ctx.fillStyle = '#7a2e22';
    ctx.fillRect(cx - 12, cy - 10, 24, 20);
    ctx.fillStyle = '#a83a28';
    ctx.fillRect(cx - 12, cy - 10, 5, 20);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 5, cy - 5, 12, 10);
  }
}

/** The ending card, once the light is back over Gull Rock. */
function drawEnding(ctx, state) {
  if (!state.completed) return;
  ctx.fillStyle = 'rgba(8, 10, 18, 0.55)';
  ctx.fillRect(0, 0, 1280, 596);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('The light is back over Gull Rock.', 640, 260);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('Wren lit the lamp. The Maribel — and two ships behind her — came home.', 640, 310);
  ctx.textAlign = 'left';
}

/** The title card on the opening frame, naming the game and its goal. */
function drawTitle(ctx, state) {
  if (state.tick > 0.1 && state.dialogue.length > 0) return;
  if (state.tick > 6) return;
  ctx.fillStyle = 'rgba(8, 10, 18, 0.62)';
  ctx.fillRect(0, 0, 1280, 596);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Last Light of Gull Rock', 640, 250);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('A point and click story in one stormy night.', 640, 300);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('Click the lamp room to walk. Talk to Bram. Light the lamp before midnight.', 640, 350);
  ctx.textAlign = 'left';
}

/** The custom cursor: a ring, a verb, and the name of what it rests on. */
function drawCursor(ctx, mouse, cursorLabel, hotspotLabel) {
  if (mouse.x < 0 || mouse.y < 0) return;
  ctx.strokeStyle = 'rgba(255, 220, 140, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 220, 140, 0.9)';
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, 2.5, 0, Math.PI * 2);
  ctx.fill();
  if (cursorLabel) {
    ctx.font = 'bold 15px Georgia, serif';
    const label = hotspotLabel ? `${cursorLabel} · ${hotspotLabel}` : cursorLabel;
    const width = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(12, 14, 24, 0.85)';
    ctx.fillRect(mouse.x + 16, mouse.y - 22, width + 14, 24);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.strokeRect(mouse.x + 16, mouse.y - 22, width + 14, 24);
    ctx.fillStyle = PALETTE.amber;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, mouse.x + 23, mouse.y - 9);
  }
}

/** One frame: scene, glints, interface, cursor. */
export function render(ctx, state, mouse, cursor) {
  ctx.clearRect(0, 0, 1280, 720);
  drawScene(ctx, state, state.tick);
  drawGlints(ctx, state, state.tick);
  drawDialogue(ctx, state);
  drawInventory(ctx, state, mouse.hoverItem);
  drawEnding(ctx, state);
  drawTitle(ctx, state);
  drawCursor(ctx, mouse, cursor.label, cursor.hotspotLabel);
}
