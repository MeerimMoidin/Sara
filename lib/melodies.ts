export type MelodyNote = {
  note: string;
  letter: string;
  durationSec?: number;
};

export type Melody = {
  id: string;
  title: string;
  composer: string;
  blurb: string;
  notes: MelodyNote[];
};

const q = 0.34;
const hold = 0.72;

function row(note: string, letter: string, durationSec: number = q): MelodyNote {
  return { note, letter, durationSec };
}

function buildTwinkleTwinkle(): MelodyNote[] {
  const phrase1 = [
    row("C4", "C"),
    row("C4", "C"),
    row("G4", "G"),
    row("G4", "G"),
    row("A4", "A"),
    row("A4", "A"),
    row("G4", "G", hold),
  ];
  const phrase2 = [
    row("F4", "F"),
    row("F4", "F"),
    row("E4", "E"),
    row("E4", "E"),
    row("D4", "D"),
    row("D4", "D"),
    row("C4", "C", hold),
  ];
  const phrase34 = [
    row("G4", "G"),
    row("G4", "G"),
    row("F4", "F"),
    row("F4", "F"),
    row("E4", "E"),
    row("E4", "E"),
    row("D4", "D"),
    row("D4", "D", hold),
  ];
  return [
    ...phrase1,
    ...phrase2,
    ...phrase34,
    ...phrase34,
    ...phrase1,
    ...phrase2,
  ];
}

function buildOdeToJoy(): MelodyNote[] {
  const partA = [
    row("E4", "E"),
    row("E4", "E"),
    row("F4", "F"),
    row("G4", "G"),
    row("G4", "G"),
    row("F4", "F"),
    row("E4", "E"),
    row("D4", "D"),
    row("C4", "C"),
    row("C4", "C"),
    row("D4", "D"),
    row("E4", "E"),
    row("E4", "E"),
    row("D4", "D"),
    row("D4", "D"),
    row("C4", "C", hold),
  ];
  const partB = [
    row("E4", "E"),
    row("E4", "E"),
    row("F4", "F"),
    row("G4", "G"),
    row("G4", "G"),
    row("F4", "F"),
    row("E4", "E"),
    row("D4", "D"),
    row("C4", "C"),
    row("C4", "C"),
    row("D4", "D"),
    row("E4", "E"),
    row("D4", "D"),
    row("D4", "D"),
    row("C4", "C"),
    row("C4", "C", hold),
  ];
  return [...partA, ...partB];
}

function buildEineKleineNachtmusik(): MelodyNote[] {
  const opening = [
    row("G4", "G"),
    row("D4", "D"),
    row("G4", "G"),
    row("D4", "D"),
    row("G4", "G"),
    row("D4", "D"),
    row("G4", "G"),
    row("B4", "B"),
    row("D5", "D"),
    row("G4", "G", hold),
  ];
  const openingRepeat = [...opening];
  const bridge = [
    row("B4", "B"),
    row("D5", "D"),
    row("G5", "G"),
    row("D5", "D"),
    row("B4", "B"),
    row("G4", "G"),
    row("D4", "D"),
    row("G4", "G"),
    row("B4", "B"),
    row("D5", "D"),
    row("G4", "G", hold),
  ];
  const closing = [
    row("G4", "G"),
    row("D4", "D"),
    row("G4", "G"),
    row("D4", "D"),
    row("G4", "G"),
    row("B4", "B"),
    row("D5", "D"),
    row("G4", "G", hold * 1.05),
  ];
  return [...opening, ...openingRepeat, ...bridge, ...closing];
}

function buildMinuetInGBeginner(): MelodyNote[] {
  const phraseA = [
    row("G4", "G"),
    row("B4", "B"),
    row("D5", "D"),
    row("E5", "E"),
    row("D5", "D"),
    row("B4", "B"),
    row("A4", "A"),
    row("G4", "G", hold),
  ];
  const phraseB = [
    row("G4", "G"),
    row("A4", "A"),
    row("B4", "B"),
    row("C5", "C"),
    row("B4", "B"),
    row("A4", "A"),
    row("G4", "G", hold),
  ];
  const phraseC = [
    row("G4", "G"),
    row("B4", "B"),
    row("D5", "D"),
    row("E5", "E"),
    row("D5", "D"),
    row("B4", "B"),
    row("G4", "G", hold * 1.05),
  ];
  return [...phraseA, ...phraseA, ...phraseB, ...phraseC];
}

export const MELODIES: Melody[] = [
  {
    id: "twinkle",
    title: "Twinkle, Twinkle, Little Star",
    composer: "Mozart tune (Ah vous dirai-je, maman)",
    blurb: "Simple melody everyone knows.",
    notes: buildTwinkleTwinkle(),
  },
  {
    id: "minuet-g",
    title: "Minuet in G (beginner)",
    composer: "Classic minuet (simplified)",
    blurb: "Short repeating phrases in G major.",
    notes: buildMinuetInGBeginner(),
  },
  {
    id: "little-night",
    title: "Eine kleine Nachtmusik",
    composer: "Wolfgang Amadeus Mozart",
    blurb: "Opening section as one line.",
    notes: buildEineKleineNachtmusik(),
  },
  {
    id: "ode-joy",
    title: "Ode to Joy",
    composer: "Ludwig van Beethoven",
    blurb: "Famous beginner theme.",
    notes: buildOdeToJoy(),
  },
];
