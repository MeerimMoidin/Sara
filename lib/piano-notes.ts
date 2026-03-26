/** MIDI number for A4 = 440 Hz */
const A4_MIDI = 69;

const NAME_TO_SEMI: Record<string, number> = {
  C: 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  F: 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
};

/** Parse "C4", "F#5", "Bb4" → MIDI note number */
export function noteToMidi(note: string): number {
  const m = note.trim().match(/^([A-Ga-g])([#b]?)(\d+)$/);
  if (!m) throw new Error(`Bad note: ${note}`);
  const key = `${m[1].toUpperCase()}${m[2]}` as keyof typeof NAME_TO_SEMI;
  const semi = NAME_TO_SEMI[key];
  if (semi === undefined) throw new Error(`Bad note: ${note}`);
  const oct = parseInt(m[3], 10);
  return (oct + 1) * 12 + semi;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - A4_MIDI) / 12);
}

export function freqToMidi(freq: number): number {
  return 12 * Math.log2(freq / 440) + A4_MIDI;
}

/** Short label for keys: "C", "D", "F#" */
/** e.g. 60 → "C4" */
export function midiToNoteString(midi: number): string {
  const names = [
    "C",
    "C#",
    "D",
    "D#",
    "E",
    "F",
    "F#",
    "G",
    "G#",
    "A",
    "A#",
    "B",
  ];
  const oct = Math.floor(midi / 12) - 1;
  return `${names[((midi % 12) + 12) % 12]}${oct}`;
}

export function midiToLetterLabel(midi: number): string {
  const names = [
    "C",
    "C#",
    "D",
    "D#",
    "E",
    "F",
    "F#",
    "G",
    "G#",
    "A",
    "A#",
    "B",
  ];
  const n = Math.round(midi);
  return names[((n % 12) + 12) % 12];
}

/**
 * Piano-like tone: a few harmonics + low-pass + quick attack, natural decay.
 * Much closer to a real piano than a plain sine beep.
 */
export function playPianoNote(
  ctx: AudioContext,
  frequency: number,
  durationSec = 0.32,
  volume = 0.13,
): void {
  const t = ctx.currentTime;
  const master = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(3800, t);
  filter.Q.setValueAtTime(0.6, t);

  master.gain.setValueAtTime(0, t);
  master.gain.linearRampToValueAtTime(volume, t + 0.006);
  master.gain.exponentialRampToValueAtTime(0.001, t + durationSec);

  const partials: { mul: number; level: number }[] = [
    { mul: 1, level: 1 },
    { mul: 2, level: 0.45 },
    { mul: 3, level: 0.22 },
    { mul: 4, level: 0.1 },
    { mul: 5, level: 0.05 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = frequency * p.mul;
    const g = ctx.createGain();
    g.gain.value = p.level;
    osc.connect(g);
    g.connect(filter);
    osc.start(t);
    osc.stop(t + durationSec + 0.12);
  }

  filter.connect(master);
  master.connect(ctx.destination);
}

/** @deprecated use playPianoNote */
export function playTone(
  ctx: AudioContext,
  frequency: number,
  duration = 0.32,
  volume = 0.13,
): void {
  playPianoNote(ctx, frequency, duration, volume);
}
