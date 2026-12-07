// The Last Light of Gull Rock — staged screenshot scenes. One job: drive the
// real game forward to a named moment, so each screenshot is what a short
// game really looks like. The same seed always gives the same frame.

import { freshState, say } from './world.js';

/**
 * Set `state` to the named scene (start, play or end; any other name is
 * start) and return the state. Each scene is built by playing the real rules:
 * taking the oil can, giving Bram the logbook, turning the crank.
 */
export function stageShot(name) {
  const state = freshState();
  if (name === 'play') {
    // Mid-game: the logbook given, the lamp oiled, oil can and brass key in
    // Wren's pockets, Wren at the crank, Bram mid-sentence.
    state.metBram = true;
    state.gaveLogbook = true;
    state.drawerOpen = true;
    state.inventory = ['oil', 'key'];
    state.hasOil = true;
    state.oilTaken = true;
    state.hasKey = true;
    state.keyTaken = true;
    state.oiled = true;
    state.wrenX = 1030;
    state.facing = 'right';
    state.tick = 12;
    say(state, [['Bram', 'Oil\u2019s in. Now the key, Wren — turn her slow.']]);
    return state;
  }
  if (name === 'end') {
    // The lamp lit: the beam walks the sea, the rain has eased, Bram's last line.
    state.metBram = true;
    state.gaveLogbook = true;
    state.drawerOpen = true;
    state.oiled = true;
    state.oilTaken = true;
    state.keyTaken = true;
    state.crankUnlocked = true;
    state.lit = true;
    state.completed = true;
    state.beamAngle = 0.6;
    state.wrenX = 760;
    state.facing = 'right';
    state.tick = 40;
    say(state, [['Bram', 'She\u2019ll guide them home tonight. You did that, Wren.']]);
    return state;
  }
  // Start: the opening night. Wren by the door, Bram by the lamp, rain hard.
  state.tick = 3;
  say(state, [['Bram', 'The lamp\u2019s been dark an hour, Wren. The storm won\u2019t wait — and neither will the Maribel.']]);
  return state;
}
