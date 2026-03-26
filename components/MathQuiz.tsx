"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CorrectCelebration } from "@/components/CorrectCelebration";
import {
  generateMathQuestionForLevel,
  pickUniqueMathQuestion,
  type MathGrade,
  type MathQuestion,
} from "@/lib/math-quiz";

const LETTERS = ["A", "B", "C", "D"] as const;

const GRADE_CHOICES: { value: MathGrade; label: string }[] = [
  { value: 3, label: "3rd grade" },
  { value: 4, label: "4th grade" },
  { value: 5, label: "5th grade" },
  { value: 6, label: "6th grade" },
  { value: 7, label: "7th grade" },
];

const TIER_LABELS = ["Warm-up", "Building up", "Solid", "Tough", "Super challenge"] as const;

const POINTS_PER_STAR = 40;
const FAST_ANSWER_MS = 12_000;
/** Must hit this streak of correct answers in a row (badge stays earned). */
const MATH_STAR_STREAK = 5;
const FAST_THINKER_FAST_WINS = 3;

function formatFirstName(name: string): string {
  const t = name.trim();
  if (!t) return "Friend";
  const first = t.split(/\s+/)[0] ?? t;
  return first[0].toUpperCase() + first.slice(1).toLowerCase();
}

function starRow(count: number, maxVisual = 8) {
  const n = Math.min(count, maxVisual);
  const more = count > maxVisual ? count - maxVisual : 0;
  return { filled: n, more };
}

export function MathQuiz() {
  const usedMathKeys = useRef<Set<string>>(new Set());
  const questionStartRef = useRef<number>(Date.now());
  const mathStarToastDone = useRef(false);
  const fastThinkerToastDone = useRef(false);

  const [gateName, setGateName] = useState("");
  const [gateGrade, setGateGrade] = useState<MathGrade>(5);
  const [gateError, setGateError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);

  const [grade, setGrade] = useState<MathGrade>(5);
  const [playerName, setPlayerName] = useState("");

  const [q, setQ] = useState<MathQuestion | null>(null);
  const [picked, setPicked] = useState<0 | 1 | 2 | 3 | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [questionTier, setQuestionTier] = useState(0);

  const [points, setPoints] = useState(0);
  const [fastCorrectCount, setFastCorrectCount] = useState(0);
  const [badgeMathStar, setBadgeMathStar] = useState(false);
  const [badgeFastThinker, setBadgeFastThinker] = useState(false);
  const [badgeMessage, setBadgeMessage] = useState<string | null>(null);

  useEffect(() => {
    if (started && q) questionStartRef.current = Date.now();
  }, [q, started]);

  const begin = () => {
    const name = gateName.trim();
    if (!name) {
      setGateError("Please type your name.");
      return;
    }
    setGateError(null);
    const g = gateGrade;
    setGrade(g);
    setPlayerName(name);
    usedMathKeys.current.clear();
    mathStarToastDone.current = false;
    fastThinkerToastDone.current = false;
    setStreak(0);
    setQuestionTier(0);
    setPoints(0);
    setFastCorrectCount(0);
    setBadgeMathStar(false);
    setBadgeFastThinker(false);
    setBadgeMessage(null);
    setQ(
      pickUniqueMathQuestion(usedMathKeys.current, () =>
        generateMathQuestionForLevel({ grade: g, difficultyTier: 0 }),
      ),
    );
    setPicked(null);
    setCorrectCount(0);
    setTotalAnswered(0);
    setStarted(true);
  };

  const next = useCallback(() => {
    if (!started) return;
    setBadgeMessage(null);
    const tier = Math.min(4, streak) as 0 | 1 | 2 | 3 | 4;
    setQuestionTier(tier);
    setQ(
      pickUniqueMathQuestion(usedMathKeys.current, () =>
        generateMathQuestionForLevel({
          grade,
          difficultyTier: tier,
        }),
      ),
    );
    setPicked(null);
  }, [started, grade, streak]);

  const onPick = (index: 0 | 1 | 2 | 3) => {
    if (picked !== null || !q) return;
    setPicked(index);
    setTotalAnswered((t) => t + 1);
    if (index === q.correctIndex) {
      const elapsed = Date.now() - questionStartRef.current;
      const isFast = elapsed <= FAST_ANSWER_MS;
      const newStreak = streak + 1;
      const gained = 20 + newStreak * 5 + (isFast ? 15 : 0);
      setPoints((p) => p + gained);
      setCorrectCount((c) => c + 1);
      setStreak(newStreak);

      if (newStreak >= MATH_STAR_STREAK) {
        setBadgeMathStar(true);
        if (!mathStarToastDone.current) {
          mathStarToastDone.current = true;
          setBadgeMessage("New badge: Math Star ⭐");
        }
      }

      if (isFast) {
        setFastCorrectCount((f) => {
          const nf = f + 1;
          if (nf >= FAST_THINKER_FAST_WINS) {
            setBadgeFastThinker(true);
            if (!fastThinkerToastDone.current) {
              fastThinkerToastDone.current = true;
              setBadgeMessage("New badge: Fast Thinker ⚡");
            }
          }
          return nf;
        });
      }
    } else {
      setStreak(0);
    }
  };

  const isCorrect = picked !== null && q !== null && picked === q.correctIndex;
  const displayName = formatFirstName(playerName);

  const starCount = Math.floor(points / POINTS_PER_STAR);
  const { filled: starsShown, more: starsExtra } = starRow(starCount);
  const progressIntoStar =
    starCount > 0 ? (points % POINTS_PER_STAR) / POINTS_PER_STAR : points / POINTS_PER_STAR;

  if (!started || !q) {
    return (
      <div className="w-full max-w-lg">
        <div className="rounded-3xl border-2 border-white/90 bg-white/90 p-6 shadow-xl backdrop-blur-sm sm:p-8">
          <h2 className="font-fredoka text-xl font-bold text-emerald-950 sm:text-2xl">
            Before we start
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-emerald-900/80">
            Pick <strong>one grade</strong> — every question matches that level.
            Start gentle, then climb from <strong>easy to harder</strong> as your
            correct streak grows. Story problems always star{" "}
            <strong>Sara</strong>, <strong>Ramis</strong>, and{" "}
            <strong>Safia</strong>. No fractions — play for points, stars, and
            badges!
          </p>
          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="text-sm font-semibold text-emerald-900">
                Your name
              </span>
              <input
                type="text"
                value={gateName}
                onChange={(e) => setGateName(e.target.value)}
                autoComplete="given-name"
                className="mt-1 w-full rounded-2xl border-2 border-emerald-200 bg-white px-4 py-3 font-fredoka text-lg text-emerald-950 outline-none focus:border-emerald-500"
                placeholder="e.g. Meerim"
                maxLength={48}
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-emerald-900">
                Your grade (class level)
              </span>
              <select
                value={gateGrade}
                onChange={(e) =>
                  setGateGrade(Number(e.target.value) as MathGrade)
                }
                className="mt-1 w-full rounded-2xl border-2 border-emerald-200 bg-white px-4 py-3 font-fredoka text-lg text-emerald-950 outline-none focus:border-emerald-500"
              >
                {GRADE_CHOICES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            {gateError && (
              <p className="text-sm font-medium text-rose-600">{gateError}</p>
            )}
            <button
              type="button"
              onClick={begin}
              className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 font-fredoka text-lg font-bold text-white shadow-md transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              Start math
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg">
      {/* Game HUD */}
      <div className="mb-4 rounded-2xl border-2 border-amber-200/90 bg-gradient-to-br from-amber-50/95 to-lime-50/90 p-4 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-fredoka text-sm font-bold uppercase tracking-wide text-amber-900/80">
              Your game
            </p>
            <p className="mt-1 font-fredoka text-lg font-bold text-emerald-900">
              {points} points
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-amber-900/70">Stars</p>
            <p className="font-fredoka text-xl leading-tight text-amber-950">
              {Array.from({ length: starsShown }, (_, i) => (
                <span key={`s-${i}`} aria-hidden>
                  ⭐
                </span>
              ))}
              {starsExtra > 0 && (
                <span className="ml-1 text-base font-bold">+{starsExtra}</span>
              )}
              {starCount === 0 && (
                <span className="text-base font-medium text-amber-800/70">
                  Win points to fill stars!
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs font-semibold text-emerald-900/80">
            <span>Next star</span>
            <span>
              {points % POINTS_PER_STAR}/{POINTS_PER_STAR} pts
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full border border-emerald-200/80 bg-white/80 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-lime-400 transition-[width] duration-500 ease-out"
              style={{
                width: `${Math.min(100, Math.max(2, progressIntoStar * 100))}%`,
              }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span
            className={[
              "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-bold shadow-sm",
              badgeMathStar
                ? "border-amber-400 bg-amber-100 text-amber-950"
                : "border-dashed border-stone-300 bg-white/60 text-stone-500",
            ].join(" ")}
          >
            {badgeMathStar ? "⭐" : "○"} Math Star
          </span>
          <span
            className={[
              "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-bold shadow-sm",
              badgeFastThinker
                ? "border-sky-400 bg-sky-100 text-sky-950"
                : "border-dashed border-stone-300 bg-white/60 text-stone-500",
            ].join(" ")}
          >
            {badgeFastThinker ? "⚡" : "○"} Fast Thinker
          </span>
        </div>
        <p className="mt-2 text-[11px] leading-snug text-emerald-800/75">
          Math Star: get {MATH_STAR_STREAK} in a row correct. Fast Thinker:{" "}
          {FAST_THINKER_FAST_WINS} correct picks, each under ~{FAST_ANSWER_MS / 1000}
          s.
        </p>
        {badgeMessage && (
          <p className="mt-2 font-fredoka text-sm font-bold text-teal-700 animate-pulse">
            {badgeMessage}
          </p>
        )}
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-emerald-900/80">
        <span className="rounded-full bg-white/80 px-3 py-1 shadow-sm">
          {q.label}
        </span>
        <span className="rounded-full bg-emerald-100/90 px-3 py-1 text-emerald-900 shadow-sm">
          Right: {correctCount}/{totalAnswered || 0}
        </span>
        <span className="rounded-full bg-amber-100/90 px-3 py-1 text-amber-950 shadow-sm">
          {GRADE_CHOICES.find((c) => c.value === grade)?.label ?? `Grade ${grade}`}{" "}
          · {TIER_LABELS[questionTier]} ({questionTier}/4)
        </span>
      </div>

      <div className="relative overflow-hidden rounded-3xl border-2 border-white/90 bg-white/90 p-6 shadow-xl backdrop-blur-sm sm:p-8">
        <div className="relative z-10">
          <p className="font-fredoka text-lg font-semibold leading-snug text-emerald-800 sm:text-xl">
            {displayName}, what is this one?
          </p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-emerald-700/85">
            Only {GRADE_CHOICES.find((c) => c.value === grade)?.label ?? `grade ${grade}`}{" "}
            math · harder steps as your streak grows (
            {TIER_LABELS[questionTier]})
          </p>
          <p className="mt-3 font-fredoka text-xl font-semibold leading-snug text-emerald-950 sm:text-2xl">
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
                  key={`${q.prompt}-${letter}-${text}`}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => onPick(idx)}
                  className={[
                    "flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-semibold transition",
                    show === "idle" &&
                      "border-emerald-200/80 bg-emerald-50/80 text-emerald-950 hover:border-emerald-400 hover:bg-emerald-100/90",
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
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/90 text-base font-bold text-emerald-800 shadow-sm">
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
            {isCorrect ? (
              <p className="text-center font-fredoka text-lg font-semibold text-emerald-700">
                Great job! 🎉
              </p>
            ) : (
              <div className="text-center">
                <p className="font-fredoka text-base font-semibold leading-relaxed text-emerald-950/90">
                  {q.wrongExplain}
                </p>
                <p className="mt-2 text-sm text-emerald-800/75">
                  Good try — tap Next question when you’re ready.
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={next}
              className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 font-fredoka text-lg font-bold text-white shadow-md transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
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

      <p className="mt-4 text-center text-sm text-emerald-900/60">
        Pick your grade at the start · Sara, Ramis &amp; Safia in stories · easy →
        harder with streaks
      </p>
    </div>
  );
}
