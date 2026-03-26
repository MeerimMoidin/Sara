import Link from "next/link";
import { LogixGame } from "@/components/LogixGame";

export const metadata = {
  title: "Logix · Logic playground · Sara Ramis Safia",
  description:
    "Logix — quick logic puzzles for kids: patterns, odd-one-out, and playful brain teasers.",
};

export default function LogixPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#ede9fe] via-[#fae8ff] to-[#e0e7ff]">
      <div
        className="pointer-events-none absolute -right-12 top-20 h-72 w-72 rounded-full bg-fuchsia-300/40 blur-3xl"
        style={{ animation: "float-soft 9s ease-in-out infinite" }}
      />
      <div
        className="pointer-events-none absolute bottom-12 left-[-24px] h-64 w-64 rounded-full bg-violet-300/35 blur-3xl"
        style={{ animation: "float-soft 11s ease-in-out infinite 0.4s" }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/80 px-4 py-2 text-sm font-semibold text-violet-900 shadow-sm backdrop-blur-sm transition hover:bg-white"
          >
            ← Home
          </Link>
          <p className="font-fredoka text-lg font-bold text-violet-950 sm:text-xl">
            🧠 Logix
          </p>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center pb-12">
          <LogixGame />
        </main>
      </div>
    </div>
  );
}
