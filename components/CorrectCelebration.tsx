"use client";

import type { CSSProperties } from "react";
import { useMemo } from "react";

const EMOJIS = ["🎉", "🌟", "✨", "⭐", "🎊", "🏆"];

function makeParticles(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.08;
    const dist = 58 + (i % 6) * 11;
    return {
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      hue: (i * 41) % 360,
      delay: i * 0.018,
    };
  });
}

type Props = {
  show: boolean;
  /** Change when a new correct answer happens so the burst replays. */
  burstKey: number;
};

export function CorrectCelebration({ show, burstKey }: Props) {
  const particles = useMemo(() => makeParticles(32), [burstKey]);
  const emoji = useMemo(
    () => EMOJIS[burstKey % EMOJIS.length],
    [burstKey],
  );

  if (!show) return null;

  return (
    <div
      className="correct-celebration pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden rounded-3xl"
      aria-hidden
    >
      {/* Expanding rings — firework feel */}
      <span
        className="absolute left-1/2 top-[42%] h-24 w-24 rounded-full border-4 border-amber-300/80"
        style={{
          animation: "celebrate-ring 0.75s ease-out forwards",
        }}
      />
      <span
        className="absolute left-1/2 top-[42%] h-24 w-24 rounded-full border-4 border-fuchsia-400/70"
        style={{
          animation: "celebrate-ring 0.85s ease-out 0.08s forwards",
        }}
      />

      {/* Particle bursts */}
      {particles.map((p, i) => (
        <span
          key={`${burstKey}-${i}`}
          className="absolute h-2 w-2 rounded-full shadow-sm"
          style={
            {
              left: "50%",
              top: "42%",
              backgroundColor: `hsl(${p.hue}, 92%, 58%)`,
              boxShadow: `0 0 6px hsl(${p.hue}, 90%, 55%)`,
              animation: `celebrate-firework 0.9s ease-out forwards`,
              animationDelay: `${p.delay}s`,
              "--dx": `${p.dx}px`,
              "--dy": `${p.dy}px`,
            } as CSSProperties
          }
        />
      ))}

      {/* Pop-out emoji */}
      <span
        className="relative z-10 select-none text-7xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.15)] sm:text-8xl"
        style={{
          animation: "celebrate-emoji-pop 0.7s cubic-bezier(0.34, 1.45, 0.64, 1) forwards",
        }}
      >
        {emoji}
      </span>
    </div>
  );
}
