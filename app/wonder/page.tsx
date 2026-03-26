import Link from "next/link";
import { WonderQuiz } from "@/components/WonderQuiz";

export const metadata = {
  title: "Wonder & facts · Sara Ramis Safia",
  description:
    "Quiz: countries, continents, planets, and geography — multiple choice with fair answers.",
};

export default function WonderPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#e0f2fe] via-[#f0f9ff] to-[#dbeafe]">
      <div
        className="pointer-events-none absolute -left-16 top-24 h-72 w-72 rounded-full bg-sky-300/40 blur-3xl"
        style={{ animation: "float-soft 9s ease-in-out infinite" }}
      />
      <div
        className="pointer-events-none absolute bottom-10 right-[-30px] h-64 w-64 rounded-full bg-blue-300/35 blur-3xl"
        style={{ animation: "float-soft 11s ease-in-out infinite 0.5s" }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/70 px-4 py-2 text-sm font-semibold text-sky-900 shadow-sm backdrop-blur-sm transition hover:bg-white"
          >
            ← Home
          </Link>
          <p className="font-fredoka text-lg font-bold text-sky-950 sm:text-xl">
            🌍 Wonder &amp; facts
          </p>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center pb-12">
          <WonderQuiz />
        </main>
      </div>
    </div>
  );
}
