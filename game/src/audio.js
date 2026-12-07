// The Last Light of Gull Rock — tiny synthesized sounds. One job: WebAudio
// blips, no audio files, nothing loaded over the network.

let audioContext = null;
let muted = false;

/** Start the audio context on the first user gesture; browsers demand that. */
export function unlockAudio() {
  if (audioContext !== null) return;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (Ctor) audioContext = new Ctor();
  } catch {
    audioContext = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

/** Play a short sequence of sine notes: [frequency, startOffset, length]. */
function playNotes(notes, type = 'sine', gainValue = 0.05) {
  if (muted || audioContext === null) return;
  if (audioContext.state === 'suspended') void audioContext.resume();
  const now = audioContext.currentTime;
  for (const [freq, offset, length] of notes) {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, now + offset);
    gain.gain.linearRampToValueAtTime(gainValue, now + offset + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + length);
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(now + offset);
    osc.stop(now + offset + length + 0.05);
  }
}

export function soundPickup() {
  playNotes([[660, 0, 0.12], [880, 0.09, 0.16]]);
}

export function soundUse() {
  playNotes([[440, 0, 0.08], [330, 0.07, 0.1]], 'triangle', 0.06);
}

export function soundUnlock() {
  playNotes([[392, 0, 0.1], [523, 0.08, 0.12], [659, 0.16, 0.2]]);
}

export function soundLight() {
  playNotes([[523, 0, 0.18], [659, 0.12, 0.18], [784, 0.24, 0.3], [1047, 0.36, 0.4]]);
}

export function soundThud() {
  playNotes([[140, 0, 0.16]], 'triangle', 0.07);
}

export function soundStep() {
  playNotes([[220, 0, 0.05]], 'sine', 0.015);
}
