// The Last Light of Gull Rock — the game itself. One job: state, the puzzle
// chain, and what every click means. Bram remembers what Wren has done; the
// puzzles are solved from the story, never by combining everything with
// everything.

import { HOTSPOTS, ITEMS, STAND_X, WALK_MAX_X, WALK_MIN_X } from './config.js';
import { soundLight, soundPickup, soundThud, soundUnlock, soundUse } from './audio.js';

export const WALK_SPEED = 260;

const NARRATOR = 'Wren';

/** A fresh game: Wren by the door, the lamp dark, the storm coming in. */
export function freshState() {
  return {
    wrenX: 170,
    facing: 'right',
    walkPhase: 0,
    moving: false,
    walkTarget: null,
    pendingAction: null,
    metBram: false,
    hasLogbook: false,
    gaveLogbook: false,
    drawerOpen: false,
    hasKey: false,
    keyTaken: false,
    hasOil: false,
    oilTaken: false,
    oiled: false,
    crankUnlocked: false,
    crankAngle: 0,
    cranking: false,
    lit: false,
    beamAngle: 0,
    completed: false,
    inventory: [],
    selected: null,
    dialogue: [],
    dialogueIndex: 0,
    tick: 0,
  };
}

/** The line showing in the dialogue bar, or null when it is empty. */
export function currentLine(state) {
  if (state.dialogue.length === 0) return null;
  return state.dialogue[state.dialogueIndex];
}

/** Replace the dialogue bar with a short sequence of (speaker, text) lines. */
export function say(state, lines) {
  state.dialogue = lines;
  state.dialogueIndex = 0;
}

/** Advance the dialogue one line; true when the bar is now empty. */
export function advanceDialogue(state) {
  if (state.dialogue.length === 0) return true;
  state.dialogueIndex += 1;
  if (state.dialogueIndex >= state.dialogue.length) {
    state.dialogue = [];
    state.dialogueIndex = 0;
    return true;
  }
  return false;
}

/** Take an item into the inventory strip. */
function takeItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  if (id === 'logbook') state.hasLogbook = true;
  if (id === 'oil') {
    state.hasOil = true;
    state.oilTaken = true;
  }
  if (id === 'key') {
    state.hasKey = true;
    state.keyTaken = true;
  }
  soundPickup();
}

/** What Bram says depends on what Wren has already done: he remembers. */
function bramLines(state) {
  if (state.lit) {
    return [
      ['Bram', 'Listen — the gulls have gone quiet. That\u2019s the sound of a lit lamp, Wren.'],
      ['Bram', 'She\u2019ll guide them home tonight. You did that.'],
    ];
  }
  if (state.oiled) {
    return [['Bram', 'Now the crank. The key\u2019s in the drawer, if you haven\u2019t found it. Turn her slow.']];
  }
  if (state.gaveLogbook) {
    return [['Bram', 'Oil first, Wren. The workbench — and mind you don\u2019t spill it.']];
  }
  if (state.metBram) {
    return [['Bram', 'The logbook, Wren. It\u2019s on the shelf. The lamp won\u2019t wake without its numbers.']];
  }
  state.metBram = true;
  return [
    ['Bram', 'The lamp\u2019s been dark an hour, Wren. The storm won\u2019t wait — and neither will the Maribel.'],
    ['Bram', 'The logbook, Wren. It\u2019s on the shelf. The lamp won\u2019t wake without its numbers.'],
  ];
}

/** Use an inventory item on a hotspot. Every wrong pair answers in character. */
function useItemOn(state, item, hotspotId) {
  if (item === 'logbook' && hotspotId === 'bram') {
    state.inventory = state.inventory.filter((i) => i !== 'logbook');
    state.hasLogbook = false;
    state.gaveLogbook = true;
    state.selected = null;
    soundUse();
    say(state, [
      [NARRATOR, 'Bram reads by the lamplight that isn\u2019t there yet, his finger down the columns.'],
      ['Bram', 'Aye… the numbers check. The lamp wants oil, and the crank\u2019s locked — the key\u2019s in the drawer.'],
    ]);
    return;
  }
  if (item === 'oil' && hotspotId === 'lamp') {
    if (state.oiled) {
      say(state, [[NARRATOR, 'She\u2019s had her oil. More would only spill.']]);
      return;
    }
    state.inventory = state.inventory.filter((i) => i !== 'oil');
    state.hasOil = false;
    state.oiled = true;
    state.selected = null;
    soundUse();
    say(state, [
      [NARRATOR, 'You pour slow. The wick drinks it in. Somewhere inside the brass, the lamp sighs.'],
      ['Bram', 'That\u2019s the way. Now the crank — turn her slow, or she\u2019ll crack.'],
    ]);
    return;
  }
  if (item === 'key' && hotspotId === 'crank') {
    if (state.crankUnlocked) {
      say(state, [[NARRATOR, 'Already unlocked. She only wants turning now.']]);
      return;
    }
    state.inventory = state.inventory.filter((i) => i !== 'key');
    state.hasKey = false;
    state.crankUnlocked = true;
    state.selected = null;
    soundUnlock();
    say(state, [[NARRATOR, 'The key turns with a clunk that shakes the dust off the beams.']]);
    return;
  }
  const wrong = {
    'oil:crank': 'Oil won\u2019t turn this. It wants a key.',
    'key:lamp': 'The lamp has no keyhole.',
    'logbook:lamp': 'The lamp can\u2019t read.',
    'logbook:crank': 'The crank doesn\u2019t care about numbers.',
    'oil:bram': 'Bram waves it off. \u201cOil\u2019s for the lamp, not for me.\u201d',
    'key:bram': 'Bram pats his pockets. \u201cKeep it, Wren. The crank needs it more than I do.\u201d',
    'logbook:oilcan': 'The logbook stays dry. Oil and paper never did mix.',
    'key:drawer': 'The drawer is already open. The key came from there.',
    'oil:drawer': 'No. The drawer holds a key, not a lamp.',
  };
  const line = wrong[`${item}:${hotspotId}`] ?? `That doesn\u2019t belong on the ${HOTSPOTS.find((h) => h.id === hotspotId)?.label ?? 'that'}.`;
  soundThud();
  say(state, [[NARRATOR, line]]);
}

/** The plain click on a hotspot, with nothing selected. */
function actOn(state, hotspotId) {
  switch (hotspotId) {
    case 'bram':
      say(state, bramLines(state));
      return;
    case 'door':
      say(state, [[NARRATOR, 'Bolted against the gale. Nobody leaves till the light is lit.']]);
      return;
    case 'window':
      say(state, [[NARRATOR, 'Rain hammers the glass. Somewhere out there, the Maribel is running for the rocks.']]);
      return;
    case 'chart':
      say(state, [[NARRATOR, 'Storm peaks at midnight. Three ships out tonight — the Maribel nearest the rocks.']]);
      return;
    case 'logbook':
      if (state.hasLogbook || state.gaveLogbook) {
        say(state, [[NARRATOR, 'The shelf stands empty where the logbook was.']]);
        return;
      }
      takeItem(state, 'logbook');
      say(state, [[NARRATOR, 'The logbook — three years of tides, in Bram\u2019s hand. The last page is still warm.']]);
      return;
    case 'oilcan':
      if (state.oilTaken) {
        say(state, [[NARRATOR, 'The bench is bare where the oil can stood.']]);
        return;
      }
      takeItem(state, 'oil');
      say(state, [[NARRATOR, 'The oil can — heavy, and it sloshes. Lamp oil, cold-pressed, smells of the sea.']]);
      return;
    case 'drawer':
      if (!state.gaveLogbook) {
        soundThud();
        say(state, [[NARRATOR, 'Locked. Bram keeps the key… somewhere.']]);
        return;
      }
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        soundUnlock();
        say(state, [[NARRATOR, 'The drawer slides open. A brass key, worn smooth by forty years of hands.']]);
        return;
      }
      if (!state.keyTaken) {
        takeItem(state, 'key');
        say(state, [[NARRATOR, 'The brass key, warm from the drawer. It fits the crank, if the stories are true.']]);
        return;
      }
      say(state, [[NARRATOR, 'An empty drawer, and the smell of old oil.']]);
      return;
    case 'lamp':
      if (state.lit) {
        say(state, [[NARRATOR, 'The great lamp burns steady, and the beam walks the sea.']]);
        return;
      }
      if (!state.oiled) {
        say(state, [[NARRATOR, 'The great lamp — cold brass, dark glass. Dry as a bone. She needs oil first.']]);
        return;
      }
      say(state, [[NARRATOR, 'Oiled and waiting. She only needs the crank now.']]);
      return;
    case 'crank':
      if (state.lit) {
        say(state, [[NARRATOR, 'The crank rests. The lens turns on its own now, slow as a heartbeat.']]);
        return;
      }
      if (!state.crankUnlocked) {
        soundThud();
        say(state, [[NARRATOR, 'Locked fast. It wants a key.']]);
        return;
      }
      if (!state.oiled) {
        say(state, [[NARRATOR, 'The crank turns — but the lamp is dry. Oil first, or the light will catch and die.']]);
        return;
      }
      state.cranking = true;
      soundLight();
      say(state, [
        [NARRATOR, 'You turn the crank. The great lens wakes — and the light comes home.'],
        ['Bram', 'There she is. There she is, Wren.'],
      ]);
      return;
    default:
      return;
  }
}

/** Click a hotspot: Wren walks there first, then the action answers at once. */
export function clickHotspot(state, hotspotId) {
  const target = STAND_X[hotspotId] ?? 690;
  state.walkTarget = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, target));
  state.pendingAction = () => {
    if (state.selected) useItemOn(state, state.selected, hotspotId);
    else actOn(state, hotspotId);
  };
}

/** The hotspot under a point, or null. Hidden ones (taken items) stay clickable. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** The inventory slot under a point in the strip, or null. */
export function inventoryAt(state, x, y) {
  if (y < 672 || y > 716) return null;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = 548 + i * 76;
    if (x >= sx && x <= sx + 64) return state.inventory[i];
  }
  return null;
}

/** The verb the cursor shows over a hotspot with the current selection. */
export function cursorFor(state, hotspot) {
  if (!hotspot) return null;
  if (state.selected) return `Use ${ITEMS[state.selected].name}`;
  if (hotspot.id === 'logbook' && (state.hasLogbook || state.gaveLogbook)) return 'Look';
  if (hotspot.id === 'oilcan' && state.hasOil) return 'Look';
  return hotspot.verb;
}

/** Advance walking, the crank, the beam and the rain by `dt` seconds. */
export function update(state, dt) {
  state.tick += dt;
  if (state.cranking) {
    state.crankAngle += dt * 2.4;
    if (state.crankAngle > Math.PI * 2) {
      state.cranking = false;
      state.crankAngle = 0;
      state.lit = true;
      state.completed = true;
    }
  }
  if (state.lit) state.beamAngle += dt * 0.35;
  if (state.walkTarget !== null) {
    const dx = state.walkTarget - state.wrenX;
    const step = WALK_SPEED * dt;
    state.moving = true;
    if (Math.abs(dx) <= step) {
      state.wrenX = state.walkTarget;
      state.walkTarget = null;
      state.moving = false;
      const action = state.pendingAction;
      state.pendingAction = null;
      if (action) action();
    } else {
      state.wrenX += Math.sign(dx) * step;
      state.facing = dx > 0 ? 'right' : 'left';
      state.walkPhase += dt * 11;
    }
  } else {
    state.moving = false;
    state.walkPhase += dt * 1.2;
  }
}
