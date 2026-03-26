"use client";

import { useCallback, useState } from "react";
import { CorrectCelebration } from "@/components/CorrectCelebration";

type ShapeId = "circle" | "square" | "rectangle" | "triangle";

const SHAPES: {
  id: ShapeId;
  name: string;
  kidLine: string;
  sides: number;
  corners: number;
}[] = [
  {
    id: "circle",
    name: "Circle",
    kidLine: "Round like a ball or a coin — no pointy corners!",
    sides: 1,
    corners: 0,
  },
  {
    id: "square",
    name: "Square",
    kidLine: "Four sides the same length and four square corners.",
    sides: 4,
    corners: 4,
  },
  {
    id: "rectangle",
    name: "Rectangle",
    kidLine: "Four sides like a door — opposite sides match, corners are square.",
    sides: 4,
    corners: 4,
  },
  {
    id: "triangle",
    name: "Triangle",
    kidLine: "Three sides and three corners — the word “tri” means three!",
    sides: 3,
    corners: 3,
  },
];

function ShapeIcon({
  id,
  className = "",
}: {
  id: ShapeId;
  className?: string;
}) {
  switch (id) {
    case "circle":
      return (
        <svg viewBox="0 0 80 80" className={`h-20 w-20 sm:h-24 sm:w-24 ${className}`} aria-hidden>
          <circle cx="40" cy="40" r="28" className="fill-sky-200/90 stroke-slate-800 stroke-[3]" />
        </svg>
      );
    case "square":
      return (
        <svg viewBox="0 0 80 80" className={`h-20 w-20 sm:h-24 sm:w-24 ${className}`} aria-hidden>
          <rect
            x="14"
            y="14"
            width="52"
            height="52"
            rx="4"
            className="fill-teal-200/90 stroke-slate-800 stroke-[3]"
          />
        </svg>
      );
    case "rectangle":
      return (
        <svg viewBox="0 0 100 70" className={`h-16 w-28 sm:h-[4.5rem] sm:w-32 ${className}`} aria-hidden>
          <rect
            x="6"
            y="12"
            width="88"
            height="46"
            rx="4"
            className="fill-violet-200/90 stroke-slate-800 stroke-[3]"
          />
        </svg>
      );
    case "triangle":
      return (
        <svg viewBox="0 0 80 80" className={`h-20 w-20 sm:h-24 sm:w-24 ${className}`} aria-hidden>
          <polygon
            points="40,10 70,68 10,68"
            className="fill-amber-200/90 stroke-slate-800 stroke-[3] stroke-linejoin-round"
          />
        </svg>
      );
    default:
      return null;
  }
}

type QuizQ = {
  prompt: string;
  /** When set, show this shape above the prompt (name-the-shape questions). */
  shapeHint?: ShapeId;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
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

function toMcFour(
  correct: string,
  wrongs: string[],
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const w = [...wrongs];
  while (w.length < 3) w.push("Pentagon");
  const four = [correct, w[0]!, w[1]!, w[2]!] as const;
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

function buildQuizDeck(): QuizQ[] {
  const deck: QuizQ[] = [];

  for (const s of SHAPES) {
    const others = SHAPES.filter((x) => x.id !== s.id).map((x) => x.name);
    deck.push({
      prompt: `What shape is this?`,
      shapeHint: s.id,
      ...toMcFour(s.name, others),
      teach: `That drawing is a ${s.name.toLowerCase()} — ${s.kidLine}`,
    });
  }

  deck.push({
    prompt: "How many corners does a square have?",
    ...toMcFour("4", ["0", "3", "5"]),
    teach: "A square has four square corners — that’s four!",
  });
  deck.push({
    prompt: "How many sides does a triangle have?",
    ...toMcFour("3", ["2", "4", "5"]),
    teach: "Triangle starts with “tri” like three — three sides!",
  });
  deck.push({
    prompt: "Which shape is round with no corners?",
    ...toMcFour("Circle", ["Square", "Triangle", "Rectangle"]),
    teach: "A circle is smooth all around — zero corners.",
  });
  deck.push({
    prompt: "Which shape has four equal sides (like a cracker)?",
    ...toMcFour("Square", ["Rectangle", "Triangle", "Circle"]),
    teach: "All four sides of a square match — neat and even!",
  });

  return deck;
}

const LETTERS = ["A", "B", "C", "D"] as const;

export function GeometryKids() {
  const [quizOn, setQuizOn] = useState(false);
  const [deck, setDeck] = useState<QuizQ[]>([]);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<0 | 1 | 2 | 3 | null>(null);
  const [score, setScore] = useState(0);

  const q = deck[qi] ?? null;
  const showShape = quizOn && q?.shapeHint;

  const startQuiz = useCallback(() => {
    const d = buildQuizDeck()
      .map((item) => ({ item, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ item }) => item);
    setDeck(d);
    setQi(0);
    setPicked(null);
    setScore(0);
    setQuizOn(true);
  }, []);

  const nextQ = useCallback(() => {
    if (!deck.length) return;
    setPicked(null);
    if (qi + 1 >= deck.length) {
      setQuizOn(false);
      setDeck([]);
      setQi(0);
      return;
    }
    setQi((i) => i + 1);
  }, [deck.length, qi]);

  const onPick = (i: 0 | 1 | 2 | 3) => {
    if (!q || picked !== null) return;
    setPicked(i);
    if (i === q.correctIndex) setScore((s) => s + 1);
  };

  const isCorrect = picked !== null && q && picked === q.correctIndex;

  return (
    <div className="w-full max-w-xl space-y-10">
      <section className="rounded-3xl border-2 border-sky-200/90 bg-white/95 p-6 shadow-xl sm:p-8">
        <p className="text-center font-fredoka text-xs font-bold uppercase tracking-widest text-sky-700">
          Shapes you can see everywhere
        </p>
        <h2 className="mt-2 text-center font-fredoka text-2xl font-bold text-slate-900 sm:text-3xl">
          Basic geometry
        </h2>
        <p className="mx-auto mt-3 max-w-md text-center text-sm leading-relaxed text-slate-600">
          Names, sides, and corners — the building blocks before trickier math. Take your time with
          the cards, then try the tiny quiz!
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {SHAPES.map((s) => (
            <div
              key={s.id}
              className="flex flex-col items-center rounded-2xl border-2 border-slate-200/90 bg-gradient-to-b from-white to-slate-50/80 px-4 py-5 text-center shadow-sm"
            >
              <ShapeIcon id={s.id} />
              <p className="mt-3 font-fredoka text-lg font-bold text-slate-900">{s.name}</p>
              <p className="mt-1 text-xs font-semibold text-sky-800">
                {s.id === "circle"
                  ? "Round outline · 0 pointy corners"
                  : `${s.sides} sides · ${s.corners} corners`}
              </p>
              <p className="mt-2 text-sm leading-snug text-slate-600">{s.kidLine}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border-2 border-cyan-200/90 bg-white/95 p-6 shadow-xl sm:p-8">
        <p className="text-center font-fredoka text-xs font-bold uppercase tracking-widest text-cyan-800">
          Quick words
        </p>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
          <li>
            <strong className="text-slate-900">Side</strong> — an edge of a shape. Count them going
            around!
          </li>
          <li>
            <strong className="text-slate-900">Corner (vertex)</strong> — where two sides meet. A
            circle doesn’t have corners.
          </li>
          <li>
            <strong className="text-slate-900">Area</strong> — the space inside a flat shape (we’ll
            measure that later with squares).
          </li>
        </ul>
      </section>

      <section className="rounded-3xl border-2 border-teal-200/90 bg-white/95 p-6 shadow-xl sm:p-8">
        {!quizOn ? (
          <>
            <p className="text-center font-fredoka text-xs font-bold uppercase tracking-widest text-teal-800">
              Practice
            </p>
            <h3 className="mt-2 text-center font-fredoka text-xl font-bold text-slate-900">
              Shape check ✓
            </h3>
            <p className="mt-2 text-center text-sm text-slate-600">
              Mixed questions — shapes, sides, and corners.
            </p>
            <button
              type="button"
              onClick={startQuiz}
              className="mt-6 w-full rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-600 py-4 font-fredoka text-lg font-bold text-white shadow-lg transition hover:brightness-105"
            >
              Start quiz
            </button>
          </>
        ) : q ? (
          <>
            <div className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-700">
              <span>
                Question {qi + 1} / {deck.length}
              </span>
              <span className="rounded-full bg-teal-100 px-3 py-1 text-teal-900">
                Score {score}
              </span>
            </div>

            {showShape && (
              <div className="mt-4 flex justify-center rounded-2xl bg-slate-50 py-6">
                <ShapeIcon id={q.shapeHint!} />
              </div>
            )}

            <p className="mt-6 text-center font-fredoka text-lg font-bold leading-snug text-slate-900 sm:text-xl">
              {q.prompt}
            </p>

            <div className="mt-5 grid gap-3">
              {q.options.map((label, idx) => {
                const i = idx as 0 | 1 | 2 | 3;
                const letter = LETTERS[idx];
                const show =
                  picked === null
                    ? "idle"
                    : i === q.correctIndex
                      ? "ok"
                      : picked === i
                        ? "bad"
                        : "dim";
                return (
                  <button
                    key={`${qi}-${letter}`}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => onPick(i)}
                    className={[
                      "flex min-h-[3rem] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-fredoka font-semibold transition",
                      show === "idle" &&
                        "border-teal-200 bg-teal-50/80 hover:border-teal-400 hover:bg-teal-100",
                      show === "ok" && "border-emerald-500 bg-emerald-100",
                      show === "bad" && "border-rose-400 bg-rose-50",
                      show === "dim" && "border-slate-200 bg-slate-50/80 opacity-60",
                      picked !== null && "cursor-default",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold text-teal-800 shadow-sm">
                      {letter}
                    </span>
                    <span className="text-slate-900">{label}</span>
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="relative z-20 mt-6 space-y-3">
                {isCorrect ? (
                  <p className="text-center font-fredoka text-lg font-bold text-emerald-700">
                    Yes! Great shape brain! 🎉
                  </p>
                ) : (
                  <p className="text-center text-base font-semibold leading-snug text-slate-700">
                    {q.teach}
                  </p>
                )}
                <button
                  type="button"
                  onClick={nextQ}
                  className="w-full rounded-2xl bg-gradient-to-r from-sky-500 to-teal-600 py-3 font-fredoka text-lg font-bold text-white shadow-md transition hover:brightness-105"
                >
                  {qi + 1 >= deck.length ? "Done" : "Next"}
                </button>
              </div>
            )}

            {picked !== null && isCorrect && (
              <div className="pointer-events-none relative -mt-6 min-h-[120px]">
                <div className="absolute inset-x-0 top-0 z-10">
                  <CorrectCelebration show burstKey={score} />
                </div>
              </div>
            )}
          </>
        ) : null}
      </section>
    </div>
  );
}
