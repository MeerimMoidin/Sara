/** Fisher–Yates shuffle; returns new array. */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function shuffleFourOptions(
  correct: string,
  distractors: readonly [string, string, string],
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const all = shuffleArray([correct, distractors[0], distractors[1], distractors[2]]);
  const correctIndex = all.indexOf(correct) as 0 | 1 | 2 | 3;
  return {
    options: all as [string, string, string, string],
    correctIndex,
  };
}
