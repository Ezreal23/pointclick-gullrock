// The Last Light of Gull Rock — the painted scene. One job: draw the lamp
// room, the storm outside it, and the two people in it. No images are loaded;
// every brush stroke is canvas code, so the game plays with no network.

import { FLOOR_TOP, PALETTE, WALK_Y } from './config.js';

/** Deterministic pseudo-random from an integer, so a shot renders the same. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The stone wall, the floorboards, and the warm dark of the room. */
function drawRoom(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR_TOP);
  g.addColorStop(0, PALETTE.wall);
  g.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, FLOOR_TOP);

  // Stone courses, faint, so the wall reads as old masonry.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 2;
  for (let y = 46; y < FLOOR_TOP; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
    for (let x = (y % 92 === 0 ? 0 : 60); x < 1280; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 46);
      ctx.stroke();
    }
  }

  // Floorboards.
  const fg = ctx.createLinearGradient(0, FLOOR_TOP, 0, 720);
  fg.addColorStop(0, PALETTE.floor);
  fg.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = fg;
  ctx.fillRect(0, FLOOR_TOP, 1280, 720 - FLOOR_TOP);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_TOP + 28; y < 720; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(0, FLOOR_TOP, 1280, 6);
}

/** The arched window: dusk sky, a grey sea, rain on the glass. */
function drawWindow(ctx, state, tick) {
  const { x, y, w, h } = { x: 400, y: 80, w: 220, h: 320 };
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();

  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, state.lit ? '#7a6a8a' : PALETTE.sky);
  sky.addColorStop(0.55, '#4a5a74');
  sky.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // A low moon, half drowned in cloud.
  ctx.fillStyle = 'rgba(232, 222, 190, 0.85)';
  ctx.beginPath();
  ctx.arc(x + 158, y + 62, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(44, 62, 87, 0.7)';
  ctx.beginPath();
  ctx.arc(x + 150, y + 56, 18, 0, Math.PI * 2);
  ctx.fill();

  // The sea: layered wave strokes, darker as the light goes out.
  ctx.strokeStyle = state.lit ? '#3d6a8a' : '#274b66';
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row += 1) {
    const wy = y + 218 + row * 22;
    ctx.beginPath();
    for (let px = x; px <= x + w; px += 8) {
      const wave = Math.sin((px + tick * (2 + row) + row * 40) * 0.03) * 5;
      if (px === x) ctx.moveTo(px, wy + wave);
      else ctx.lineTo(px, wy + wave);
    }
    ctx.stroke();
  }
  ctx.fillStyle = state.lit ? '#2c5672' : PALETTE.sea;
  ctx.fillRect(x, y + 300, w, h - 300);

  // Rain on the glass, seeded so a staged shot is identical every time.
  const rain = seeded(7);
  ctx.strokeStyle = 'rgba(157, 184, 214, 0.5)';
  ctx.lineWidth = 1.5;
  const drops = state.lit ? 26 : 46;
  for (let i = 0; i < drops; i += 1) {
    const rx = x + rain() * w;
    const ry = y + ((rain() * h + tick * (30 + rain() * 40)) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 14);
    ctx.stroke();
  }
  ctx.restore();

  // Stone arch and mullions over the glass.
  ctx.strokeStyle = '#232733';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 8);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 210);
  ctx.lineTo(x + w, y + 210);
  ctx.stroke();
}

/** The great brass lamp: the room's focal point, dark, oiled, or lit. */
function drawLamp(ctx, state) {
  const cx = 690;
  // Warm pool of light on the floor when the lamp is oiled or lit.
  if (state.oiled || state.lit) {
    const glow = ctx.createRadialGradient(cx, 300, 20, cx, 300, 330);
    glow.addColorStop(0, state.lit ? 'rgba(255, 205, 110, 0.55)' : 'rgba(255, 190, 90, 0.22)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 330, 0, 660, 620);
  }
  // Pedestal.
  ctx.fillStyle = '#2a2e3d';
  ctx.fillRect(cx - 58, 470, 116, 86);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 66, 462, 132, 12);
  // Brass column and rings.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 14, 380, 28, 84);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 22, 376, 44, 10);
  ctx.fillRect(cx - 22, 448, 44, 10);
  // The glass: dark when unlit, amber when oiled, blazing when lit.
  const glass = ctx.createLinearGradient(cx - 44, 180, cx + 44, 380);
  if (state.lit) {
    glass.addColorStop(0, '#fff3c4');
    glass.addColorStop(0.5, PALETTE.lampGlass);
    glass.addColorStop(1, '#e8a83a');
  } else if (state.oiled) {
    glass.addColorStop(0, '#a87f3a');
    glass.addColorStop(0.5, '#8a6a30');
    glass.addColorStop(1, '#5a4420');
  } else {
    glass.addColorStop(0, '#3a3f4a');
    glass.addColorStop(0.5, '#2c3040');
    glass.addColorStop(1, '#1c2029');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(cx - 44, 380);
  ctx.lineTo(cx - 34, 220);
  ctx.quadraticCurveTo(cx, 168, cx + 34, 220);
  ctx.lineTo(cx + 44, 380);
  ctx.closePath();
  ctx.fill();
  // Lens facets.
  ctx.strokeStyle = state.lit ? 'rgba(255, 240, 190, 0.9)' : 'rgba(220, 200, 150, 0.35)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 14, 210);
    ctx.lineTo(cx + i * 17, 372);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - 40, 280);
  ctx.lineTo(cx + 40, 280);
  ctx.moveTo(cx - 42, 330);
  ctx.lineTo(cx + 42, 330);
  ctx.stroke();
  // Brass cap and finial.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 40, 218);
  ctx.quadraticCurveTo(cx, 158, cx + 40, 218);
  ctx.lineTo(cx + 30, 196);
  ctx.quadraticCurveTo(cx, 150, cx - 30, 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, 158, 8, 0, Math.PI * 2);
  ctx.fill();
  // When lit, a beam sweeps out of the window, slow and wide.
  if (state.lit) {
    const angle = Math.sin(state.beamAngle) * 0.35;
    ctx.save();
    ctx.translate(cx, 300);
    ctx.rotate(-Math.PI / 2 + angle);
    const beam = ctx.createLinearGradient(0, 0, 0, -560);
    beam.addColorStop(0, 'rgba(255, 225, 150, 0.75)');
    beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(150, -560);
    ctx.lineTo(-150, -560);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** Workbench, oil can, drawer, shelf, logbook, tide chart, crank, door. */
function drawFurniture(ctx, state, tick) {
  // Door, bolted against the gale.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(24, 300, 80, 256);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 300, 80, 256);
  ctx.beginPath();
  ctx.moveTo(24, 380);
  ctx.lineTo(104, 380);
  ctx.moveTo(24, 470);
  ctx.lineTo(104, 470);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(24, 420, 80, 10);
  ctx.beginPath();
  ctx.arc(92, 428, 6, 0, Math.PI * 2);
  ctx.fill();

  // Workbench.
  ctx.fillStyle = '#6a4a2f';
  ctx.fillRect(130, 478, 210, 16);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(140, 494, 12, 62);
  ctx.fillRect(318, 494, 12, 62);
  // Drawer in the bench front.
  ctx.fillStyle = state.drawerOpen ? '#3a2a1a' : '#5a3d24';
  ctx.fillRect(176, 506, 124, 48);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(176, 506, 124, 48);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(238, 530, 6, 0, Math.PI * 2);
  ctx.fill();
  // The brass key, glinting in the open drawer — only while it is still there.
  if (state.drawerOpen && !state.keyTaken) {
    const glint = 0.6 + 0.4 * Math.sin(tick * 0.05);
    ctx.strokeStyle = `rgba(255, 215, 120, ${glint})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(238, 522, 8, 0, Math.PI * 2);
    ctx.moveTo(238, 530);
    ctx.lineTo(238, 548);
    ctx.moveTo(238, 542);
    ctx.lineTo(248, 542);
    ctx.stroke();
  }

  // Oil can on the bench, until Wren takes it.
  if (!state.oilTaken) {
    ctx.fillStyle = '#7a7d84';
    ctx.beginPath();
    ctx.moveTo(196, 478);
    ctx.lineTo(196, 446);
    ctx.quadraticCurveTo(196, 434, 210, 434);
    ctx.lineTo(236, 434);
    ctx.quadraticCurveTo(250, 434, 250, 448);
    ctx.lineTo(250, 478);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a5d64';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(250, 446);
    ctx.lineTo(268, 428);
    ctx.stroke();
    ctx.fillStyle = '#3a3d44';
    ctx.fillRect(206, 428, 18, 8);
  }

  // Tide chart, pinned to the wall.
  ctx.save();
  ctx.translate(966, 189);
  ctx.rotate(-0.02);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(-46, -62, 92, 124);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-46, -62, 92, 124);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    for (let px = -36; px <= 36; px += 6) {
      const wave = Math.sin((px + row * 30) * 0.12) * 6;
      if (px === -36) ctx.moveTo(px, -28 + row * 28 + wave);
      else ctx.lineTo(px, -28 + row * 28 + wave);
    }
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-36, 44, 30, 4);
  ctx.fillRect(-36, 52, 20, 4);
  ctx.restore();

  // Shelf with the logbook.
  ctx.fillStyle = '#54371f';
  ctx.fillRect(1060, 172, 190, 12);
  ctx.fillRect(1072, 184, 10, 26);
  ctx.fillRect(1228, 184, 10, 26);
  if (!state.hasLogbook && !state.gaveLogbook) {
    ctx.fillStyle = '#7a2e22';
    ctx.fillRect(1096, 128, 72, 44);
    ctx.fillStyle = '#a83a28';
    ctx.fillRect(1096, 128, 10, 44);
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(1160, 134, 6, 32);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.strokeRect(1112, 140, 34, 20);
  }

  // The crank wheel, brass on the wall, turning when Wren works it.
  const crankX = 1140;
  const crankY = 470;
  ctx.save();
  ctx.translate(crankX, crankY);
  ctx.rotate(state.crankAngle);
  ctx.strokeStyle = state.crankUnlocked ? PALETTE.brass : '#5a5d64';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(crankX, crankY, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2e3d';
  ctx.fillRect(crankX - 8, crankY + 62, 16, 26);
}

/** Wren, the apprentice: red coat, yellow scarf, dark bob — readable by silhouette. */
export function drawWren(ctx, x, facing, walkPhase, moving) {
  const bob = moving ? Math.sin(walkPhase) * 3 : Math.sin(walkPhase * 0.3) * 1;
  const legSwing = moving ? Math.sin(walkPhase) * 10 : 0;
  const dir = facing === 'left' ? -1 : 1;
  ctx.save();
  ctx.translate(x, WALK_Y - bob);
  ctx.scale(dir, 1);
  // Legs.
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.lineTo(-legSwing, 0);
  ctx.moveTo(0, -58);
  ctx.lineTo(legSwing, 0);
  ctx.stroke();
  // Red coat.
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath();
  ctx.moveTo(-16, -58);
  ctx.lineTo(-13, -118);
  ctx.quadraticCurveTo(0, -126, 13, -118);
  ctx.lineTo(16, -58);
  ctx.closePath();
  ctx.fill();
  // Yellow scarf, trailing.
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(-4, -118, 26, 9);
  ctx.beginPath();
  ctx.moveTo(18, -114);
  ctx.lineTo(34 + (moving ? Math.sin(walkPhase) * 4 : 0), -104);
  ctx.lineTo(18, -104);
  ctx.closePath();
  ctx.fill();
  // Head and dark bob.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(2, -136, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(0, -138, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14, -140, 6, 22);
  ctx.fillRect(8, -140, 6, 22);
  // Arm reaching toward what she works on.
  ctx.strokeStyle = PALETTE.red;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -106);
  ctx.lineTo(22, -92);
  ctx.stroke();
  ctx.restore();
}

/** Bram, the old keeper: navy coat, grey beard, flat cap, leaning on his years. */
export function drawBram(ctx, x) {
  ctx.save();
  ctx.translate(x, WALK_Y);
  // Legs and long navy coat.
  ctx.fillStyle = PALETTE.navy;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-15, -128);
  ctx.quadraticCurveTo(0, -136, 15, -128);
  ctx.lineTo(18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c2a3a';
  ctx.fillRect(-18, -46, 36, 8);
  // Beard.
  ctx.fillStyle = '#d8d8d0';
  ctx.beginPath();
  ctx.moveTo(-10, -150);
  ctx.quadraticCurveTo(0, -118, 10, -150);
  ctx.quadraticCurveTo(6, -128, 0, -126);
  ctx.quadraticCurveTo(-6, -128, -10, -150);
  ctx.closePath();
  ctx.fill();
  // Head and cap.
  ctx.fillStyle = '#d8b28a';
  ctx.beginPath();
  ctx.arc(0, -152, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22303f';
  ctx.beginPath();
  ctx.arc(0, -156, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14, -158, 28, 5);
  // Cane.
  ctx.strokeStyle = '#6a4a2f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(20, -60);
  ctx.lineTo(26, 0);
  ctx.stroke();
  ctx.restore();
}

/** The whole scene, in draw order: room, window, furniture, lamp, people. */
export function drawScene(ctx, state, tick) {
  drawRoom(ctx);
  drawWindow(ctx, state, tick);
  drawFurniture(ctx, state, tick);
  drawLamp(ctx, state);
  drawBram(ctx, 842);
  drawWren(ctx, state.wrenX, state.facing, state.walkPhase, state.moving);
}
