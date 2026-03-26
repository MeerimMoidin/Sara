import Link from "next/link";
import { ColoringGame } from "@/components/ColoringGame";

export const metadata = {
  title: "Coloring game · Sara Ramis Safia",
  description: "A fun coloring page with tap-to-paint shapes and bright colors.",
};

export default function ColoringPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#f5d0fe] via-[#fdf2f8] to-[#dbeafe]">
      <div
        className="pointer-events-none absolute -left-16 top-24 h-72 w-72 rounded-full bg-fuchsia-300/40 blur-3xl"
        style={{ animation: "float-soft 9s ease-in-out infinite" }}
      />
      <div
        className="pointer-events-none absolute bottom-10 right-[-30px] h-64 w-64 rounded-full bg-sky-300/35 blur-3xl"
        style={{ animation: "float-soft 11s ease-in-out infinite 0.5s" }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/70 px-4 py-2 text-sm font-semibold text-violet-900 shadow-sm backdrop-blur-sm transition hover:bg-white"
          >
            ← Home
          </Link>
          <p className="font-fredoka text-lg font-bold text-violet-950 sm:text-xl">
            🎨 Coloring game
          </p>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center pb-12">
          <ColoringGame />
        </main>
      </div>
    </div>
  );
}
