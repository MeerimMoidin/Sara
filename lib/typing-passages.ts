/** Kid-friendly snippets; combined until we reach exactly `length` characters. */
const SNIPPETS = [
  "the sun brings light to our world every morning. ",
  "reading a good book can take you anywhere. ",
  "practice makes progress when you learn something new. ",
  "friends and family cheer you on when you try your best. ",
  "a gentle breeze moves the leaves on the trees. ",
  "numbers and letters help us share ideas clearly. ",
  "music and art can make any day feel brighter. ",
  "curiosity leads to questions and then to answers. ",
  "kind words can warm a heart like sunshine. ",
  "small steps each day add up to big journeys. ",
  "the ocean waves roll in and roll out again. ",
  "stars sparkle in the sky on a clear dark night. ",
  "birds sing in the garden when spring arrives. ",
  "a smile is a simple gift you can share for free. ",
  "learning to type helps you write your own story. ",
];

function randInt(max: number): number {
  return Math.floor(Math.random() * max);
}

/** Build a passage of exactly `length` characters (may end mid-word). */
export function buildPassage(length: number): string {
  if (length <= 0) return "";
  let s = "";
  while (s.length < length) {
    s += SNIPPETS[randInt(SNIPPETS.length)];
  }
  return s.slice(0, length);
}

/** Level 0 = 100 letters, then +50 each level (150, 200, …). */
export function lettersForLevel(levelIndex: number): number {
  return 100 + levelIndex * 50;
}
