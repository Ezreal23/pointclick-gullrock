// The Last Light of Gull Rock — the entry point. One job: size the canvas,
// run the loop, and stage a screenshot scene when the URL asks for one.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { freshState, update, cursorFor } from './world.js';
import { wireInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const state = shotName ? stageShot(shotName) : freshState();

const cursor = { label: null, hotspotLabel: null };
let framesPainted = 0;
let lastTime = performance.now();

const mouse = wireInput(canvas, state, {
  onHover: (hotspot, hoverItem) => {
    if (hoverItem) {
      cursor.label = state.selected === hoverItem ? 'Put away' : 'Use';
      cursor.hotspotLabel = hoverItem === 'oil' ? 'Oil can' : hoverItem === 'key' ? 'Brass key' : 'Logbook';
    } else if (hotspot) {
      cursor.label = cursorFor(state, hotspot);
      cursor.hotspotLabel = hotspot.label;
    } else {
      cursor.label = null;
      cursor.hotspotLabel = null;
    }
  },
  onChange: () => {},
  onMute: () => {},
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  // In a staged shot the world is frozen at its moment, beam angle included,
  // so the same shot always renders the same frame.
  if (!shotName) update(state, dt);
  render(ctx, state, mouse, cursor);
  framesPainted += 1;
  // Two identical paints mean the scene has settled: the shot is ready.
  if (shotName && framesPainted >= 2) window.__shotReady = true;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
