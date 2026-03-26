import type { DifficultyTier, MathGrade, MathQuestion, MathSkill } from "@/lib/math-quiz";

export type SchoolBandId = "grades-3-4" | "grades-4-5" | "grades-6-7";

export type SchoolQuestionSeed = {
  skill: MathSkill;
  label: string;
  prompt: string;
  answer: string;
  distractors: [string, string, string];
  wrongExplain: string;
  minTier: DifficultyTier;
  maxTier: DifficultyTier;
};

const SKILLS: MathSkill[] = [
  "addition",
  "subtraction",
  "multiplication",
  "division",
  "word_problem",
  "pattern",
  "fractions",
];

function shuffleIndices(): [0, 1, 2, 3] {
  const arr: [0, 1, 2, 3] = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Match quiz grade picker to XML band ids in `public/math-school-questions.xml`. */
export function gradeToSchoolBand(grade: MathGrade): SchoolBandId {
  if (grade <= 4) return "grades-3-4";
  if (grade === 5) return "grades-4-5";
  return "grades-6-7";
}

function parseTier(el: Element, attr: string, fallback: DifficultyTier): DifficultyTier {
  const v = Number.parseInt(el.getAttribute(attr) ?? "", 10);
  if (!Number.isFinite(v) || v < 0 || v > 4) return fallback;
  return v as DifficultyTier;
}

export function parseMathSchoolXml(xmlText: string): Record<SchoolBandId, SchoolQuestionSeed[]> {
  if (typeof DOMParser === "undefined") {
    return { "grades-3-4": [], "grades-4-5": [], "grades-6-7": [] };
  }
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  const err = doc.querySelector("parsererror");
  if (err) {
    console.warn("math-school XML parse error");
    return { "grades-3-4": [], "grades-4-5": [], "grades-6-7": [] };
  }

  const out: Record<SchoolBandId, SchoolQuestionSeed[]> = {
    "grades-3-4": [],
    "grades-4-5": [],
    "grades-6-7": [],
  };

  for (const band of doc.querySelectorAll("band")) {
    const id = band.getAttribute("id") as SchoolBandId | null;
    if (!id || !(id in out)) continue;

    for (const q of band.querySelectorAll("q")) {
      let skill = (q.getAttribute("skill") ?? "addition") as MathSkill;
      if (!SKILLS.includes(skill)) skill = "addition";

      const label = q.getAttribute("label") ?? "Math";
      const explain =
        q.getAttribute("explain") ?? "Check your calculation step by step.";
      const minTier = parseTier(q, "minTier", 0);
      const maxTier = parseTier(q, "maxTier", 4);

      const promptEl = q.querySelector("prompt");
      const answerEl = q.querySelector("answer");
      const prompt = promptEl?.textContent?.trim() ?? "";
      const answer = answerEl?.textContent?.trim() ?? "";
      const distractors: string[] = [];
      q.querySelectorAll("distractor").forEach((d) => {
        const t = d.textContent?.trim();
        if (t) distractors.push(t);
      });
      while (distractors.length < 3) distractors.push(String(Number(answer) + distractors.length + 1));
      if (!prompt || !answer) continue;

      out[id].push({
        skill,
        label,
        prompt,
        answer,
        distractors: [distractors[0], distractors[1], distractors[2]] as [
          string,
          string,
          string,
        ],
        wrongExplain: explain,
        minTier,
        maxTier: Math.max(minTier, maxTier) as DifficultyTier,
      });
    }
  }

  return out;
}

export function poolForGradeAndTier(
  bank: Record<SchoolBandId, SchoolQuestionSeed[]> | null,
  grade: MathGrade,
  tier: DifficultyTier,
): SchoolQuestionSeed[] {
  if (!bank) return [];
  const band = gradeToSchoolBand(grade);
  const list = bank[band] ?? [];
  return list.filter((q) => tier >= q.minTier && tier <= q.maxTier);
}

export function seedToMathQuestion(seed: SchoolQuestionSeed): MathQuestion {
  const four: [string, string, string, string] = [
    seed.answer,
    seed.distractors[0],
    seed.distractors[1],
    seed.distractors[2],
  ];
  const perm = shuffleIndices();
  const options = [
    four[perm[0]],
    four[perm[1]],
    four[perm[2]],
    four[perm[3]],
  ] as [string, string, string, string];
  const correctIndex = options.indexOf(seed.answer) as 0 | 1 | 2 | 3;
  return {
    skill: seed.skill,
    label: seed.label,
    prompt: seed.prompt,
    options,
    correctIndex,
    wrongExplain: seed.wrongExplain,
  };
}

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function randomSchoolQuestion(pool: SchoolQuestionSeed[]): MathQuestion | null {
  if (pool.length === 0) return null;
  return seedToMathQuestion(pool[randInt(0, pool.length - 1)]);
}
