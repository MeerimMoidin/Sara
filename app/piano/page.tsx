import Link from "next/link";
import { PianoGame } from "@/components/PianoGame";

export const metadata = {
  title: "Beginner piano lesson — Mozart · Sara Ramis Safia",
  description:
    "Piano practice: labeled keys, classical tunes, optional microphone.",
};

export default function PianoPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#fff7ed] via-[#fef3c7] to-[#fde68a]">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/80 px-4 py-2 text-sm font-semibold text-amber-950 shadow-sm backdrop-blur-sm transition hover:bg-white"
          >
            ← Home
          </Link>
          <p className="font-fredoka text-lg font-bold text-amber-950 sm:text-xl">
            🎹 Beginner piano lesson
          </p>
        </header>
        <main className="flex flex-1 flex-col items-center pb-12">
          <PianoGame />
        </main>
      </div>
    </div>
  );
}
