"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MELODIES } from "@/lib/melodies";
import {
  freqToMidi,
  midiToFreq,
  midiToLetterLabel,
  midiToNoteString,
  noteToMidi,
  playPianoNote,
} from "@/lib/piano-notes";
import { detectPitchHz } from "@/lib/pitch-detect";

const MIN_MIDI = 60;
const MAX_MIDI = 79;
const WHITE_KEY_CODES = "asdfghjklweu";
const WHITE_MIDIS = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79];

function buildKeyboard(): { midi: number; isBlack: boolean }[] {
  const out: { midi: number; isBlack: boolean }[] = [];
  for (let m = MIN_MIDI; m <= MAX_MIDI; m++) {
    const pc = m % 12;
    const isBlack = [1, 3, 6, 8, 10].includes(pc);
    out.push({ midi: m, isBlack });
  }
  return out;
}

const KEYBOARD = buildKeyboard();

export function PianoGame() {
  const [melodyId, setMelodyId] = useState(MELODIES[0].id);
  const melody = useMemo(
    () => MELODIES.find((m) => m.id === melodyId) ?? MELODIES[0],
    [melodyId],
  );

  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [heardLabel, setHeardLabel] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  const audioRef = useRef<AudioContext | null>(null);
  const previewTimeoutsRef = useRef<number[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const matchStreakRef = useRef(0);

  const current = melody.notes[step];
  const expectedMidi = current ? noteToMidi(current.note) : null;
  const sameNoteAsPrevious =
    step > 0 && current && melody.notes[step - 1]?.note === current.note;

  const ensureAudio = useCallback(async () => {
    if (!audioRef.current) audioRef.current = new AudioContext();
    await audioRef.current.resume();
    return audioRef.current;
  }, []);

  const pressMidi = useCallback(
    async (midi: number) => {
      if (done || expectedMidi === null) {
        const ctx = await ensureAudio();
        playPianoNote(ctx, midiToFreq(midi), 0.14);
        return;
      }
      if (midi !== expectedMidi) {
        setHint("Not quite — try the pink key.");
        const ctx = await ensureAudio();
        playPianoNote(ctx, midiToFreq(midi), 0.14);
        return;
      }
      const dur = current?.durationSec ?? 0.32;
      setHint(null);
      setStep((s) => {
        if (s >= melody.notes.length - 1) {
          queueMicrotask(() => setDone(true));
          return s;
        }
        return s + 1;
      });
      const ctx = await ensureAudio();
      playPianoNote(ctx, midiToFreq(midi), dur);
    },
    [done, expectedMidi, melody.notes.length, ensureAudio, current?.durationSec],
  );

  const previewMelody = useCallback(async () => {
    const ctx = await ensureAudio();
    previewTimeoutsRef.current.forEach((id) => clearTimeout(id));
    previewTimeoutsRef.current = [];
    let accSec = 0;
    for (const row of melody.notes) {
      const d = row.durationSec ?? 0.32;
      const freq = midiToFreq(noteToMidi(row.note));
      const startAt = accSec;
      const id = window.setTimeout(() => {
        playPianoNote(ctx, freq, d);
      }, startAt * 1000);
      previewTimeoutsRef.current.push(id);
      accSec += d + 0.05;
    }
  }, [melody.notes, ensureAudio]);

  useEffect(() => {
    return () => previewTimeoutsRef.current.forEach((id) => clearTimeout(id));
  }, []);

  useEffect(() => {
    const map: Record<string, number> = {};
    WHITE_KEY_CODES.split("").forEach((ch, i) => {
      if (WHITE_MIDIS[i] !== undefined) map[ch] = WHITE_MIDIS[i];
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k in map) e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k in map) {
        e.preventDefault();
        void pressMidi(map[k]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [pressMidi]);

  useEffect(() => {
    setStep(0);
    setDone(false);
    setHint(null);
    matchStreakRef.current = 0;
  }, [melodyId]);

  useEffect(() => {
    matchStreakRef.current = 0;
  }, [step]);

  useEffect(() => {
    if (!micOn || done || expectedMidi === null) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      setHeardLabel(null);
      return;
    }
    let cancelled = false;
    const buffer = new Float32Array(4096);

    const start = async () => {
      setMicError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const ctx = await ensureAudio();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 4096;
        analyser.smoothingTimeConstant = 0.35;
        src.connect(analyser);
        analyserRef.current = analyser;

        const tick = () => {
          if (cancelled || !analyserRef.current) return;
          analyserRef.current.getFloatTimeDomainData(buffer);
          const hz = detectPitchHz(buffer, ctx.sampleRate);
          if (hz) {
            const midi = Math.round(freqToMidi(hz));
            setHeardLabel(midiToNoteString(midi));
            if (midi === expectedMidi) {
              matchStreakRef.current += 1;
              if (matchStreakRef.current >= 12) {
                matchStreakRef.current = 0;
                setHint(null);
                if (step >= melody.notes.length - 1) setDone(true);
                else setStep((s) => s + 1);
              }
            } else matchStreakRef.current = 0;
          } else setHeardLabel(null);
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch {
        setMicError("Microphone not available — use click mode.");
        setMicOn(false);
      }
    };
    void start();
    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      analyserRef.current = null;
    };
  }, [micOn, done, expectedMidi, step, melody.notes.length, ensureAudio]);

  const restart = () => {
    setStep(0);
    setDone(false);
    setHint(null);
  };

  return (
    <div className="w-full max-w-3xl space-y-6">
      <div className="rounded-2xl border-2 border-amber-200/80 bg-amber-50/90 p-4 text-sm text-amber-950">
        <p className="font-fredoka text-lg font-bold">Beginner piano</p>
        <p className="mt-1">
          Pink key = next note. Letter keys A–U = white keys. ▶ Hear the tune
          first.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <label className="block font-semibold text-stone-800">
          Piece
          <select
            value={melodyId}
            onChange={(e) => setMelodyId(e.target.value)}
            className="mt-1 block w-full rounded-xl border-2 border-stone-200 bg-white px-3 py-2 font-fredoka sm:w-80"
          >
            {MELODIES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title} — {m.composer}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void previewMelody()}
            className="rounded-xl border-2 border-amber-400 bg-amber-100 px-4 py-2 text-sm font-semibold"
          >
            ▶ Hear the tune
          </button>
          <button
            type="button"
            onClick={restart}
            className="rounded-xl border-2 border-stone-300 bg-white px-4 py-2 text-sm font-semibold"
          >
            Restart
          </button>
        </div>
      </div>

      <p className="text-sm text-stone-600">{melody.blurb}</p>

      {done ? (
        <div className="rounded-3xl border-2 border-amber-400 bg-amber-50 p-8 text-center">
          <p className="font-fredoka text-2xl font-bold">You played it! 🎵</p>
          <button
            type="button"
            onClick={restart}
            className="mt-4 rounded-2xl bg-amber-600 px-6 py-3 font-bold text-white"
          >
            Again
          </button>
        </div>
      ) : (
        <>
          <div className="rounded-3xl border-2 border-stone-200 bg-white/95 p-6">
            <p className="text-xs uppercase text-stone-500">
              Step {step + 1} / {melody.notes.length}
            </p>
            <p className="mt-2 font-fredoka text-3xl font-bold">
              Play: <span className="text-pink-600">{current.letter}</span>
            </p>
            <p className="text-sm text-stone-600">
              Note: <strong className="text-pink-700">{current.note}</strong>
            </p>
            {sameNoteAsPrevious && (
              <p className="mt-2 text-sm text-pink-700">Same key again!</p>
            )}
          </div>

          <label className="flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={micOn}
              onChange={(e) => setMicOn(e.target.checked)}
              className="h-5 w-5 rounded"
            />
            Listen with microphone
          </label>
          {micError && <p className="text-sm text-rose-600">{micError}</p>}
          {micOn && !micError && (
            <p className="text-sm text-emerald-700">I hear: {heardLabel ?? "…"}</p>
          )}
          {hint && <p className="text-center text-rose-600">{hint}</p>}

          <div className="overflow-x-auto pb-2">
            <div className="flex min-w-max justify-center gap-0.5">
              {KEYBOARD.map(({ midi, isBlack }) => {
                const label = midiToLetterLabel(midi);
                const isTarget = midi === expectedMidi;
                return (
                  <button
                    key={midi}
                    type="button"
                    onClick={() => void pressMidi(midi)}
                    className={[
                      "relative flex min-h-[7.5rem] w-10 shrink-0 flex-col justify-end rounded-b-lg border-2 px-1 pb-2 text-xs font-bold sm:w-11",
                      isBlack
                        ? isTarget
                          ? "z-10 -mx-3 h-28 border-pink-500 bg-gradient-to-b from-pink-900 to-zinc-900 text-white sm:w-8"
                          : "z-10 -mx-3 h-28 border-zinc-800 bg-zinc-800 text-white sm:w-8"
                        : isTarget
                          ? "border-pink-500 bg-pink-100 ring-4 ring-pink-400"
                          : "border-stone-300 bg-stone-50",
                    ].join(" ")}
                  >
                    <span className="text-[10px] opacity-80">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="text-center text-sm text-stone-600">
            Keys: <kbd className="rounded bg-stone-200 px-1">A</kbd>–
            <kbd className="rounded bg-stone-200 px-1">U</kbd> (C4–G5)
          </p>
        </>
      )}
    </div>
  );
}
