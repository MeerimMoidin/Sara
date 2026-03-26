import Link from "next/link";
import { KeyboardGame } from "@/components/KeyboardGame";

export const metadata = {
  title: "Keyboard race · Sara Ramis Safia",
  description:
    "Type the passage fast — live feedback, score, and longer texts as you improve.",
};

export default function TypingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#e0e7ff] via-[#f5f3ff] to-[#cffafe]">
      <div
        className="pointer-events-none absolute right-[-60px] top-20 h-72 w-72 rounded-full bg-violet-300/40 blur-3xl"
        style={{ animation: "float-soft 9s ease-in-out infinite" }}
      />
      <div
        className="pointer-events-none absolute bottom-12 left-[-40px] h-64 w-64 rounded-full bg-cyan-300/35 blur-3xl"
        style={{ animation: "float-soft 11s ease-in-out infinite 0.5s" }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/70 px-4 py-2 text-sm font-semibold text-indigo-900 shadow-sm backdrop-blur-sm transition hover:bg-white"
          >
            ← Home
          </Link>
          <p className="font-fredoka text-lg font-bold text-indigo-950 sm:text-xl">
            ⌨️ Keyboard race
          </p>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center pb-12">
          <KeyboardGame />
        </main>
      </div>
    </div>
  );
}
