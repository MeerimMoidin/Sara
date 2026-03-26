export type MathSkill =
  | "addition"
  | "subtraction"
  | "multiplication"
  | "division"
  | "word_problem"
  | "pattern"
  | "fractions";

export type MathGrade = 3 | 4 | 5 | 6 | 7;

/** 0 = easiest in session, 4 = hardest (rises with consecutive correct answers). */
export type DifficultyTier = 0 | 1 | 2 | 3 | 4;

export type MathQuizContext = {
  grade: MathGrade;
  difficultyTier: DifficultyTier;
};

export type MathQuestion = {
  skill: MathSkill;
  label: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  wrongExplain: string;
};

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function shuffleIndices(): [0, 1, 2, 3] {
  const arr: [0, 1, 2, 3] = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function simplifyFrac(n: number, d: number): { n: number; d: number } {
  if (d === 0) return { n: 0, d: 1 };
  if (n === 0) return { n: 0, d: 1 };
  const g = gcd(n, d);
  let nn = n / g;
  let dd = d / g;
  if (dd < 0) {
    nn = -nn;
    dd = -dd;
  }
  return { n: nn, d: dd };
}

function fracStr(nn: number, dd: number): string {
  const s = simplifyFrac(nn, dd);
  return s.d === 1 ? String(s.n) : `${s.n}/${s.d}`;
}

function lcm(a: number, b: number): number {
  return Math.abs((a * b) / gcd(a, b));
}

function buildNumericOptions(
  correct: number,
  distractorFn: () => number,
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const values = new Set<number>([correct]);
  let guard = 0;
  while (values.size < 4 && guard < 400) {
    const d = distractorFn();
    if (d !== correct && Number.isFinite(d)) values.add(d);
    guard++;
  }
  while (values.size < 4) {
    const d = correct + randInt(-20, 20);
    if (d !== correct) values.add(d);
    else values.add(correct + 11);
  }
  const nums = [...new Set([...values])];
  if (!nums.includes(correct)) nums[0] = correct;
  while (nums.length < 4) nums.push(correct + nums.length * 13);
  const four = [...new Set(nums)].slice(0, 4) as [number, number, number, number];
  const strs = four.map(String) as [string, string, string, string];
  const perm = shuffleIndices();
  const options = [strs[perm[0]], strs[perm[1]], strs[perm[2]], strs[perm[3]]] as [
    string,
    string,
    string,
    string,
  ];
  const correctIndex = options.indexOf(String(correct)) as 0 | 1 | 2 | 3;
  return { options, correctIndex };
}

function buildStringOptions(
  correct: string,
  wrongPool: string[],
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const values = new Set<string>([correct]);
  let guard = 0;
  while (values.size < 4 && guard < 300) {
    const w = wrongPool[randInt(0, wrongPool.length - 1)];
    if (w !== correct) values.add(w);
    guard++;
  }
  let extra = 0;
  while (values.size < 4 && extra < wrongPool.length) {
    const w = wrongPool[extra];
    if (w !== correct) values.add(w);
    extra++;
  }
  while (values.size < 4) values.add(`${correct}·${values.size}`);
  const four = [...values].slice(0, 4) as [string, string, string, string];
  if (!four.includes(correct)) four[3] = correct;
  const perm = shuffleIndices();
  const options = [four[perm[0]], four[perm[1]], four[perm[2]], four[perm[3]]] as [
    string,
    string,
    string,
    string,
  ];
  const correctIndex = options.indexOf(correct) as 0 | 1 | 2 | 3;
  return { options, correctIndex };
}

function randomFracString(exclude: string): string {
  for (let t = 0; t < 80; t++) {
    const d = randInt(2, 12);
    const n = randInt(1, d - 1);
    const s = fracStr(n, d);
    if (s !== exclude) return s;
  }
  return exclude === "1/2" ? "2/3" : "1/2";
}

function buildFractionOptions(
  correctStr: string,
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const values = new Set<string>([correctStr]);
  let guard = 0;
  while (values.size < 4 && guard < 200) {
    const s = randomFracString(correctStr);
    if (s !== correctStr) values.add(s);
    guard++;
  }
  const four = [...values].slice(0, 4) as [string, string, string, string];
  if (!four.includes(correctStr)) four[3] = correctStr;
  const perm = shuffleIndices();
  const options = [four[perm[0]], four[perm[1]], four[perm[2]], four[perm[3]]] as [
    string,
    string,
    string,
    string,
  ];
  const correctIndex = options.indexOf(correctStr) as 0 | 1 | 2 | 3;
  return { options, correctIndex };
}

/** Which skills appear for this grade — 3rd is only elementary; 5th adds division & area; 7th adds fractions. */
function skillsForGrade(grade: MathGrade): MathSkill[] {
  if (grade === 3) {
    return ["addition", "subtraction", "multiplication", "word_problem", "pattern"];
  }
  if (grade === 4) {
    return ["addition", "subtraction", "multiplication", "word_problem", "pattern"];
  }
  if (grade === 5) {
    return [
      "addition",
      "subtraction",
      "multiplication",
      "division",
      "word_problem",
      "pattern",
    ];
  }
  if (grade === 6) {
    return [
      "addition",
      "subtraction",
      "multiplication",
      "division",
      "word_problem",
      "pattern",
    ];
  }
  return [
    "addition",
    "subtraction",
    "multiplication",
    "division",
    "word_problem",
    "pattern",
    "fractions",
  ];
}

/** Grade 3: small sums for addition only. */
function boundsGrade3Add(tier: DifficultyTier): { maxSum: number; maxA: number } {
  const maxSum = 24 + tier * 15;
  return { maxSum: Math.min(maxSum, 99), maxA: Math.min(45 + tier * 8, maxSum - 1) };
}

function pickAdditionGrade3(tier: DifficultyTier): { a: number; b: number; sum: number } {
  const { maxSum, maxA } = boundsGrade3Add(tier);
  const sumTarget = randInt(Math.min(maxSum, 18), maxSum);
  const a = randInt(5, Math.min(maxA, sumTarget - 4));
  const b = sumTarget - a;
  if (b < 5) return pickAdditionGrade3(tier);
  return { a, b, sum: a + b };
}

function pickSubtractionGrade3(tier: DifficultyTier): { a: number; b: number; diff: number } {
  const a = randInt(15 + tier * 5, 45 + tier * 12);
  const b = randInt(5, Math.min(a - 5, 25 + tier * 10));
  return { a, b, diff: a - b };
}

function pickMultGrade3(tier: DifficultyTier): { a: number; b: number; p: number } {
  const cap = tier <= 2 ? 10 : 12;
  const a = randInt(2, Math.min(cap, 7 + tier));
  const b = randInt(2, Math.min(cap, 7 + tier));
  return { a, b, p: a * b };
}

/** Grade 4: a bit beyond grade 3, still no middle-school chapter topics. */
function addSubGrade4(tier: DifficultyTier) {
  const maxSum = 90 + tier * 60;
  const a = randInt(20 + tier * 10, Math.min(180 + tier * 40, maxSum - 15));
  const b = randInt(15, Math.min(a - 8, maxSum - a));
  return { a, b, sum: a + b, diff: a - b };
}

function multGrade4(tier: DifficultyTier) {
  const a = randInt(3, 10 + tier * 2);
  const b = randInt(3, 10 + tier * 2);
  return { a, b, p: a * b };
}

/** Grade 5: includes 2-digit × 1-digit style, larger sums, division. */
function addSubGrade5(tier: DifficultyTier) {
  const a = randInt(80 + tier * 40, 450 + tier * 120);
  const b = randInt(40 + tier * 20, Math.min(a - 20, 280 + tier * 90));
  return { a, b, sum: a + b, diff: a - b };
}

function multGrade5(tier: DifficultyTier) {
  if (tier >= 2 && randInt(0, 1) === 0) {
    const a = randInt(12, 28 + tier * 6);
    const b = randInt(4, 9);
    return { a, b, p: a * b };
  }
  const a = randInt(6, 12 + tier * 3);
  const b = randInt(6, 12 + tier * 3);
  return { a, b, p: a * b };
}

function divisionGrade5(tier: DifficultyTier) {
  const divisor = randInt(3, 8 + tier);
  const q = randInt(6, 28 + tier * 12);
  return { divisor, quotient: q, dividend: divisor * q };
}

/** Grades 6–7: harder integers. */
function addSubGrade67(grade: MathGrade, tier: DifficultyTier) {
  const bump = grade === 7 ? 1.25 : 1;
  const a = randInt(
    Math.floor(200 * bump) + tier * 80,
    Math.floor(1200 * bump) + tier * 350,
  );
  const b = randInt(
    80 + tier * 40,
    Math.min(a - 30, Math.floor(900 * bump) + tier * 200),
  );
  return { a, b, sum: a + b, diff: a - b };
}

function multGrade67(grade: MathGrade, tier: DifficultyTier) {
  const a = randInt(8 + tier * 3, 35 + tier * 15 + (grade === 7 ? 25 : 0));
  const b = randInt(8 + tier * 3, 35 + tier * 12 + (grade === 7 ? 20 : 0));
  return { a, b, p: a * b };
}

function divisionGrade67(tier: DifficultyTier) {
  const divisor = randInt(4, 14 + tier * 2);
  const q = randInt(15, 80 + tier * 35);
  return { divisor, quotient: q, dividend: divisor * q };
}

const STORY_NAMES = ["Sara", "Ramis", "Safia"] as const;

const THINGS = [
  { item: "stickers", unit: "stickers" },
  { item: "marbles", unit: "marbles" },
  { item: "baseball cards", unit: "cards" },
  { item: "books", unit: "books" },
  { item: "bracelets", unit: "bracelets" },
] as const;

function generateWordProblem(
  grade: MathGrade,
  tier: DifficultyTier,
): { prompt: string; answer: number; wrongExplain: string } {
  const name = STORY_NAMES[randInt(0, STORY_NAMES.length - 1)];
  const other =
    STORY_NAMES[(STORY_NAMES.indexOf(name) + 1) % STORY_NAMES.length];
  const third =
    STORY_NAMES[(STORY_NAMES.indexOf(name) + 2) % STORY_NAMES.length];
  const thing = THINGS[randInt(0, THINGS.length - 1)];

  if (grade === 3) {
    const caps = [
      { max: 28 + tier * 6 },
      { max: 40 + tier * 10 },
      { max: 6 + tier },
    ];
    if (randInt(0, 2) === 0) {
      const a = randInt(5, 18 + tier * 5);
      const b = randInt(5, Math.min(caps[0].max - a, 20 + tier * 4));
      const answer = a + b;
      return {
        prompt: `${name} has ${a} ${thing.unit}. ${other} gives ${name} ${b} more. How many in all?`,
        answer,
        wrongExplain: `${a} + ${b} = ${answer}.`,
      };
    }
    if (randInt(0, 1) === 0) {
      const total = randInt(28, caps[1].max);
      const take = randInt(5, Math.min(total - 8, 18 + tier * 5));
      const answer = total - take;
      return {
        prompt: `There are ${total} ${thing.unit}. They use ${take}. How many are left?`,
        answer,
        wrongExplain: `${total} − ${take} = ${answer}.`,
      };
    }
    const n = randInt(2, 5 + tier);
    const m = randInt(2, 5 + tier);
    const answer = n * m;
    return {
      prompt: `${name} has ${n} rows of ${m} ${thing.unit}. How many total?`,
      answer,
      wrongExplain: `${n} × ${m} = ${answer}.`,
    };
  }

  if (grade === 5 && randInt(0, 4) === 0) {
    const L = randInt(4, 12 + tier * 2);
    const W = randInt(4, 12 + tier * 2);
    const answer = L * W;
    return {
      prompt: `A classroom poster is ${L} feet long and ${W} feet wide. What is the area in square feet?`,
      answer,
      wrongExplain: `Area = length × width = ${L} × ${W} = ${answer}.`,
    };
  }

  if (grade >= 5 && randInt(0, 5) === 0) {
    const a = randInt(10, 35 + tier * 10);
    const b = randInt(10, 35 + tier * 10);
    const answer = 2 * (a + b);
    return {
      prompt: `A fence goes around a ${a} m by ${b} m playground. What is the perimeter in meters?`,
      answer,
      wrongExplain: `Perimeter = 2 × (${a} + ${b}) = ${answer}.`,
    };
  }

  const { min, max } =
    grade <= 4
      ? { min: 15 + tier * 10, max: 120 + tier * 60 }
      : grade === 5
        ? { min: 40 + tier * 20, max: 320 + tier * 100 }
        : { min: 80 + tier * 40, max: 900 + tier * 400 + (grade === 7 ? 500 : 0) };

  const kind = randInt(0, 2);
  if (kind === 0) {
    const a = randInt(min, Math.max(min, max - 20));
    const b = randInt(min, Math.max(min, max - a));
    const answer = a + b;
    return {
      prompt: `${name} has ${a} ${thing.unit}. ${other} adds ${b}. What is the total?`,
      answer,
      wrongExplain: `${a} + ${b} = ${answer}.`,
    };
  }
  if (kind === 1) {
    const total = randInt(Math.max(40, min + 20), max);
    const take = randInt(8 + tier * 5, Math.min(total - 10, total / 2));
    const answer = total - take;
    return {
      prompt: `${third}’s team has ${total} ${thing.unit}. They give away ${take}. How many remain?`,
      answer,
      wrongExplain: `${total} − ${take} = ${answer}.`,
    };
  }
  const { aMin, aMax, bMin, bMax } =
    grade <= 4
      ? { aMin: 3, aMax: 10 + tier * 2, bMin: 3, bMax: 10 + tier * 2 }
      : grade === 5
        ? { aMin: 5, aMax: 18 + tier * 4, bMin: 5, bMax: 16 + tier * 4 }
        : { aMin: 8, aMax: 28 + tier * 8, bMin: 8, bMax: 24 + tier * 6 };

  const n = randInt(aMin, Math.max(aMin, aMax));
  const m = randInt(bMin, Math.max(bMin, bMax));
  const answer = n * m;
  return {
    prompt: `Each box has ${n} ${thing.unit}. There are ${m} boxes. How many altogether?`,
    answer,
    wrongExplain: `${n} × ${m} = ${answer}.`,
  };
}

function generateFractionQuestion(tier: DifficultyTier): MathQuestion {
  const mode = randInt(0, 3);
  if (mode === 0) {
    const d = randInt(5, 12 + tier * 2);
    const n1 = randInt(1, Math.max(1, d - 3));
    const n2 = randInt(1, d - n1 - 1);
    const sum = simplifyFrac(n1 + n2, d);
    const correctStr = fracStr(sum.n, sum.d);
    const prompt = `What is ${fracStr(n1, d)} + ${fracStr(n2, d)}?`;
    const { options, correctIndex } = buildFractionOptions(correctStr);
    return {
      skill: "fractions",
      label: "Fractions",
      prompt,
      options,
      correctIndex,
      wrongExplain: `Same denominator: add tops → ${correctStr}.`,
    };
  }
  if (mode === 1) {
    let d1 = randInt(3, 8 + tier);
    let d2 = randInt(3, 8 + tier);
    if (d2 === d1) d2 = d1 + 1;
    const n1 = randInt(1, d1 - 1);
    const n2 = randInt(1, d2 - 1);
    const L = lcm(d1, d2);
    const sum = simplifyFrac(n1 * (L / d1) + n2 * (L / d2), L);
    const correctStr = fracStr(sum.n, sum.d);
    const prompt = `What is ${fracStr(n1, d1)} + ${fracStr(n2, d2)}?`;
    const { options, correctIndex } = buildFractionOptions(correctStr);
    return {
      skill: "fractions",
      label: "Fractions",
      prompt,
      options,
      correctIndex,
      wrongExplain: `Common denominator ${L}, then add numerators → ${correctStr}.`,
    };
  }
  if (mode === 2) {
    const n1 = randInt(2, 6 + tier);
    const d1 = randInt(n1 + 1, 10 + tier * 2);
    const n2 = randInt(2, 6 + tier);
    const d2 = randInt(n2 + 1, 10 + tier * 2);
    const prod = simplifyFrac(n1 * n2, d1 * d2);
    const correctStr = fracStr(prod.n, prod.d);
    const prompt = `What is ${fracStr(n1, d1)} × ${fracStr(n2, d2)}?`;
    const { options, correctIndex } = buildFractionOptions(correctStr);
    return {
      skill: "fractions",
      label: "Fractions",
      prompt,
      options,
      correctIndex,
      wrongExplain: `Multiply tops and bottoms, then simplify → ${correctStr}.`,
    };
  }
  let d1 = randInt(3, 10 + tier);
  let d2 = randInt(3, 10 + tier);
  let n1 = randInt(1, d1 - 1);
  let n2 = randInt(1, d2 - 1);
  for (let i = 0; i < 30; i++) {
    if (Math.abs(n1 / d1 - n2 / d2) > 1e-9) break;
    d2 = randInt(3, 10 + tier);
    n2 = randInt(1, d2 - 1);
  }
  const left = n1 / d1;
  const right = n2 / d2;
  const greater = left > right ? simplifyFrac(n1, d1) : simplifyFrac(n2, d2);
  const correctStr = fracStr(greater.n, greater.d);
  const prompt = `Which fraction is greater, ${fracStr(n1, d1)} or ${fracStr(n2, d2)}?`;
  const wrongPool = [fracStr(n1, d1), fracStr(n2, d2), randomFracString(correctStr)].filter(
    (s) => s !== correctStr,
  );
  while (wrongPool.length < 3) wrongPool.push(randomFracString(correctStr));
  const { options, correctIndex } = buildStringOptions(correctStr, wrongPool);
  return {
    skill: "fractions",
    label: "Fractions",
    prompt,
    options,
    correctIndex,
    wrongExplain: `Compare as decimals or use same denominator — ${correctStr} is larger.`,
  };
}

function generatePatternQuestion(
  grade: MathGrade,
  tier: DifficultyTier,
): MathQuestion {
  const flavor = grade <= 3 ? randInt(0, 2) : randInt(0, 3);
  const g = grade - 3;

  if (flavor === 0) {
    const stepMax = grade === 3 ? 5 : 8 + tier + g;
    const step = randInt(2, Math.min(5 + tier, stepMax));
    const startMax = grade === 3 ? 8 + tier * 2 : 12 + tier * 4 + g * 2;
    const start = randInt(2, startMax);
    const t0 = start;
    const t1 = start + step;
    const t2 = start + step * 2;
    const t3 = start + step * 3;
    const correct = start + step * 4;
    const prompt = `Number pattern: ${t0}, ${t1}, ${t2}, ${t3}, ? — What number comes next?`;
    const { options, correctIndex } = buildNumericOptions(correct, () =>
      correct + randInt(-step * 3, step * 3),
    );
    return {
      skill: "pattern",
      label: "Patterns",
      prompt,
      options,
      correctIndex,
      wrongExplain: `Each step adds ${step}: ${t3} + ${step} = ${correct}.`,
    };
  }

  if (flavor === 1) {
    const step = grade === 3 ? randInt(3, 6 + tier) : randInt(5, 10 + tier * 2 + g);
    const start = randInt(3, grade === 3 ? 12 : 18 + g * 4);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const correct = start + step * 4;
    const prompt = `Skip-count: ${seq.join(", ")}, ? — Next?`;
    const { options, correctIndex } = buildNumericOptions(correct, () =>
      correct + randInt(-15, 15),
    );
    return {
      skill: "pattern",
      label: "Patterns",
      prompt,
      options,
      correctIndex,
      wrongExplain: `Add ${step} each time: ${seq[3]} + ${step} = ${correct}.`,
    };
  }

  if (flavor === 2 && grade >= 4) {
    const aMax = grade === 3 ? 2 : 3 + tier + g;
    const a = randInt(2, Math.max(2, aMax));
    const seq = [a, a * 2, a * 4, a * 8];
    const correct = a * 16;
    const prompt = `Each step doubles: ${seq.join(", ")}, ? — Next?`;
    const { options, correctIndex } = buildNumericOptions(correct, () =>
      correct + randInt(-Math.max(8, correct / 4), Math.max(8, correct / 4)),
    );
    return {
      skill: "pattern",
      label: "Patterns",
      prompt,
      options,
      correctIndex,
      wrongExplain: `Double ${seq[3]} → ${correct}.`,
    };
  }

  const shapes = ["🔴", "🟢", "🔵", "🟡"] as const;
  const pairIdx = randInt(0, 1);
  const A = shapes[pairIdx * 2];
  const B = shapes[pairIdx * 2 + 1];
  const prompt = `Pattern: ${A} ${B} ${A} ${B} ${A} ? — Next?`;
  const correct = B;
  const wrongPool = [...shapes.filter((s) => s !== correct)];
  const { options, correctIndex } = buildStringOptions(correct, wrongPool);
  return {
    skill: "pattern",
    label: "Patterns",
    prompt,
    options,
    correctIndex,
    wrongExplain: `Alternates: after ${A} is ${B}.`,
  };
}

/**
 * Grade-specific practice: G3 stays small; G5 adds division & area/perimeter stories;
 * G7 adds fractions and tougher integers.
 */
export function generateMathQuestionForLevel(ctx: MathQuizContext): MathQuestion {
  const { grade, difficultyTier: tier } = ctx;
  const pool = skillsForGrade(grade);
  const skill = pool[randInt(0, pool.length - 1)];

  if (skill === "fractions") {
    return generateFractionQuestion(tier);
  }

  if (skill === "pattern") {
    return generatePatternQuestion(grade, tier);
  }

  if (skill === "word_problem") {
    const { prompt, answer, wrongExplain } = generateWordProblem(grade, tier);
    const spread =
      grade === 3 ? 8 : grade <= 4 ? 15 : grade === 5 ? 25 : grade === 6 ? 40 : 60;
    const { options, correctIndex } = buildNumericOptions(answer, () =>
      answer + randInt(-spread, spread),
    );
    return {
      skill,
      label: "Word problem",
      prompt,
      options,
      correctIndex,
      wrongExplain,
    };
  }

  if (skill === "division") {
    const { divisor, quotient, dividend } =
      grade <= 5 ? divisionGrade5(tier) : divisionGrade67(tier);
    const { options, correctIndex } = buildNumericOptions(quotient, () => {
      const off = randInt(-6 - tier * 3, 6 + tier * 3);
      return quotient + (off === 0 ? 2 : off);
    });
    return {
      skill,
      label: "Division",
      prompt: `What is ${dividend} ÷ ${divisor}?`,
      options,
      correctIndex,
      wrongExplain: `${dividend} ÷ ${divisor} = ${quotient} (${divisor} × ${quotient} = ${dividend}).`,
    };
  }

  if (skill === "addition") {
    if (grade === 3) {
      const { a, b, sum } = pickAdditionGrade3(tier);
      const { options, correctIndex } = buildNumericOptions(sum, () =>
        sum + randInt(-8, 8),
      );
      return {
        skill,
        label: "Addition",
        prompt: `What is ${a} + ${b}?`,
        options,
        correctIndex,
        wrongExplain: `${a} + ${b} = ${sum}.`,
      };
    }
    if (grade === 4) {
      const { a, b, sum } = addSubGrade4(tier);
      const { options, correctIndex } = buildNumericOptions(sum, () =>
        sum + randInt(-12, 12),
      );
      return {
        skill,
        label: "Addition",
        prompt: `What is ${a} + ${b}?`,
        options,
        correctIndex,
        wrongExplain: `${a} + ${b} = ${sum}.`,
      };
    }
    const { a, b, sum } =
      grade === 5 ? addSubGrade5(tier) : addSubGrade67(grade, tier);
    const { options, correctIndex } = buildNumericOptions(sum, () =>
      sum + randInt(-18 - tier * 5, 18 + tier * 5),
    );
    return {
      skill,
      label: "Addition",
      prompt: `What is ${a} + ${b}?`,
      options,
      correctIndex,
      wrongExplain: `${a} + ${b} = ${sum}.`,
    };
  }

  if (skill === "subtraction") {
    if (grade === 3) {
      const { a, b, diff } = pickSubtractionGrade3(tier);
      const { options, correctIndex } = buildNumericOptions(diff, () =>
        diff + randInt(-8, 8),
      );
      return {
        skill,
        label: "Subtraction",
        prompt: `What is ${a} − ${b}?`,
        options,
        correctIndex,
        wrongExplain: `${a} − ${b} = ${diff}.`,
      };
    }
    if (grade === 4) {
      const { a, b, diff } = addSubGrade4(tier);
      const { options, correctIndex } = buildNumericOptions(diff, () =>
        diff + randInt(-14, 14),
      );
      return {
        skill,
        label: "Subtraction",
        prompt: `What is ${a} − ${b}?`,
        options,
        correctIndex,
        wrongExplain: `${a} − ${b} = ${diff}.`,
      };
    }
    const { a, b, diff } =
      grade === 5 ? addSubGrade5(tier) : addSubGrade67(grade, tier);
    const { options, correctIndex } = buildNumericOptions(diff, () =>
      diff + randInt(-20 - tier * 6, 20 + tier * 6),
    );
    return {
      skill,
      label: "Subtraction",
      prompt: `What is ${a} − ${b}?`,
      options,
      correctIndex,
      wrongExplain: `${a} − ${b} = ${diff}.`,
    };
  }

  if (grade === 3) {
    const { a, b, p } = pickMultGrade3(tier);
    const { options, correctIndex } = buildNumericOptions(p, () => {
      const x = randInt(2, 10);
      const y = randInt(2, 10);
      return x * y;
    });
    return {
      skill: "multiplication",
      label: "Multiplication",
      prompt: `What is ${a} × ${b}?`,
      options,
      correctIndex,
      wrongExplain: `${a} × ${b} means ${a} groups of ${b} = ${p}.`,
    };
  }
  if (grade === 4) {
    const { a, b, p } = multGrade4(tier);
    const { options, correctIndex } = buildNumericOptions(p, () => {
      const x = randInt(3, 12);
      const y = randInt(3, 12);
      return x * y;
    });
    return {
      skill: "multiplication",
      label: "Multiplication",
      prompt: `What is ${a} × ${b}?`,
      options,
      correctIndex,
      wrongExplain: `${a} × ${b} = ${p}.`,
    };
  }
  const { a, b, p } =
    grade === 5 ? multGrade5(tier) : multGrade67(grade, tier);
  const { options, correctIndex } = buildNumericOptions(p, () => {
    const x = randInt(a - 4, a + 4);
    const y = randInt(b - 4, b + 4);
    return Math.max(2, x) * Math.max(2, y);
  });
  return {
    skill: "multiplication",
    label: "Multiplication",
    prompt: `What is ${a} × ${b}?`,
    options,
    correctIndex,
    wrongExplain: `${a} × ${b} = ${p}.`,
  };
}

/** Map age (years) to grades 3–7. */
export function gradeFromAge(age: number): MathGrade {
  const a = Math.round(age);
  if (a <= 8) return 3;
  if (a === 9) return 4;
  if (a === 10) return 5;
  if (a === 11) return 6;
  return 7;
}

export function mathQuestionKey(q: MathQuestion): string {
  return q.prompt;
}

export function pickUniqueMathQuestion(
  used: Set<string>,
  gen: () => MathQuestion,
): MathQuestion {
  let guard = 0;
  while (guard < 12_000) {
    guard++;
    const q = gen();
    const k = mathQuestionKey(q);
    if (!used.has(k)) {
      used.add(k);
      return q;
    }
  }
  used.clear();
  const q = gen();
  used.add(mathQuestionKey(q));
  return q;
}
