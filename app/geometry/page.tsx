import Link from "next/link";
import { GeometryKids } from "@/components/GeometryKids";

export const metadata = {
  title: "Geometry basics · Sara Ramis Safia",
  description:
    "Friendly shapes for kids — circle, square, rectangle, triangle, plus a short quiz.",
};

export default function GeometryPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#e0f2fe] via-[#ccfbf1] to-[#cffafe]">
      <div
        className="pointer-events-none absolute -right-16 top-16 h-72 w-72 rounded-full bg-cyan-300/35 blur-3xl"
        style={{ animation: "float-soft 9s ease-in-out infinite" }}
      />
      <div
        className="pointer-events-none absolute bottom-16 left-[-32px] h-64 w-64 rounded-full bg-teal-300/30 blur-3xl"
        style={{ animation: "float-soft 11s ease-in-out infinite 0.5s" }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/75 px-4 py-2 text-sm font-semibold text-teal-900 shadow-sm backdrop-blur-sm transition hover:bg-white"
          >
            ← Home
          </Link>
          <p className="font-fredoka text-lg font-bold text-teal-950 sm:text-xl">
            📐 Shape basics
          </p>
        </header>

        <main className="flex flex-1 flex-col items-center pb-12">
          <GeometryKids />
        </main>
      </div>
    </div>
  );
}
