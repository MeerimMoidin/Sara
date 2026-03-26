import Link from "next/link";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      {/* Photo background — full resolution, no blur filters on the image */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/hero-kids-lawn.png')" }}
      />
      {/* Light veil only — keeps text readable without washing out or softening the photo */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-white/15 to-white/35"
      />

      {/* Decorative stars */}
      <div className="pointer-events-none absolute left-[8%] top-[12%] text-4xl opacity-80 select-none">
        ✦
      </div>
      <div className="pointer-events-none absolute right-[12%] top-[18%] text-3xl opacity-70 select-none">
        ✧
      </div>
      <div className="pointer-events-none absolute bottom-[20%] right-[18%] text-4xl opacity-75 select-none">
        ★
      </div>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-4 flex flex-col items-center gap-2">
          <p className="inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/92 px-5 py-2 text-sm font-semibold uppercase tracking-[0.2em] text-violet-700 shadow-md">
            <span aria-hidden>🌈</span>
            Welcome
            <span aria-hidden>✨</span>
          </p>
          <p className="font-fredoka text-lg font-bold uppercase tracking-[0.35em] text-violet-950 [text-shadow:0_1px_3px_rgb(255_255_255/_0.95),0_0_20px_rgb(255_255_255/_0.65)] sm:text-xl">
            Samatbek+Meerim
          </p>
        </div>

        <h1 className="font-fredoka text-5xl font-bold leading-tight tracking-tight text-balance sm:text-6xl md:text-7xl lg:text-8xl">
          <span className="inline-block bg-gradient-to-br from-[#e11d48] to-[#fb7185] bg-clip-text text-transparent drop-shadow-sm">
            Sara
          </span>{" "}
          <span className="inline-block bg-gradient-to-br from-[#d97706] to-[#fbbf24] bg-clip-text text-transparent drop-shadow-sm">
            Ramis
          </span>{" "}
          <span className="inline-block bg-gradient-to-br from-[#2563eb] to-[#38bdf8] bg-clip-text text-transparent drop-shadow-sm">
            Safia
          </span>
        </h1>

        <p
          className="mt-8 max-w-lg text-lg font-medium leading-relaxed !text-white [text-shadow:0_1px_3px_rgb(0_0_0/_0.55),0_0_20px_rgb(0_0_0/_0.35)] sm:text-xl"
          style={{ color: "#ffffff" }}
        >
          A bright start for every child—colors, numbers, stories, and endless curiosity.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/math"
            className="rounded-2xl bg-white/90 px-4 py-2 text-base font-semibold text-emerald-700 shadow-md transition hover:bg-white hover:shadow-lg"
          >
            🧮 Math fun
          </Link>
          <Link
            href="/geometry"
            className="rounded-2xl bg-white/70 px-4 py-2 text-base font-semibold text-teal-900 shadow-md backdrop-blur-sm transition hover:bg-white hover:shadow-lg"
          >
            📐 Shapes
          </Link>
          <Link
            href="/wonder"
            className="rounded-2xl bg-white/70 px-4 py-2 text-base font-semibold text-sky-800 shadow-md backdrop-blur-sm transition hover:bg-white hover:shadow-lg"
          >
            🌍 Wonder &amp; facts
          </Link>
          <Link
            href="/typing"
            className="rounded-2xl bg-white/90 px-4 py-2 text-base font-semibold text-indigo-800 shadow-md transition hover:bg-white hover:shadow-lg"
          >
            ⌨️ Keyboard race
          </Link>
          <Link
            href="/piano"
            className="rounded-2xl bg-white/70 px-4 py-2 text-base font-semibold text-amber-900 shadow-md backdrop-blur-sm transition hover:bg-white hover:shadow-lg"
          >
            🎹 Piano lesson
          </Link>
          <Link
            href="/coloring"
            className="rounded-2xl bg-white/90 px-4 py-2 text-base font-semibold text-fuchsia-800 shadow-md transition hover:bg-white hover:shadow-lg"
          >
            🎨 Coloring game
          </Link>
          <Link
            href="/logix"
            className="rounded-2xl bg-white/90 px-4 py-2 text-base font-semibold text-violet-800 shadow-md transition hover:bg-white hover:shadow-lg"
          >
            🧠 Logix
          </Link>
        </div>

        <div className="mt-10">
          <a
            href="https://www.youtube.com/@sarachicago16"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 rounded-2xl border-2 border-white/95 bg-white/92 px-6 py-3 text-base font-semibold text-red-700 shadow-lg transition hover:bg-white hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
          >
            <span className="text-2xl" aria-hidden>
              ▶
            </span>
            <span>
              YouTube:{" "}
              <span className="font-fredoka text-lg tracking-tight">sarachicago16</span>
            </span>
          </a>
          <p className="mt-2 text-sm text-violet-900/55">
            Opens the channel in a new tab
          </p>
        </div>

        <div className="mt-14 flex flex-col items-center gap-2 text-sm text-violet-900/60">
          <span className="text-2xl" aria-hidden>
            🦋 🌻 🚀
          </span>
          <span>Built with care for curious minds</span>
        </div>
      </main>
    </div>
  );
}
