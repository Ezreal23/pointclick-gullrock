// The Last Light of Gull Rock — input. One job: turn mouse and keyboard into
// game actions, and remember what the pointer is hovering.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { advanceDialogue, clickHotspot, currentLine, hotspotAt, inventoryAt } from './world.js';
import { soundStep, toggleMute, unlockAudio } from './audio.js';

/** Scale a pointer event into the canvas's 1280x720 scene coordinates. */
export function toScene(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

/**
 * Wire the canvas and the keyboard. `hooks` carries what input needs from the
 * game: the state, a redraw flag, and a function that re-reads the hover.
 */
export function wireInput(canvas, state, hooks) {
  const mouse = { x: -100, y: -100, hover: null, hoverItem: null };

  function refreshHover() {
    mouse.hover = hotspotAt(mouse.x, mouse.y);
    mouse.hoverItem = inventoryAt(state, mouse.x, mouse.y);
    hooks.onHover(mouse.hover, mouse.hoverItem);
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toScene(canvas, event);
    mouse.x = p.x;
    mouse.y = p.y;
    refreshHover();
  });

  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    const p = toScene(canvas, event);
    mouse.x = p.x;
    mouse.y = p.y;
    // A dialogue line showing: the click turns the page, not the scene.
    if (currentLine(state)) {
      advanceDialogue(state);
      hooks.onChange();
      return;
    }
    const item = inventoryAt(state, p.x, p.y);
    if (item) {
      state.selected = state.selected === item ? null : item;
      hooks.onChange();
      return;
    }
    const hotspot = hotspotAt(p.x, p.y);
    if (hotspot) {
      clickHotspot(state, hotspot.id);
      hooks.onChange();
      return;
    }
    // Clicking empty floor walks Wren there.
    state.walkTarget = Math.max(120, Math.min(1220, p.x));
    state.pendingAction = null;
    soundStep();
    hooks.onChange();
  });

  canvas.addEventListener('pointerleave', () => {
    mouse.x = -100;
    mouse.y = -100;
    refreshHover();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      state.selected = null;
      hooks.onChange();
    } else if (event.key === ' ' || event.key === 'Enter') {
      if (currentLine(state)) {
        advanceDialogue(state);
        hooks.onChange();
        event.preventDefault();
      }
    } else if (event.key === 'm' || event.key === 'M') {
      const muted = toggleMute();
      hooks.onMute(muted);
    } else if (event.key >= '1' && event.key <= '3') {
      const index = Number(event.key) - 1;
      const item = state.inventory[index];
      if (item) {
        state.selected = state.selected === item ? null : item;
        hooks.onChange();
      }
    }
  });

  return mouse;
}
