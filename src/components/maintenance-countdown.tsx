"use client";

import { useEffect, useState } from "react";

// Target reopen timestamp: 2 days from scheduled maintenance start (Dec 19, 2026 7:00 PM IST)
const TARGET_REOPEN_MS = new Date("2026-12-19T19:00:00+05:30").getTime();

type TimeLeft = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
};

function computeTimeLeft(): TimeLeft {
  const diff = Math.max(0, TARGET_REOPEN_MS - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

export function MaintenanceCountdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: "02",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    setTimeLeft(computeTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(computeTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Mins", value: timeLeft.minutes },
    { label: "Secs", value: timeLeft.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto">
      {units.map((u) => (
        <div
          key={u.label}
          className="rounded-2xl border border-ink-200/80 bg-white px-2 py-3.5 sm:px-4 sm:py-4 text-center shadow-2xs"
        >
          <span className="block font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-black tracking-tight text-ink-950 tabular-nums">
            {u.value}
          </span>
          <span className="mt-1 block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-ink-500">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
