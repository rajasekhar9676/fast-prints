"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Box,
  CreditCard,
  Layers,
  Move3d,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Zap,
} from "lucide-react";

type StageMode = "press" | "card" | "box";

const OUTPUT_SHEETS = [
  {
    cls: "fp-sheet-1",
    tag: "350GSM CARDS",
    title: "Gold Foil Signature",
    accent: "from-amber-400 via-yellow-300 to-amber-500",
    badge: "bg-ink-950 text-amber-300",
    bars: ["bg-ink-900", "bg-amber-400", "bg-ink-700"],
  },
  {
    cls: "fp-sheet-2",
    tag: "170GSM BROCHURE",
    title: "CMYK Studio Catalog",
    accent: "from-cyan-400 via-sky-300 to-blue-500",
    badge: "bg-cyan-950 text-cyan-200",
    bars: ["bg-cyan-500", "bg-fuchsia-500", "bg-amber-400"],
  },
  {
    cls: "fp-sheet-3",
    tag: "PVC STICKERS",
    title: "Die-Cut Metallic Pack",
    accent: "from-fuchsia-400 via-rose-300 to-amber-400",
    badge: "bg-neutral-900 text-white",
    bars: ["bg-amber-500", "bg-ink-900", "bg-emerald-500"],
  },
];

export function Press3dShowcase() {
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const lastPointRef = useRef({ x: 0, y: 0 });
  const autoSpinRef = useRef(true);

  const [mode, setMode] = useState<StageMode>("press");
  const [exploded, setExploded] = useState(false);
  const [paused, setPaused] = useState(false);
  const [turboSpeed, setTurboSpeed] = useState(false);
  const [rotation, setRotation] = useState({ x: -18, y: -24 });
  const [spot, setSpot] = useState({ x: 50, y: 48 });
  const [isDragging, setIsDragging] = useState(false);

  // Subtle idle 3D camera sway on press mode; smooth orbit on card/box
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;
      if (autoSpinRef.current && !draggingRef.current) {
        elapsed += dt;
        if (mode === "press") {
          setRotation({
            x: -18 + Math.sin(elapsed * 0.0007) * 3,
            y: -24 + Math.sin(elapsed * 0.0009) * 14,
          });
        } else {
          setRotation((prev) => ({
            x: prev.x,
            y: prev.y + dt * 0.02,
          }));
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  const handleModeChange = (nextMode: StageMode) => {
    setMode(nextMode);
    setExploded(false);
    autoSpinRef.current = true;
    setRotation(nextMode === "press" ? { x: -18, y: -24 } : { x: -14, y: 24 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    autoSpinRef.current = false;
    setIsDragging(true);
    lastPointRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      setSpot({
        x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
        y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
      });
    }

    if (!draggingRef.current) return;
    const dx = e.clientX - lastPointRef.current.x;
    const dy = e.clientY - lastPointRef.current.y;
    lastPointRef.current = { x: e.clientX, y: e.clientY };

    setRotation((prev) => ({
      x: Math.max(-55, Math.min(45, prev.x - dy * 0.35)),
      y: prev.y + dx * 0.45,
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  const resetView = () => {
    setRotation(mode === "press" ? { x: -18, y: -24 } : { x: -14, y: 24 });
    setExploded(false);
    setPaused(false);
    autoSpinRef.current = true;
  };

  const layerGap = exploded ? 36 : 7;
  const shinePos = 50 + Math.sin((rotation.y * Math.PI) / 180) * 35;

  const activeCta =
    mode === "press"
      ? { label: "Order Same-Day Prints", href: "/same-day-delivery" }
      : mode === "card"
        ? { label: "Explore Premium Cards", href: "/premium-visiting-cards" }
        : { label: "Stickers & Packaging", href: "/stickers-labels" };

  return (
    <section
      aria-label="Interactive 3D Printing Machine Showcase"
      className={`relative overflow-hidden bg-[#09090b] text-white border-y border-white/10 select-none ${
        paused ? "fp-press-paused" : ""
      } ${turboSpeed ? "fp-press-fast" : ""}`}
    >
      {/* Interactive Cursor Radial Lighting */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(640px circle at ${spot.x}% ${spot.y}%, rgba(245, 180, 22, 0.16), transparent 60%)`,
        }}
        aria-hidden="true"
      />

      {/* Perspective Architectural Studio Floor Grid */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
          backgroundSize: "42px 42px",
          transform: "perspective(700px) rotateX(68deg)",
          transformOrigin: "bottom center",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 md:px-8">
        {/* Centered Header */}
        <div className="text-center space-y-2 relative z-20 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300 backdrop-blur-md">
            <Move3d className="h-3.5 w-3.5 text-amber-400" aria-hidden />
            <span>Interactive 3D Production Floor · Drag To Orbit</span>
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            {mode === "press"
              ? "Live 3D Digital Press in Action"
              : mode === "card"
                ? "Touch & Inspect Every Card Layer"
                : "360° Custom Packaging Cube"}
          </h2>
        </div>

        {/* Interactive 3D Stage */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative mx-auto flex h-[360px] sm:h-[430px] w-full items-center justify-center touch-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{ perspective: "1350px" }}
        >
          {/* Ambient Glow Halo Behind 3D Press */}
          <div
            className="pointer-events-none absolute h-60 w-60 sm:h-80 sm:w-80 rounded-full bg-amber-500/15 blur-3xl"
            aria-hidden="true"
          />

          {/* 3D World Transform Container */}
          <div
            className="relative flex items-center justify-center transition-transform duration-75 ease-out"
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            }}
          >
            {/* MODE 1 (DEFAULT): Volumetric 3D Commercial Printer Machine + Emerging Printed Sheets */}
            {mode === "press" && (
              <div
                className="relative w-[290px] sm:w-[360px] h-[170px] sm:h-[190px] -mt-10"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Floor Contact Shadow */}
                <div
                  className="pointer-events-none absolute -inset-x-6 -bottom-10 h-44 rounded-3xl bg-black/75 blur-xl"
                  style={{ transform: "rotateX(90deg) translateZ(-78px)" }}
                />

                {/* Top Paper Feeder Stack (Blank 350GSM Stock Going In) */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 -top-12 w-56 sm:w-64 h-14 rounded-t-xl border border-white/20 bg-gradient-to-b from-[#2b2926] to-[#1a1816] p-2 shadow-xl transition-transform duration-500"
                  style={{
                    transformStyle: "preserve-3d",
                    transform: `translateZ(-32px) translateY(${exploded ? -34 : 0}px) rotateX(-12deg)`,
                  }}
                >
                  <div className="h-full w-full rounded-md bg-gradient-to-b from-[#fffef8] to-[#ede5d1] border border-amber-200/60 shadow-inner flex items-center justify-between px-3">
                    <span className="font-mono text-[8px] sm:text-[9px] font-bold text-ink-700 tracking-wider">
                      INPUT TRAY · 350GSM STOCK
                    </span>
                    <span className="h-1.5 w-8 rounded-full bg-emerald-500/80" />
                  </div>
                </div>

                {/* Main 3D Press Enclosure (Front + Top + Left + Right + Back) */}
                {/* FRONT FACE */}
                <div
                  className="absolute inset-0 rounded-2xl border border-white/20 bg-gradient-to-b from-[#2b2825] via-[#1c1a18] to-[#11100f] p-4 sm:p-5 flex flex-col justify-between shadow-2xl transition-transform duration-500"
                  style={{ transform: `translateZ(${exploded ? 76 : 64}px)` }}
                >
                  {/* Top Control Strip */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-400 text-ink-950 font-black text-[10px]">
                        FP
                      </span>
                      <div>
                        <p className="font-[family-name:var(--font-display)] text-xs sm:text-sm font-black tracking-wide text-white leading-none">
                          PRO-PRESS 12000
                        </p>
                        <p className="font-mono text-[8px] sm:text-[9px] text-amber-300/90 mt-0.5">
                          {paused ? "STANDBY · PAUSED" : turboSpeed ? "TURBO · 120 PPM" : "PRINTING · 2400 DPI"}
                        </p>
                      </div>
                    </div>

                    {/* Digital Status Screen + CMYK Indicators */}
                    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/75 px-2.5 py-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          paused ? "bg-amber-400" : "bg-emerald-400 animate-pulse"
                        }`}
                      />
                      <div className="flex gap-1">
                        <span className="h-2.5 w-1.5 rounded-xs bg-cyan-400" />
                        <span className="h-2.5 w-1.5 rounded-xs bg-fuchsia-500" />
                        <span className="h-2.5 w-1.5 rounded-xs bg-amber-400" />
                        <span className="h-2.5 w-1.5 rounded-xs bg-white" />
                      </div>
                    </div>
                  </div>

                  {/* Glowing Front Sheet-Exit Slot */}
                  <div className="relative mt-auto">
                    <div className="flex items-center justify-between mb-1 px-0.5">
                      <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-neutral-400">
                        Sheet Output Bay
                      </span>
                      <span className="font-mono text-[8px] text-emerald-400">
                        CALIBRATED COLOR
                      </span>
                    </div>
                    <div className="relative h-6 w-full rounded-lg bg-[#050505] border border-amber-400/40 shadow-[inset_0_3px_10px_rgba(0,0,0,0.95)] overflow-hidden flex items-center justify-center">
                      <div className="fp-laser h-0.5 w-[92%] bg-gradient-to-r from-cyan-400 via-amber-400 to-fuchsia-500 blur-[1px]" />
                    </div>
                  </div>
                </div>

                {/* BACK FACE */}
                <div
                  className="absolute inset-0 rounded-2xl border border-white/10 bg-[#121110] transition-transform duration-500"
                  style={{ transform: `rotateY(180deg) translateZ(${exploded ? 76 : 64}px)` }}
                />

                {/* LEFT CHEEK */}
                <div
                  className="absolute top-0 bottom-0 left-0 w-[128px] rounded-2xl border border-white/15 bg-gradient-to-b from-[#23201e] to-[#121110] flex flex-col justify-center items-center gap-2 transition-transform duration-500"
                  style={{
                    transform: `rotateY(-90deg) translateZ(${exploded ? 78 : 64}px)`,
                    transformOrigin: "left center",
                  }}
                >
                  <div className="h-12 w-1.5 rounded-full bg-amber-400/50" />
                </div>

                {/* RIGHT CHEEK */}
                <div
                  className="absolute top-0 bottom-0 right-0 w-[128px] rounded-2xl border border-white/15 bg-gradient-to-b from-[#23201e] to-[#121110] flex flex-col justify-center items-center gap-2 transition-transform duration-500"
                  style={{
                    transform: `rotateY(90deg) translateZ(${exploded ? 78 : 64}px)`,
                    transformOrigin: "right center",
                  }}
                >
                  <div className="h-12 w-1.5 rounded-full bg-cyan-400/40" />
                </div>

                {/* TOP GLASS INSPECTION BAY (Spinning Rollers + Moving Print Carriage Visible Inside) */}
                <div
                  className="absolute inset-x-0 top-0 h-[128px] rounded-2xl border border-amber-400/35 bg-gradient-to-b from-[#1e1c1a]/95 to-[#141312]/95 p-3 shadow-inner flex flex-col justify-between transition-transform duration-500"
                  style={{
                    transformOrigin: "top center",
                    transform: `rotateX(90deg) translateZ(${exploded ? 22 : 0}px) translateY(-64px)`,
                  }}
                >
                  <div className="relative h-full w-full rounded-xl border border-white/15 bg-black/80 overflow-hidden flex flex-col justify-between p-2.5">
                    <div className="flex items-center justify-between text-[8px] font-mono text-neutral-400">
                      <span>CMYK DRUM ASSEMBLY</span>
                      <span className="text-amber-300">UV HEAD ACTIVE</span>
                    </div>

                    {/* 4 CMYK Spinning Toner Cylinders */}
                    <div className="flex items-center justify-around px-2">
                      {[
                        { ring: "border-cyan-400", label: "C" },
                        { ring: "border-fuchsia-400", label: "M" },
                        { ring: "border-amber-400", label: "Y" },
                        { ring: "border-white/75", label: "K" },
                      ].map((cyl) => (
                        <div
                          key={cyl.label}
                          className={`fp-roller h-8 w-8 rounded-full border-2 border-dashed ${cyl.ring} flex items-center justify-center text-[9px] font-mono font-black text-white/80`}
                        >
                          {cyl.label}
                        </div>
                      ))}
                    </div>

                    {/* Scanning Print Head Carriage */}
                    <div className="relative h-5 flex items-center justify-center">
                      <div className="absolute inset-x-2 h-0.5 bg-white/15 rounded-full" />
                      <div className="fp-carriage h-5 w-16 rounded border border-amber-400 bg-neutral-800 flex items-center justify-center text-[8px] font-mono font-bold text-amber-300 shadow-[0_0_12px_rgba(245,180,22,0.5)]">
                        PRINTING
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tilted Metal Front Output Catch Tray */}
                <div
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[-22px] w-60 sm:w-72 h-28 rounded-xl border border-white/20 bg-gradient-to-b from-[#2a2724]/90 to-[#141311]/95 shadow-2xl transition-transform duration-500 flex items-end justify-center pb-2.5"
                  style={{
                    transformOrigin: "top center",
                    transform: `translateZ(${exploded ? 120 : 96}px) rotateX(68deg)`,
                  }}
                >
                  <span className="font-mono text-[8px] sm:text-[9px] tracking-[0.22em] text-amber-300/75 uppercase">
                    Finished Output Catch Tray
                  </span>
                </div>

                {/* Animated Printed Sheets Emerging Out of Front Exit Slot onto Catch Tray */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {OUTPUT_SHEETS.map((sheet) => (
                    <div
                      key={sheet.cls}
                      className={`${sheet.cls} absolute w-48 sm:w-56 h-28 rounded-lg border border-amber-300/70 bg-gradient-to-br from-[#fffdf8] to-[#f4ecda] text-ink-950 p-3 shadow-[0_14px_30px_rgba(0,0,0,0.6)]`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[8px] font-black tracking-wider ${sheet.badge}`}
                        >
                          {sheet.tag}
                        </span>
                        <span className="font-mono text-[8px] font-bold text-ink-500">2400 DPI</span>
                      </div>
                      <p className="mt-1.5 text-[11px] font-extrabold text-ink-950 truncate">
                        {sheet.title}
                      </p>
                      <div className={`mt-1.5 h-1.5 w-full rounded-full bg-gradient-to-r ${sheet.accent}`} />
                      <div className="mt-2 grid grid-cols-3 gap-1.5">
                        {sheet.bars.map((bar, i) => (
                          <div key={i} className={`h-6 rounded-xs ${bar}`} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MODE 2: Interactive Multi-Layer 3D Card */}
            {mode === "card" && (
              <div
                className="relative w-[270px] sm:w-[340px] h-[162px] sm:h-[204px]"
                style={{ transformStyle: "preserve-3d" }}
              >
                <div
                  className="absolute inset-0 rounded-2xl border border-white/15 bg-gradient-to-br from-[#1f1d1b] to-[#0f0e0d] shadow-2xl flex items-end justify-between p-4 transition-transform duration-500"
                  style={{ transform: `translateZ(${-layerGap * 1.5}px) rotateY(180deg)` }}
                >
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-amber-400/80">
                      BTM 2ND STAGE · BENGALURU
                    </p>
                    <p className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                      fastprintsdigital.com
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-neutral-400">350GSM CORE</span>
                </div>

                <div
                  className="absolute inset-0 rounded-2xl border border-cyan-400/35 bg-gradient-to-br from-[#191817]/95 via-[#121110]/95 to-[#1d1a14]/95 p-5 flex flex-col justify-between transition-transform duration-500"
                  style={{ transform: `translateZ(${-layerGap * 0.5}px)` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-fuchsia-500" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-white" />
                    </div>
                    <span className="font-mono text-[9px] text-neutral-400 tracking-widest">
                      CMYK 2400 DPI
                    </span>
                  </div>
                  {exploded && (
                    <span className="font-mono text-[10px] text-cyan-300/90 uppercase tracking-widest">
                      Layer 02 · Calibrated CMYK Pass
                    </span>
                  )}
                </div>

                <div
                  className="absolute inset-0 rounded-2xl border border-amber-400/50 bg-[#151311]/90 p-5 sm:p-6 flex flex-col justify-between shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85)] transition-transform duration-500 overflow-hidden"
                  style={{ transform: `translateZ(${layerGap * 0.5}px)` }}
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-45"
                    style={{
                      background: `linear-gradient(115deg, transparent ${shinePos - 22}%, rgba(253,224,71,0.38) ${shinePos}%, transparent ${shinePos + 22}%)`,
                    }}
                  />
                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 text-ink-950 font-black text-xs">
                        FP
                      </span>
                      <span className="font-[family-name:var(--font-display)] text-sm font-black tracking-wide text-amber-300">
                        FAST PRINTS
                      </span>
                    </div>
                    <span className="rounded border border-amber-400/40 px-2 py-0.5 text-[9px] font-mono font-bold text-amber-300">
                      GOLD FOIL
                    </span>
                  </div>

                  <div className="relative space-y-1">
                    <p className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                      350GSM Signature Studio
                    </p>
                    <p className="text-[11px] font-mono text-amber-200/80">
                      STANDARD · ROUNDED CUT · LINEN &amp; METALLIC
                    </p>
                  </div>
                </div>

                <div
                  className="pointer-events-none absolute inset-0 rounded-2xl border border-white/25 transition-transform duration-500"
                  style={{
                    transform: `translateZ(${layerGap * 1.5}px)`,
                    background:
                      "linear-gradient(135deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.02) 45%, rgba(255,255,255,0.08) 100%)",
                  }}
                >
                  {exploded && (
                    <span className="absolute top-2.5 right-3 rounded bg-white/15 backdrop-blur-md px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                      MATT / VELVET COAT
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* MODE 3: True 6-Face 3D Custom Printed Cube / Mailer Pack */}
            {mode === "box" && (
              <div
                className="relative w-40 h-40 sm:w-48 sm:h-48"
                style={{ transformStyle: "preserve-3d" }}
              >
                {[
                  {
                    label: "FAST PRINTS",
                    sub: "BTM 2ND STAGE",
                    bg: "bg-gradient-to-br from-[#23201d] to-[#12100e] border-amber-400/60 text-amber-300",
                    tf: `translateZ(${exploded ? 115 : 88}px)`,
                  },
                  {
                    label: "100% CMYK",
                    sub: "SAME-DAY PRESS",
                    bg: "bg-gradient-to-br from-[#191715] to-[#0f0e0d] border-white/20 text-white",
                    tf: `rotateY(180deg) translateZ(${exploded ? 115 : 88}px)`,
                  },
                  {
                    label: "350GSM + VINYL",
                    sub: "LAMINATED & FOIL",
                    bg: "bg-gradient-to-br from-amber-500 to-amber-600 border-amber-200 text-ink-950",
                    tf: `rotateY(90deg) translateZ(${exploded ? 115 : 88}px)`,
                  },
                  {
                    label: "CUSTOM PACK",
                    sub: "LABELS · CARDS",
                    bg: "bg-gradient-to-br from-[#2b2620] to-[#161412] border-amber-400/40 text-amber-200",
                    tf: `rotateY(-90deg) translateZ(${exploded ? 115 : 88}px)`,
                  },
                  {
                    label: "OPEN TOP",
                    sub: "FAST DISPATCH",
                    bg: "bg-gradient-to-br from-neutral-800 to-neutral-900 border-white/25 text-white",
                    tf: `rotateX(90deg) translateZ(${exploded ? 115 : 88}px)`,
                  },
                  {
                    label: "BENGALURU",
                    sub: "GST READY",
                    bg: "bg-[#11100f] border-white/15 text-neutral-400",
                    tf: `rotateX(-90deg) translateZ(${exploded ? 115 : 88}px)`,
                  },
                ].map((face) => (
                  <div
                    key={face.label}
                    className={`absolute inset-0 rounded-2xl border p-4 flex flex-col items-center justify-center text-center shadow-2xl transition-transform duration-500 ${face.bg}`}
                    style={{ transform: face.tf }}
                  >
                    <span className="font-[family-name:var(--font-display)] text-sm sm:text-base font-black tracking-wide">
                      {face.label}
                    </span>
                    <span className="mt-1 font-mono text-[9px] tracking-widest opacity-80">
                      {face.sub}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Floating Bottom Control Dock */}
        <div className="relative z-20 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 pt-2">
          <div className="inline-flex items-center rounded-full border border-white/15 bg-white/5 p-1 backdrop-blur-md">
            {(
              [
                { id: "press", label: "3D Press", Icon: Printer },
                { id: "card", label: "350GSM Card", Icon: CreditCard },
                { id: "box", label: "Print Cube", Icon: Box },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleModeChange(id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-bold transition cursor-pointer ${
                    active ? "bg-amber-400 text-ink-950 shadow-sm" : "text-neutral-300 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {mode === "press" && (
            <>
              <button
                type="button"
                onClick={() => setTurboSpeed((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] sm:text-xs font-bold transition cursor-pointer backdrop-blur-md ${
                  turboSpeed
                    ? "border-amber-400/70 bg-amber-400/20 text-amber-200"
                    : "border-white/15 bg-white/5 text-neutral-200 hover:bg-white/10"
                }`}
              >
                <Zap className="h-3.5 w-3.5" aria-hidden />
                <span>{turboSpeed ? "Turbo Speed" : "Normal Speed"}</span>
              </button>

              <button
                type="button"
                onClick={() => setPaused((prev) => !prev)}
                aria-label={paused ? "Resume printing animation" : "Pause printing animation"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-neutral-200 hover:bg-white/10 hover:text-white transition cursor-pointer"
                title={paused ? "Resume press" : "Pause press"}
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setExploded((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] sm:text-xs font-bold transition cursor-pointer backdrop-blur-md ${
              exploded
                ? "border-cyan-400/60 bg-cyan-400/15 text-cyan-200"
                : "border-white/15 bg-white/5 text-neutral-200 hover:bg-white/10"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden />
            <span>{exploded ? "Collapse View" : "Explode 3D"}</span>
          </button>

          <button
            type="button"
            onClick={resetView}
            aria-label="Reset 3D view"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
            title="Reset 3D angle"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <Link
            href={activeCta.href}
            className="inline-flex items-center gap-1.5 rounded-full bg-white text-ink-950 hover:bg-amber-300 px-4 py-2 text-[11px] sm:text-xs font-extrabold transition shadow-md"
          >
            <span>{activeCta.label}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
