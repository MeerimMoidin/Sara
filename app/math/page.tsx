import Link from "next/link";
import { MathQuiz } from "@/components/MathQuiz";

export const metadata = {
  title: "Math fun · Sara Ramis Safia",
  description:
    "Choose grade (3–7), play math games with Sara, Ramis & Safia stories, difficulty grows with your streak — no fractions.",
};

export default function MathPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#d1fae5] via-[#ecfccb] to-[#a7f3d0]">
      <div
        className="pointer-events-none absolute -right-20 top-24 h-64 w-64 rounded-full bg-lime-300/40 blur-3xl"
        style={{ animation: "float-soft 9s ease-in-out infinite" }}
      />
      <div
        className="pointer-events-none absolute bottom-16 left-[-40px] h-56 w-56 rounded-full bg-emerald-300/35 blur-3xl"
        style={{ animation: "float-soft 11s ease-in-out infinite 0.5s" }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/70 px-4 py-2 text-sm font-semibold text-emerald-900 shadow-sm backdrop-blur-sm transition hover:bg-white"
          >
            ← Home
          </Link>
          <p className="font-fredoka text-lg font-bold text-emerald-900 sm:text-xl">
            🧮 Math fun
          </p>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center pb-12">
          <MathQuiz />
        </main>
      </div>
    </div>
  );
}
