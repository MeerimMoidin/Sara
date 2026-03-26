"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildPassage,
  lettersForLevel,
} from "@/lib/typing-passages";

type Phase = "ready" | "playing" | "done";

const ACCURACY_PASS = 85; /* % needed to unlock longer text */
const MIN_SCORE_PASS = 80; /* alternate pass on composite score */

function formatTime(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m === 0) return `${sec}s`;
  return `${m}m ${sec}s`;
}

export function KeyboardGame() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [maxUnlocked, setMaxUnlocked] = useState(0);
  const [passage, setPassage] = useState("");
  const [phase, setPhase] = useState<Phase>("ready");
  const [cursor, setCursor] = useState(0);
  const [errors, setErrors] = useState(0);
  const [keypresses, setKeypresses] = useState(0);
  const [lastMessage, setLastMessage] = useState("");
  const [flashError, setFlashError] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => Date.now());

  const len = lettersForLevel(levelIndex);

  useEffect(() => {
    if (phase !== "playing" || startedAt === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [phase, startedAt]);

  const startRound = useCallback(() => {
    setPassage(buildPassage(len));
    setPhase("playing");
    setCursor(0);
    setErrors(0);
    setKeypresses(0);
    setLastMessage("");
    setFlashError(false);
    setStartedAt(null);
    setFinishedAt(null);
  }, [len]);

  useEffect(() => {
    if (phase === "playing") {
      wrapRef.current?.focus();
    }
  }, [phase]);

  const stats = useMemo(() => {
    if (phase !== "done" || !startedAt || !finishedAt || !passage.length) {
      return null;
    }
    const elapsed = finishedAt - startedAt;
    const minutes = elapsed / 60000;
    const words = passage.length / 5;
    const rawWpm = minutes > 0.0001 ? words / minutes : 0;
    const wpm = Math.min(220, Math.round(rawWpm));
    const accuracyPct =
      keypresses > 0
        ? Math.round((passage.length / keypresses) * 1000) / 10
        : 100;
    const errorRate = passage.length + errors > 0 ? errors : 0;
    const composite = Math.min(
      100,
      Math.round(accuracyPct * 0.75 + Math.min(25, wpm / 3)),
    );
    const passed =
      accuracyPct >= ACCURACY_PASS || composite >= MIN_SCORE_PASS;
    return {
      elapsed,
      wpm,
      accuracyPct,
      composite,
      passed,
      errorRate,
    };
  }, [phase, startedAt, finishedAt, passage, keypresses, errors]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (phase !== "playing" || !passage) return;

      if (e.key === "Tab") {
        e.preventDefault();
        return;
      }

      if (e.key === "Backspace") {
        e.preventDefault();
        setCursor((c) => Math.max(0, c - 1));
        setLastMessage("");
        setFlashError(false);
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        setPhase("ready");
        return;
      }

      if (e.key.length !== 1 && e.key !== "Enter") return;
      const expected = passage[cursor];
      if (expected === undefined) return;

      e.preventDefault();

      const ch =
        e.key === "Enter" && expected === "\n"
          ? "\n"
          : e.key === "Enter"
            ? null
            : e.key;

      if (ch === null) return;

      if (startedAt === null) {
        setStartedAt(Date.now());
      }

      setKeypresses((k) => k + 1);

      if (ch === expected) {
        setFlashError(false);
        const next = cursor + 1;
        setCursor(next);
        setLastMessage("Correct!");
        if (next >= passage.length) {
          const end = Date.now();
          setFinishedAt(end);
          setPhase("done");
          setLastMessage("");
        }
      } else {
        setErrors((x) => x + 1);
        setLastMessage("Incorrect — try that key again!");
        setFlashError(true);
        window.setTimeout(() => setFlashError(false), 350);
      }
    },
    [phase, passage, cursor, startedAt],
  );

  const goNextLevel = () => {
    const next = levelIndex + 1;
    setLevelIndex(next);
    if (next > maxUnlocked) setMaxUnlocked(next);
    setPhase("ready");
  };

  const sameLevel = () => {
    setPhase("ready");
  };

  return (
    <div className="w-full max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-indigo-950/90">
        <span className="rounded-full bg-white/85 px-3 py-1 shadow-sm">
          Level {levelIndex + 1} · {len} letters
        </span>
        {maxUnlocked > 0 && (
          <span className="rounded-full bg-violet-100/90 px-3 py-1 text-violet-900 shadow-sm">
            Best unlocked: {lettersForLevel(maxUnlocked)} letters
          </span>
        )}
      </div>

      {phase === "ready" && (
        <div className="rounded-3xl border-2 border-white/90 bg-white/90 p-8 text-center shadow-xl backdrop-blur-sm">
          <p className="font-fredoka text-xl font-bold text-indigo-950 sm:text-2xl">
            Keyboard race
          </p>
          <p className="mt-3 text-base leading-relaxed text-indigo-900/85">
            Type the text as fast as you can. Green means correct letters; red
            shows a mistake. Your first round uses{" "}
            <strong>100 letters</strong>, then <strong>150</strong>,{" "}
            <strong>200</strong>, and keeps adding <strong>50</strong> when your
            score is good enough.
          </p>
          <button
            type="button"
            onClick={startRound}
            className="mt-8 w-full rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 py-4 font-fredoka text-lg font-bold text-white shadow-md transition hover:brightness-105 sm:w-auto sm:px-12"
          >
            Start ({len} letters)
          </button>
        </div>
      )}

      {phase === "playing" && passage && (
        <div className="space-y-4">
          <div
            ref={wrapRef}
            tabIndex={0}
            role="textbox"
            aria-label="Typing area — type the passage shown"
            onKeyDown={onKeyDown}
            className="rounded-3xl border-2 border-indigo-200/90 bg-white/95 p-6 shadow-xl outline-none ring-indigo-400 focus-visible:ring-4"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-600">
              Type this ({cursor}/{passage.length})
            </p>
            <p
              className="font-mono text-lg leading-relaxed break-words text-indigo-950 sm:text-xl"
              aria-hidden
            >
              {passage.split("").map((ch, i) => {
                if (i < cursor) {
                  return (
                    <span
                      key={i}
                      className="border-b border-emerald-400 text-emerald-800"
                    >
                      {ch === " " ? "\u00a0" : ch}
                    </span>
                  );
                }
                if (i === cursor) {
                  return (
                    <span
                      key={i}
                      className={
                        flashError
                          ? "rounded border-b-2 border-rose-500 bg-rose-100 text-rose-800"
                          : "rounded border-b-2 border-indigo-600 bg-indigo-100 text-indigo-950"
                      }
                    >
                      {ch === " " ? "\u00a0" : ch}
                    </span>
                  );
                }
                return (
                  <span
                    key={i}
                    className="border-b border-transparent text-indigo-300/90"
                  >
                    {ch === " " ? "\u00a0" : ch}
                  </span>
                );
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/70 px-4 py-3 text-sm font-medium text-indigo-900 shadow-sm">
            <span>Mistakes: {errors}</span>
            <span>Keys pressed: {keypresses}</span>
            {startedAt && (
              <span className="tabular-nums">
                Time: {formatTime(now - startedAt)}
              </span>
            )}
          </div>

          {lastMessage ? (
            <p
              className={`text-center font-fredoka text-lg font-semibold ${
                lastMessage.startsWith("Correct")
                  ? "text-emerald-700"
                  : "text-rose-600"
              }`}
              aria-live="polite"
            >
              {lastMessage}
            </p>
          ) : null}

          <p className="text-center text-xs text-indigo-700/60">
            Backspace to fix a letter · Esc to quit this run
          </p>
        </div>
      )}

      {phase === "done" && stats && (
        <div className="rounded-3xl border-2 border-white/90 bg-white/95 p-8 shadow-xl backdrop-blur-sm">
          <p className="text-center font-fredoka text-2xl font-bold text-indigo-950">
            Finished!
          </p>
          <dl className="mt-6 grid gap-3 text-base text-indigo-900 sm:grid-cols-2">
            <div className="rounded-xl bg-indigo-50/90 p-4">
              <dt className="text-xs font-semibold uppercase text-indigo-600">
                Score
              </dt>
              <dd className="font-fredoka text-3xl font-bold text-indigo-950">
                {stats.composite}
                <span className="text-lg font-semibold text-indigo-600">
                  /100
                </span>
              </dd>
            </div>
            <div className="rounded-xl bg-emerald-50/90 p-4">
              <dt className="text-xs font-semibold uppercase text-emerald-700">
                Accuracy
              </dt>
              <dd className="font-fredoka text-3xl font-bold text-emerald-900">
                {stats.accuracyPct}%
              </dd>
            </div>
            <div className="rounded-xl bg-amber-50/90 p-4">
              <dt className="text-xs font-semibold uppercase text-amber-800">
                Mistakes (wrong keys)
              </dt>
              <dd className="font-fredoka text-3xl font-bold text-amber-950">
                {errors}
              </dd>
            </div>
            <div className="rounded-xl bg-sky-50/90 p-4">
              <dt className="text-xs font-semibold uppercase text-sky-800">
                Speed
              </dt>
              <dd className="font-fredoka text-3xl font-bold text-sky-950">
                {stats.wpm}{" "}
                <span className="text-lg font-semibold">WPM</span>
              </dd>
            </div>
            <div className="sm:col-span-2 rounded-xl bg-violet-50/90 p-4">
              <dt className="text-xs font-semibold uppercase text-violet-700">
                Time
              </dt>
              <dd className="text-lg font-semibold text-violet-950">
                {formatTime(stats.elapsed)}
              </dd>
            </div>
          </dl>

          <p className="mt-6 text-center text-sm text-indigo-800/85">
            {stats.passed ? (
              <>
                Great job — you can unlock a longer passage (
                {lettersForLevel(levelIndex + 1)} letters) next time.
              </>
            ) : (
              <>
                Reach at least <strong>{ACCURACY_PASS}%</strong> accuracy or a{" "}
                <strong>{MIN_SCORE_PASS}</strong> score to unlock longer text.
              </>
            )}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={sameLevel}
              className="rounded-2xl border-2 border-indigo-300 bg-white px-6 py-3 font-fredoka font-bold text-indigo-800 shadow-sm hover:bg-indigo-50"
            >
              Try again ({len} letters)
            </button>
            {stats.passed && (
              <button
                type="button"
                onClick={goNextLevel}
                className="rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 px-6 py-3 font-fredoka font-bold text-white shadow-md hover:brightness-105"
              >
                Next level ({lettersForLevel(levelIndex + 1)} letters)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
