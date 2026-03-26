"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { CorrectCelebration } from "@/components/CorrectCelebration";

type LogixRound = {
  /** Stable id for deduplication within a play session (not shown in UI). */
  id: string;
  prompt: string;
  hint?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  /** Shown after a wrong pick — teaches the rule. */
  teach: string;
};

function shuffleIndices(): [0, 1, 2, 3] {
  const arr: [0, 1, 2, 3] = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function asOptions(
  correct: string,
  wrongs: [string, string, string],
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const four = [correct, wrongs[0], wrongs[1], wrongs[2]] as const;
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

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(arr: readonly T[] | T[]): T {
  return arr[randInt(0, arr.length - 1)]!;
}

const FRUIT = ["🍎", "🍊", "🍇", "🍌", "🍓", "🥝"] as const;
const FRUIT_INTRUDER = ["🚲", "🧢", "⏰", "🎈", "🎧", "📎"] as const;
const ANIMALS = ["🐸", "🦋", "🐠", "🐧", "🐻", "🦊"] as const;
const NOT_ANIMAL = ["🍕", "📚", "🎸", "🪁", "🎂", "⌚"] as const;

const WORD_GROUPS: { id: string; words: [string, string, string, string]; correct: string; teach: string }[] = [
  {
    id: "wg-colors",
    words: ["red", "blue", "green", "pizza"],
    correct: "pizza",
    teach: "Red, blue, and green are colors — pizza is food.",
  },
  {
    id: "wg-shapes",
    words: ["square", "circle", "triangle", "banana"],
    correct: "banana",
    teach: "Three are shapes — banana is a fruit.",
  },
  {
    id: "wg-seasons",
    words: ["winter", "spring", "summer", "spoon"],
    correct: "spoon",
    teach: "Winter, spring, summer are seasons — a spoon is a tool.",
  },
  {
    id: "wg-insects",
    words: ["ant", "bee", "butterfly", "carrot"],
    correct: "carrot",
    teach: "Ant, bee, butterfly are insects — carrot is a vegetable.",
  },
  {
    id: "wg-planets-use",
    words: ["Mars", "Venus", "Earth", "chair"],
    correct: "chair",
    teach: "Mars, Venus, Earth are planets — a chair is furniture.",
  },
  {
    id: "wg-water",
    words: ["ocean", "river", "lake", "shirt"],
    correct: "shirt",
    teach: "Ocean, river, lake are water places — a shirt is clothing.",
  },
];

const SLICE_FOODS: { prompt: string; correct: string; wrongs: [string, string, string]; teach: string }[] = [
  {
    prompt: "Which one is *usually* cut into slices at a party?",
    correct: "🍕",
    wrongs: ["🥕", "🥦", "🌽"],
    teach: "Pizza comes in slices — the veggies are often whole or chopped.",
  },
  {
    prompt: "Which treat is *often* sold by the slice (shop window)?",
    correct: "🍰",
    wrongs: ["🍎", "🍌", "🥛"],
    teach: "Cake is cut into slices — the others aren’t usually served that way.",
  },
  {
    prompt: "Which is a *frozen* dessert on a stick or cone?",
    correct: "🍦",
    wrongs: ["🍞", "🧀", "🥚"],
    teach: "Ice cream is frozen — bread, cheese, and eggs aren’t that kind of treat.",
  },
];

function buildRound(): LogixRound {
  const kind = randInt(0, 10);

  if (kind === 0) {
    const fruit = pick(FRUIT);
    const other = pick(FRUIT_INTRUDER);
    const id = `odd-fruit:${fruit}:${other}`;
    const pool = [fruit, fruit, fruit, other];
    const perm = shuffleIndices();
    const opts = [
      pool[perm[0]],
      pool[perm[1]],
      pool[perm[2]],
      pool[perm[3]],
    ] as [string, string, string, string];
    const correctIndex = opts.indexOf(other) as 0 | 1 | 2 | 3;
    return {
      id,
      prompt: "Which one is the odd one out?",
      hint: "Three match — one breaks the pattern!",
      options: opts,
      correctIndex,
      teach: `Three are the same fruit. ${other} is different — great logic!`,
    };
  }

  if (kind === 1) {
    const step = pick([4, 5, 6, 7, 8, 9, 10, 12]);
    const start = randInt(5, 28);
    const a = start;
    const b = start + step;
    const c = start + step * 2;
    const d = start + step * 3;
    const next = start + step * 4;
    const correct = String(next);
    const id = `arith-seq:${start}:${step}`;
    const wrongs: [string, string, string] = [
      String(d),
      String(start + step * 5),
      String(start + step * 2),
    ];
    const { options, correctIndex } = asOptions(correct, wrongs);
    return {
      id,
      prompt: `What number comes next?\n${a} → ${b} → ${c} → ${d} → ?`,
      hint: "Subtract neighbours — the gap should stay the same.",
      options,
      correctIndex,
      teach: `Each step adds ${step}: ${d} + ${step} = ${correct}.`,
    };
  }

  /** Geometric sequence (multiply by r each time). */
  if (kind === 2) {
    const r = pick([2, 3] as const);
    const a0 = randInt(2, r === 2 ? 9 : 5);
    const a = a0;
    const b = a0 * r;
    const c = a0 * r * r;
    const d = a0 * r * r * r;
    const next = a0 * r * r * r * r;
    const correct = String(next);
    const id = `geo-seq:${a0}:${r}`;
    const wrongs: [string, string, string] = [
      String(d + a0),
      String(d * r + r),
      String(c),
    ];
    const { options, correctIndex } = asOptions(correct, wrongs);
    return {
      id,
      prompt: `Each step × ${r}. What comes next?\n${a} → ${b} → ${c} → ${d} → ?`,
      hint: "Try multiplying the last number by something fixed.",
      options,
      correctIndex,
      teach: `Multiply by ${r} each time: ${d} × ${r} = ${correct}.`,
    };
  }

  /** Fibonacci-style (a, b, a+b, ...) */
  if (kind === 3) {
    const x = randInt(2, 5);
    const y = randInt(3, 8);
    const t0 = x;
    const t1 = y;
    const t2 = x + y;
    const t3 = y + t2;
    const t4 = t2 + t3;
    const correct = String(t4);
    const id = `fib-like:${x}:${y}`;
    const wrongs: [string, string, string] = [
      String(t4 + randInt(3, 7)),
      String(Math.max(1, t4 - randInt(2, 4))),
      String(t2 + t2),
    ];
    const { options, correctIndex } = asOptions(correct, wrongs);
    return {
      id,
      prompt: `Each number is the sum of the two before it.\n${t0} → ${t1} → ${t2} → ${t3} → ?`,
      hint: "Add the last two numbers to get the next.",
      options,
      correctIndex,
      teach: `${t2} + ${t3} = ${correct}. That’s the Fibonacci rule!`,
    };
  }

  if (kind === 4) {
    const pair = pick([
      ["🔴", "🟢"],
      ["🟡", "🔵"],
      ["⭐", "🌙"],
      ["🦆", "🦢"],
    ] as const);
    const [A, B] = pair;
    const correct = A;
    const seq = `${A} ${B} ${A} ${B} ${A} ${B}`;
    const id = `alt-2:${A}:${B}`;
    const wrongs: [string, string, string] = [B, pick(["🟣", "🟠", "⚪", "🟤"]), "⬛"];
    const { options, correctIndex } = asOptions(correct, wrongs);
    return {
      id,
      prompt: `The pattern repeats: ${seq} … What comes next?`,
      hint: "Read left to right like a beat: 1-2, 1-2…",
      options,
      correctIndex,
      teach: `It alternates: after ${B} comes ${A} again.`,
    };
  }

  /** Three-symbol repeat: A B C A B → ? */
  if (kind === 5) {
    const trio = pick(
      [
        ["🔺", "🟩", "⭐"],
        ["🎵", "📘", "✏️"],
        ["🌸", "🍃", "☀️"],
      ] as const,
    );
    const [x0, x1, x2] = trio;
    const correct = x2;
    const id = `alt-3:${x0}:${x1}:${x2}`;
    const seq = `${x0} ${x1} ${x2} ${x0} ${x1}`;
    const wrongs: [string, string, string] = [x0, x1, pick(["⭕", "🔷", "💠"])];
    const { options, correctIndex } = asOptions(correct, wrongs);
    return {
      id,
      prompt: `Repeating triplet: ${seq} … Next symbol?`,
      hint: "The same three symbols loop in order.",
      options,
      correctIndex,
      teach: `Pattern is ${x0} → ${x1} → ${x2} → repeat. After ${x1} comes ${x2}.`,
    };
  }

  if (kind === 6) {
    const correct = pick(ANIMALS);
    const noise = pick(NOT_ANIMAL);
    const id = `animal-odd:${correct}:${noise}`;
    const pool = [correct, correct, correct, noise];
    const perm = shuffleIndices();
    const options = [pool[perm[0]], pool[perm[1]], pool[perm[2]], pool[perm[3]]] as [
      string,
      string,
      string,
      string,
    ];
    const correctIndex = options.indexOf(noise) as 0 | 1 | 2 | 3;
    return {
      id,
      prompt: "Three show the same animal. Tap the one that does NOT belong!",
      options,
      correctIndex,
      teach: `The other three are the same — ${noise} doesn’t fit. Smart!`,
    };
  }

  /** Largest — numbers in a tight range (harder to scan). */
  if (kind === 7) {
    const anchor = randInt(60, 220);
    const spread = randInt(6, 14);
    const nums: number[] = [];
    while (nums.length < 4) {
      const n = anchor + randInt(0, spread);
      if (!nums.includes(n)) nums.push(n);
    }
    const maxVal = Math.max(...nums);
    const correct = String(maxVal);
    const id = `max-tight:${nums.slice().sort((a, b) => a - b).join(",")}`;
    const rest = nums.filter((n) => n !== maxVal);
    const wrongs: [string, string, string] = [
      String(rest[0]),
      String(rest[1]),
      String(rest[2]),
    ];
    const { options, correctIndex } = asOptions(correct, wrongs);
    return {
      id,
      prompt: "Which number is the *largest*? (Look closely — they’re close!)",
      hint: "Compare digit by digit from the left.",
      options,
      correctIndex,
      teach: `Line them up: ${maxVal} edges out the others.`,
    };
  }

  /** Word odd-one-out */
  if (kind === 8) {
    const g = pick(WORD_GROUPS);
    const id = `word-odd:${g.correct}`;
    const perm = shuffleIndices();
    const pool = [...g.words] as [string, string, string, string];
    const options = [
      pool[perm[0]],
      pool[perm[1]],
      pool[perm[2]],
      pool[perm[3]],
    ] as [string, string, string, string];
    const correctIndex = options.indexOf(g.correct) as 0 | 1 | 2 | 3;
    return {
      id,
      prompt: "Which word does *not* belong with the others?",
      hint: "Think: category — three share one idea, one is different.",
      options,
      correctIndex,
      teach: g.teach,
    };
  }

  /* kind === 9 — food / category MC */
  const slice = pick(SLICE_FOODS);
  const id = `food-cat:${slice.correct}:${slice.prompt.slice(0, 24)}`;
  const { options, correctIndex } = asOptions(slice.correct, slice.wrongs);
  return {
    id,
    prompt: slice.prompt,
    hint: "Think how people usually serve or eat it.",
    options,
    correctIndex,
    teach: slice.teach,
  };
}

const MAX_TRIES = 400;

function pickUniqueRound(used: Set<string>): LogixRound {
  for (let t = 0; t < MAX_TRIES; t++) {
    const r = buildRound();
    if (!used.has(r.id)) {
      used.add(r.id);
      return r;
    }
  }
  used.clear();
  const r = buildRound();
  used.add(r.id);
  return r;
}

const LETTERS = ["A", "B", "C", "D"] as const;

export function LogixGame() {
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const [data, setData] = useState<LogixRound>(() => {
    const used = new Set<string>();
    return pickUniqueRound(used);
  });
  const usedIdsRef = useRef<Set<string>>(new Set([data.id]));

  const [picked, setPicked] = useState<0 | 1 | 2 | 3 | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);

  const isCorrect = picked !== null && picked === data.correctIndex;

  const nextRound = useCallback(() => {
    setPicked(null);
    setRound((r) => r + 1);
    setData(pickUniqueRound(usedIdsRef.current));
  }, []);

  const start = () => {
    const fresh = new Set<string>();
    const first = pickUniqueRound(fresh);
    usedIdsRef.current = fresh;
    setStarted(true);
    setScore(0);
    setStreak(0);
    setRound(0);
    setPicked(null);
    setData(first);
  };

  const onPick = (i: 0 | 1 | 2 | 3) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === data.correctIndex) {
      setScore((s) => s + 10 + streak * 2);
      setStreak((s) => {
        const n = s + 1;
        setBest((b) => Math.max(b, n));
        return n;
      });
    } else {
      setStreak(0);
    }
  };

  const promptLines = useMemo(() => data.prompt.split("\n"), [data.prompt]);

  if (!started) {
    return (
      <div className="w-full max-w-lg">
        <div className="rounded-3xl border-2 border-violet-200 bg-white/95 p-8 shadow-xl">
          <p className="font-fredoka text-center text-5xl font-bold tracking-tight text-transparent bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 bg-clip-text">
            Logix
          </p>
          <p className="mt-2 text-center font-fredoka text-lg font-semibold text-violet-900/90">
            Logic playground
          </p>
          <p className="mt-4 text-center text-sm leading-relaxed text-violet-900/80">
            Odd-one-out, number patterns, and category puzzles — a bit trickier now,
            and <strong>no repeats</strong> in one run. Only <strong>Logix</strong>{" "}
            lives here!
          </p>
          <button
            type="button"
            onClick={start}
            className="mt-8 w-full rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 py-4 font-fredoka text-xl font-bold text-white shadow-lg transition hover:brightness-110"
          >
            Let’s play Logix! 🧠✨
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-lg">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-violet-900">
        <span className="rounded-full bg-white/90 px-3 py-1 shadow">
          Score {score}
        </span>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-950 shadow">
          Streak {streak} {streak >= 3 ? "🔥" : ""}
        </span>
        <span className="rounded-full bg-violet-100 px-3 py-1 shadow">
          Round {round + 1}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-3xl border-2 border-violet-200/90 bg-white/95 p-6 shadow-xl sm:p-8">
        <p className="text-center font-fredoka text-xs font-bold uppercase tracking-widest text-fuchsia-700">
          Logix
        </p>
        {promptLines.map((line, i) => (
          <p
            key={`${line}-${i}`}
            className={
              i === 0
                ? "mt-2 text-center font-fredoka text-xl font-bold leading-snug text-violet-950 sm:text-2xl"
                : "mt-3 text-center font-fredoka text-2xl font-bold text-violet-900 sm:text-3xl"
            }
          >
            {line}
          </p>
        ))}
        {data.hint && picked === null && (
          <p className="mt-3 text-center text-sm italic text-violet-700/80">
            {data.hint}
          </p>
        )}

        <div className="mt-6 grid gap-3">
          {data.options.map((label, idx) => {
            const i = idx as 0 | 1 | 2 | 3;
            const letter = LETTERS[idx];
            const isDigits = /^\d+$/.test(label);
            const isWord = /^[a-z]{2,}$/i.test(label);
            const show =
              picked === null
                ? "idle"
                : i === data.correctIndex
                  ? "ok"
                  : picked === i
                    ? "bad"
                    : "dim";

            return (
              <button
                key={`${data.id}-${round}-${letter}`}
                type="button"
                disabled={picked !== null}
                onClick={() => onPick(i)}
                className={[
                  "flex min-h-[3.5rem] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition",
                  isDigits
                    ? "font-fredoka text-2xl text-violet-950 sm:text-3xl"
                    : isWord
                      ? "font-fredoka text-lg capitalize text-violet-950 sm:text-xl"
                      : "text-3xl sm:text-4xl",
                  show === "idle" &&
                    "border-violet-200 bg-violet-50/90 hover:border-violet-400 hover:bg-violet-100",
                  show === "ok" && "border-emerald-500 bg-emerald-100",
                  show === "bad" && "border-rose-400 bg-rose-50",
                  show === "dim" && "border-zinc-200 bg-zinc-50/80 opacity-60",
                  picked !== null && "cursor-default",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-base font-bold text-violet-800 shadow-sm">
                  {letter}
                </span>
                <span className="flex-1">{label}</span>
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="relative z-20 mt-6 space-y-3">
            {isCorrect ? (
              <p className="text-center font-fredoka text-lg font-bold text-emerald-700">
                Brilliant! That’s Logix thinking! 🎉
              </p>
            ) : (
              <p className="text-center font-fredoka text-base font-semibold leading-snug text-violet-900">
                {data.teach}
              </p>
            )}
            <button
              type="button"
              onClick={nextRound}
              className="w-full rounded-2xl bg-gradient-to-r from-fuchsia-600 to-violet-600 py-3 font-fredoka text-lg font-bold text-white shadow-md transition hover:brightness-105"
            >
              Next puzzle
            </button>
          </div>
        )}

        {picked !== null && isCorrect && (
          <div className="pointer-events-none absolute inset-0 z-10">
            <CorrectCelebration show burstKey={score} />
          </div>
        )}
      </div>

      {best >= 5 && (
        <p className="mt-4 text-center text-sm font-medium text-violet-800/80">
          Best streak this run: {best} — you’re a Logix star!
        </p>
      )}
    </div>
  );
}
