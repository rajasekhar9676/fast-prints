"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Layers, Pause, Play, Sparkles, Zap } from "lucide-react";

type PrintJobMode = {
  id: "cards" | "foil" | "stickers";
  label: string;
  spec: string;
  rate: string;
  href: string;
  sheetClass: string;
  accentClass: string;
  jobName: string;
};

const PRINT_JOBS: PrintJobMode[] = [
  {
    id: "cards",
    label: "350GSM Business Cards",
    spec: "Crisp CMYK · Square or Smooth Rounded Die-Cut",
    rate: "From ₹2/card",
    href: "/visiting-cards",
    sheetClass:
      "bg-gradient-to-br from-white via-[#faf7f0] to-[#efe7d6] text-ink-950 border border-amber-200/80",
    accentClass: "bg-ink-950 text-amber-400",
    jobName: "FAST PRINTS · 350GSM BOARD",
  },
  {
    id: "foil",
    label: "Gold Metallic & Luxury",
    spec: "Velvet Black & Linen Textures · Raised Metallic Stamp",
    rate: "From ₹3.5/card",
    href: "/premium-visiting-cards",
    sheetClass:
      "bg-gradient-to-br from-[#1b1917] via-[#12100e] to-[#262018] text-amber-200 border border-amber-400/60",
    accentClass: "bg-amber-400 text-ink-950",
    jobName: "METALLIC GOLD FOIL · BTM",
  },
  {
    id: "stickers",
    label: "N.T. Vinyl Stickers",
    spec: "Waterproof Tear-Proof Labels · 1×1 to 6×6 Contour Cut",
    rate: "Same-Day Cut",
    href: "/stickers-labels",
    sheetClass:
      "bg-gradient-to-br from-[#ecfdf5] via-white to-[#fffbeb] text-emerald-950 border border-emerald-300/70",
    accentClass: "bg-emerald-600 text-white",
    jobName: "KISS-CUT N.T. LABELS",
  },
];

function SheetArtworkPreview({ job }: { job: PrintJobMode }) {
  if (job.id === "foil") {
    return (
      <div className="grid grid-cols-2 gap-1.5 w-full h-full p-2">
        {[0, 1, 2, 3].map((slot) => (
          <div
            key={slot}
            className="rounded border border-amber-400/50 bg-[#171412] p-1.5 flex flex-col justify-between shadow-inner"
          >
            <div className="flex items-center justify-between">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span className="h-[2px] w-6 rounded bg-amber-400/50" />
            </div>
            <div>
              <div className="h-1 w-9 rounded bg-amber-300/90 mb-0.5" />
              <div className="h-[3px] w-6 rounded bg-amber-100/40" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (job.id === "stickers") {
    return (
      <div className="grid grid-cols-3 gap-1.5 w-full h-full p-2 items-center justify-items-center">
        {[
          "bg-amber-400/90",
          "bg-emerald-500/85",
          "bg-ink-900",
          "bg-rose-500/80",
          "bg-amber-500/90",
          "bg-sky-600/85",
        ].map((dotColor, idx) => (
          <div
            key={idx}
            className="w-7 h-7 rounded-full border border-ink-900/15 bg-white shadow-xs flex items-center justify-center"
          >
            <span className={`w-4 h-4 rounded-full ${dotColor}`} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-1.5 w-full h-full p-2">
      {[0, 1, 2, 3].map((slot) => (
        <div
          key={slot}
          className="rounded-sm border border-ink-200/80 bg-white p-1.5 flex flex-col justify-between shadow-2xs"
        >
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-xs bg-amber-500" />
            <span className="h-[3px] w-7 rounded bg-ink-800/80" />
          </div>
          <div className="space-y-0.5">
            <div className="h-[2.5px] w-8 rounded bg-ink-400/70" />
            <div className="h-[2px] w-5 rounded bg-ink-300/70" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Press3dShowcase() {
  const [activeId, setActiveId] = useState<PrintJobMode["id"]>("cards");
  const [isRunning, setIsRunning] = useState(true);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const activeJob = PRINT_JOBS.find((j) => j.id === activeId) ?? PRINT_JOBS[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: Math.round(ny * -7 * 10) / 10, y: Math.round(nx * 9 * 10) / 10 });
  };

  return (
    <section
      aria-label="Interactive 3D Printing Press Showcase"
      className="relative overflow-hidden bg-[#11100f] text-white border-y border-white/10"
    >
      {/* Ambient studio lighting */}
      <div
        className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-amber-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 md:px-8 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Copy & Stock Switcher */}
          <div className="lg:col-span-5 space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Zap className="h-3.5 w-3.5 text-amber-400" aria-hidden />
              <span>BTM 2nd Stage Live Press Floor</span>
            </div>

            <div className="space-y-3">
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                Precision Print Runs, Sheet After Crisp Sheet
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-lg">
                From calibrated 2400 DPI digital runs to gold metallic textures and contour-cut labels, watch how every sheet clears inspection before dispatch across Bengaluru.
              </p>
            </div>

            {/* Interactive Press Stock Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-amber-400" />
                  Select Live Print Job
                </span>
                <button
                  type="button"
                  onClick={() => setIsRunning((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-bold text-neutral-200 hover:bg-white/10 transition cursor-pointer"
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-3 w-3 text-amber-400" />
                      <span>Pause Press</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 text-emerald-400" />
                      <span>Run Press</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid gap-2">
                {PRINT_JOBS.map((job) => {
                  const selected = job.id === activeJob.id;
                  return (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => setActiveId(job.id)}
                      className={`w-full text-left rounded-xl border px-4 py-3 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selected
                          ? "border-amber-400/70 bg-white/10 shadow-[0_8px_24px_-6px_rgba(245,180,22,0.22)]"
                          : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-white truncate">{job.label}</p>
                        <p className="text-[11px] text-neutral-400 truncate">{job.spec}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                          selected ? "bg-amber-400 text-ink-950" : "bg-white/10 text-neutral-300"
                        }`}
                      >
                        {job.rate}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={activeJob.href}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-lg transition"
              >
                <span>Configure {activeJob.label.split(" ")[0]}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/same-day-delivery"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>Same-Day Cut-off 2 PM</span>
              </Link>
            </div>
          </div>

          {/* Right Interactive 3D Printing Machine Rig */}
          <div
            className={`lg:col-span-7 relative flex items-center justify-center min-h-[370px] sm:min-h-[430px] select-none ${
              isRunning ? "" : "fp-press-paused"
            }`}
            style={{ perspective: "1200px" }}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          >
            {/* Subtle Perspective Grid Floor */}
            <div
              className="pointer-events-none absolute inset-x-4 bottom-2 h-36 rounded-3xl opacity-35"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
                backgroundSize: "28px 28px",
                transform: "rotateX(65deg)",
              }}
              aria-hidden="true"
            />

            {/* 3D Isometric Printer Assembly */}
            <div
              className="relative w-full max-w-[420px] sm:max-w-[470px] transition-transform duration-300 ease-out"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              }}
            >
              {/* Top Paper Input Hopper Stack */}
              <div className="mx-auto w-44 sm:w-52 h-14 relative -mb-3 z-0 flex items-end justify-center">
                <div
                  className="w-36 sm:w-44 h-12 rounded-t-lg border border-white/20 bg-gradient-to-b from-neutral-100 to-neutral-300 shadow-lg relative overflow-hidden"
                  style={{ transform: "perspective(400px) rotateX(22deg)" }}
                >
                  <div className="absolute inset-x-0 bottom-0 h-2 bg-neutral-400/50" />
                  <div className="px-2.5 pt-2 text-[8px] font-mono font-bold text-neutral-500 flex justify-between">
                    <span>FEED TRAY A</span>
                    <span>350GSM</span>
                  </div>
                </div>
              </div>

              {/* Printer Main Matte Chassis */}
              <div className="relative z-20 rounded-3xl border border-white/15 bg-gradient-to-b from-[#2b2927] via-[#1c1a18] to-[#121110] p-4 sm:p-5 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.9)]">
                {/* Brushed Metal Top Control Panel & CMYK Status */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        isRunning ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
                      }`}
                    />
                    <span className="font-mono text-[10px] sm:text-[11px] font-bold tracking-wider text-neutral-200">
                      {isRunning ? "PRINTING · 2400 DPI" : "STANDBY · READY"}
                    </span>
                  </div>

                  {/* CMYK LED Toner Indicators */}
                  <div className="flex items-center gap-1.5" aria-label="CMYK ink channels">
                    <span className="h-2.5 w-4 rounded-sm bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.7)]" />
                    <span className="h-2.5 w-4 rounded-sm bg-fuchsia-500 shadow-[0_0_8px_rgba(217,70,239,0.7)]" />
                    <span className="h-2.5 w-4 rounded-sm bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]" />
                    <span className="h-2.5 w-4 rounded-sm bg-neutral-200 shadow-[0_0_6px_rgba(255,255,255,0.4)]" />
                  </div>
                </div>

                {/* Inner Mechanical Roller Bay + Scanning Print Carriage */}
                <div className="relative mt-3.5 h-20 rounded-2xl border border-black/60 bg-[#0b0a09] overflow-hidden flex items-center justify-center shadow-inner">
                  {/* Dual Spinning Feed Rollers */}
                  <div className="absolute inset-x-4 flex items-center justify-between opacity-75">
                    {[0, 1, 2, 3].map((r) => (
                      <div
                        key={r}
                        className="fp-roller h-9 w-9 rounded-full border-2 border-dashed border-neutral-500/70 bg-gradient-to-tr from-neutral-800 to-neutral-600 flex items-center justify-center"
                      >
                        <div className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      </div>
                    ))}
                  </div>

                  {/* Horizontal Guide Rail */}
                  <div className="absolute inset-x-3 h-1 bg-gradient-to-r from-neutral-800 via-neutral-500 to-neutral-800 rounded-full" />

                  {/* Gliding CMYK Print Head Carriage */}
                  <div className="fp-carriage relative z-10 flex flex-col items-center">
                    <div className="h-11 w-16 rounded-lg border border-amber-400/50 bg-gradient-to-b from-neutral-700 to-neutral-900 shadow-lg flex flex-col items-center justify-center">
                      <span className="text-[8px] font-mono font-extrabold text-amber-300 tracking-widest">
                        HEAD-01
                      </span>
                      <div className="mt-1 flex gap-1">
                        <span className="h-1 w-2 rounded-full bg-cyan-400" />
                        <span className="h-1 w-2 rounded-full bg-fuchsia-400" />
                        <span className="h-1 w-2 rounded-full bg-amber-400" />
                      </div>
                    </div>
                    {/* Subtle glow beam onto sheet exit */}
                    <div className="h-4 w-10 bg-gradient-to-b from-amber-400/35 to-transparent blur-[2px]" />
                  </div>
                </div>

                {/* Illuminated Output Slot Lip */}
                <div className="mt-3 mx-4 h-3 rounded-full bg-black border border-white/10 shadow-inner flex items-center justify-center">
                  <div className="h-[2px] w-4/5 rounded-full bg-amber-400/50 blur-[1px]" />
                </div>
              </div>

              {/* 3D Animated Printed Sheets Emerging Onto Output Tray */}
              <div
                className="relative z-10 -mt-3 mx-auto w-60 sm:w-72 h-44 flex items-start justify-center"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* 3 Staggered Animated Sheets */}
                {[
                  { cls: "fp-sheet-1", z: 30 },
                  { cls: "fp-sheet-2", z: 20 },
                  { cls: "fp-sheet-3", z: 10 },
                ].map((sheet) => (
                  <div
                    key={sheet.cls}
                    style={{ zIndex: sheet.z }}
                    className={`${sheet.cls} absolute top-0 w-44 sm:w-52 h-28 rounded-md shadow-[0_14px_30px_-8px_rgba(0,0,0,0.65)] overflow-hidden ${activeJob.sheetClass}`}
                  >
                    <SheetArtworkPreview job={activeJob} />
                    <div
                      className={`absolute bottom-1 right-1.5 rounded px-1.5 py-0.5 text-[7px] font-mono font-extrabold tracking-wider ${activeJob.accentClass}`}
                    >
                      {activeJob.jobName}
                    </div>
                  </div>
                ))}

                {/* Angled Metallic Output Catch Tray */}
                <div
                  className="absolute bottom-0 w-56 sm:w-64 h-24 rounded-2xl border border-white/15 bg-gradient-to-b from-[#23211e] to-[#131210] shadow-2xl flex items-end justify-between px-4 pb-2.5"
                  style={{ transform: "rotateX(44deg)" }}
                >
                  <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-400">
                    Output Stack
                  </span>
                  <span className="text-[9px] font-mono font-bold text-amber-400">
                    {activeJob.rate}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
