"use client";

import { useCallback, useRef, useState } from "react";
import { CorrectCelebration } from "@/components/CorrectCelebration";
import {
  nextUniqueWonderQuestion,
  type WonderQuestion,
} from "@/lib/wonder-facts-data";

const LETTERS = ["A", "B", "C", "D"] as const;

export function WonderQuiz() {
  const usedWonderIds = useRef<Set<string>>(new Set());
  const [q, setQ] = useState<WonderQuestion>(() =>
    nextUniqueWonderQuestion(usedWonderIds.current),
  );
  const [picked, setPicked] = useState<0 | 1 | 2 | 3 | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);

  const next = useCallback(() => {
    setQ(nextUniqueWonderQuestion(usedWonderIds.current));
    setPicked(null);
  }, []);

  const onPick = (index: 0 | 1 | 2 | 3) => {
    if (picked !== null) return;
    setPicked(index);
    setTotalAnswered((t) => t + 1);
    if (index === q.correctIndex) setCorrectCount((c) => c + 1);
  };

  const isCorrect = picked !== null && picked === q.correctIndex;

  return (
    <div className="w-full max-w-lg">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-sky-900/90">
        <span className="rounded-full bg-white/85 px-3 py-1 shadow-sm">
          {q.category}
        </span>
        <span className="rounded-full bg-sky-100/90 px-3 py-1 text-sky-950 shadow-sm">
          Score: {correctCount}/{totalAnswered || 0}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-3xl border-2 border-white/90 bg-white/90 p-6 shadow-xl backdrop-blur-sm sm:p-8">
        <div className="relative z-10">
          <p className="font-fredoka text-xl font-semibold leading-snug text-sky-950 sm:text-2xl">
            {q.prompt}
          </p>

          <div className="mt-6 grid gap-3">
          {q.options.map((text, i) => {
            const idx = i as 0 | 1 | 2 | 3;
            const letter = LETTERS[i];
            const show =
              picked === null
                ? "idle"
                : idx === q.correctIndex
                  ? "correct"
                  : picked === idx
                    ? "wrong"
                    : "dim";

            return (
              <button
                key={`${q.id}-${letter}-${text}`}
                type="button"
                disabled={picked !== null}
                onClick={() => onPick(idx)}
                className={[
                  "flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-semibold transition",
                  show === "idle" &&
                    "border-sky-200/80 bg-sky-50/90 text-sky-950 hover:border-sky-400 hover:bg-sky-100/90",
                  show === "correct" &&
                    "border-emerald-500 bg-emerald-200 text-emerald-950",
                  show === "wrong" &&
                    "border-rose-400 bg-rose-100 text-rose-950",
                  show === "dim" &&
                    "border-zinc-200/80 bg-zinc-50/80 text-zinc-500",
                  picked !== null && "cursor-default",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/90 text-base font-bold text-sky-800 shadow-sm">
                  {letter}
                </span>
                <span>{text}</span>
              </button>
            );
          })}
          </div>
        </div>

        {picked !== null && (
          <div className="relative z-30 mt-6 space-y-4">
            <p
              className={`text-center font-fredoka text-lg font-semibold ${
                isCorrect ? "text-emerald-700" : "text-rose-700"
              }`}
            >
              {isCorrect ? "Nice work!" : "Good try — keep going! 💪"}
            </p>
            <button
              type="button"
              onClick={next}
              className="w-full rounded-2xl bg-gradient-to-r from-sky-500 to-blue-500 py-3 font-fredoka text-lg font-bold text-white shadow-md transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              Next question
            </button>
          </div>
        )}

        {picked !== null && isCorrect && (
          <div className="pointer-events-none absolute inset-0 z-20">
            <CorrectCelebration show burstKey={correctCount} />
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-sm text-sky-900/65">
        Countries · continents · planets · geography — four related choices each
        time
      </p>
    </div>
  );
}
