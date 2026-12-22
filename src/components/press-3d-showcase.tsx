"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Box, CreditCard, Layers, Move3d, Printer, RotateCcw } from "lucide-react";

type StageMode = "card" | "press" | "box";

export function Press3dShowcase() {
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const lastPointRef = useRef({ x: 0, y: 0 });
  const autoSpinRef = useRef(true);

  const [mode, setMode] = useState<StageMode>("card");
  const [exploded, setExploded] = useState(false);
  const [rotation, setRotation] = useState({ x: -14, y: 24 });
  const [spot, setSpot] = useState({ x: 50, y: 50 });
  const [isDragging, setIsDragging] = useState(false);

  // Subtle idle 3D turntable rotation until user interacts
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;
      if (autoSpinRef.current && !draggingRef.current) {
        setRotation((prev) => ({
          x: prev.x,
          y: prev.y + dt * 0.018,
        }));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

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
      x: Math.max(-55, Math.min(55, prev.x - dy * 0.35)),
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
    setRotation({ x: -14, y: 24 });
    setExploded(false);
    autoSpinRef.current = true;
  };

  const layerGap = exploded ? 36 : 7;
  const shinePos = 50 + Math.sin((rotation.y * Math.PI) / 180) * 35;

  const activeCta =
    mode === "card"
      ? { label: "Explore Premium Cards", href: "/premium-visiting-cards" }
      : mode === "press"
        ? { label: "Same-Day Digital Press", href: "/same-day-delivery" }
        : { label: "Stickers & Packaging", href: "/stickers-labels" };

  return (
    <section
      aria-label="Interactive 3D Print Showcase"
      className="relative overflow-hidden bg-[#09090b] text-white border-y border-white/10 select-none"
    >
      {/* Interactive Cursor Radial Lighting */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(620px circle at ${spot.x}% ${spot.y}%, rgba(245, 180, 22, 0.16), transparent 60%)`,
        }}
        aria-hidden="true"
      />

      {/* Subtle Perspective Architectural Floor Grid */}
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
        {/* Minimal Centered Floating Title Only — Zero Side Prose Wall */}
        <div className="text-center space-y-2 relative z-20 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300 backdrop-blur-md">
            <Move3d className="h-3.5 w-3.5 text-amber-400" aria-hidden />
            <span>Interactive 3D · Drag To Orbit</span>
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Touch &amp; Inspect Every Layer
          </h2>
        </div>

        {/* Full-Width Centered Interactive 3D Stage */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative mx-auto flex h-[340px] sm:h-[420px] w-full items-center justify-center touch-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{ perspective: "1300px" }}
        >
          {/* Ambient Glow Halo Behind 3D Object */}
          <div
            className="pointer-events-none absolute h-56 w-56 sm:h-72 sm:w-72 rounded-full bg-amber-500/15 blur-3xl"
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
            {/* MODE 1: Interactive Multi-Layer 3D Card (360° Front + Back + Exploded Layers) */}
            {mode === "card" && (
              <div
                className="relative w-[270px] sm:w-[340px] h-[162px] sm:h-[204px]"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Layer 4 (Backmost): 350GSM Velvet Core Base */}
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

                {/* Layer 3: CMYK Ink Registration Layer */}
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

                {/* Layer 2: Embossed Gold Metallic Foil Layer */}
                <div
                  className="absolute inset-0 rounded-2xl border border-amber-400/50 bg-[#151311]/90 p-5 sm:p-6 flex flex-col justify-between shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85)] transition-transform duration-500 overflow-hidden"
                  style={{ transform: `translateZ(${layerGap * 0.5}px)` }}
                >
                  {/* Dynamic Specular Metallic Sweep */}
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

                {/* Layer 1 (Frontmost): Matte / Velvet Shield Coating */}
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

            {/* MODE 2: Interactive 3D Printing Machine With Moving Sheets */}
            {mode === "press" && (
              <div
                className="relative w-[290px] sm:w-[360px] h-[220px]"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Printer Body Chassis */}
                <div
                  className="absolute inset-x-4 top-2 h-28 rounded-2xl border border-white/20 bg-gradient-to-b from-[#2b2927] to-[#131211] p-4 shadow-2xl flex flex-col justify-between"
                  style={{ transform: `translateZ(${exploded ? 28 : 10}px)` }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-emerald-400 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                      ACTIVE PRESS · 120 PPM
                    </span>
                    <div className="flex gap-1">
                      <span className="h-2 w-3 rounded-xs bg-cyan-400" />
                      <span className="h-2 w-3 rounded-xs bg-fuchsia-500" />
                      <span className="h-2 w-3 rounded-xs bg-amber-400" />
                    </div>
                  </div>
                  {/* Spinning Roller Bay + Moving Print Head */}
                  <div className="relative h-12 rounded-xl bg-black/80 border border-white/10 overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-x-4 flex justify-between opacity-70">
                      {[0, 1, 2, 3].map((idx) => (
                        <div
                          key={idx}
                          className="fp-roller h-7 w-7 rounded-full border-2 border-dashed border-amber-400/60"
                        />
                      ))}
                    </div>
                    <div className="fp-carriage h-8 w-14 rounded-md border border-amber-400/60 bg-neutral-800 flex items-center justify-center text-[8px] font-mono font-bold text-amber-300 shadow-lg">
                      SCAN
                    </div>
                  </div>
                </div>

                {/* Animated Flying Output Sheets */}
                {[
                  { cls: "fp-sheet-1", z: exploded ? 80 : 48 },
                  { cls: "fp-sheet-2", z: exploded ? 54 : 32 },
                  { cls: "fp-sheet-3", z: exploded ? 28 : 16 },
                ].map((sheet, idx) => (
                  <div
                    key={sheet.cls}
                    style={{ transform: `translateZ(${sheet.z}px)` }}
                    className={`${sheet.cls} absolute left-1/2 -translate-x-1/2 top-24 w-48 sm:w-56 h-24 rounded-lg border border-amber-300/60 bg-gradient-to-br from-[#fffdf7] to-[#f3ead6] text-ink-950 p-3 shadow-2xl`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-black text-amber-700">
                        SHEET #{idx + 1}
                      </span>
                      <span className="text-[8px] font-mono text-ink-500">2400 DPI</span>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      <div className="h-8 rounded bg-ink-900/90" />
                      <div className="h-8 rounded bg-amber-400/90" />
                      <div className="h-8 rounded bg-ink-200" />
                    </div>
                  </div>
                ))}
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

        {/* Minimal Floating Bottom Control Dock */}
        <div className="relative z-20 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 pt-2">
          <div className="inline-flex items-center rounded-full border border-white/15 bg-white/5 p-1 backdrop-blur-md">
            {(
              [
                { id: "card", label: "350GSM Card", Icon: CreditCard },
                { id: "press", label: "3D Press", Icon: Printer },
                { id: "box", label: "Print Cube", Icon: Box },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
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
            <span>{exploded ? "Collapse Layers" : "Explode 3D Layers"}</span>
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
