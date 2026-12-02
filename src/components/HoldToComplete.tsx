"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { getAccentStyle } from "../lib/accents";
import type { AccentColor } from "../types/habit";

const HOLD_MS = 700;

interface HoldToCompleteProps {
  accent: AccentColor;
  disabled?: boolean;
  completed?: boolean;
  onComplete: () => void;
}

/**
 * Circular hold-to-complete control (Green + White theme).
 */
export default function HoldToComplete({
  accent,
  disabled = false,
  completed = false,
  onComplete,
}: HoldToCompleteProps) {
  const [progress, setProgress] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const firedRef = useRef(false);
  const styles = getAccentStyle(accent);

  const clearHold = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startRef.current = null;
    firedRef.current = false;
    setProgress(0);
  }, []);

  const beginHold = useCallback(
    (e: React.PointerEvent) => {
      if (disabled || completed) return;
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      startRef.current = performance.now();
      firedRef.current = false;

      const step = (now: number) => {
        if (startRef.current == null) return;
        const elapsed = now - startRef.current;
        const next = Math.min(1, elapsed / HOLD_MS);
        setProgress(next);

        if (next >= 1 && !firedRef.current) {
          firedRef.current = true;
          setCelebrating(true);
          onComplete();
          window.setTimeout(() => {
            setCelebrating(false);
            setProgress(0);
          }, 600);
          return;
        }

        rafRef.current = requestAnimationFrame(step);
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [disabled, completed, onComplete]
  );

  const endHold = useCallback(() => {
    if (firedRef.current) return;
    clearHold();
  }, [clearHold]);

  useEffect(() => () => clearHold(), [clearHold]);

  const size = 54;
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <button
      type="button"
      aria-label={completed ? "Completed today" : "Hold to complete"}
      disabled={disabled || completed}
      onPointerDown={beginHold}
      onPointerUp={endHold}
      onPointerCancel={endHold}
      onPointerLeave={endHold}
      className={`
        relative flex h-[54px] w-[54px] shrink-0 touch-none items-center justify-center
        rounded-full border transition-all duration-300 select-none
        ${
          completed
            ? `${styles.solid} border-transparent text-white shadow-sm`
            : "border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/80"
        }
        ${celebrating ? "animate-pulse-celebrate scale-110" : ""}
        disabled:cursor-default
      `}
    >
      <svg
        className="pointer-events-none absolute inset-0 -rotate-90"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className={completed ? "text-white/25" : "text-emerald-200"}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={styles.ring}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: progress === 0 ? "none" : undefined }}
        />
      </svg>

      {completed ? (
        <Check className="h-5 w-5 text-white" strokeWidth={2.5} />
      ) : (
        <span className="px-1 text-center text-[9px] leading-tight font-bold tracking-wide text-emerald-800 uppercase">
          Hold
        </span>
      )}
    </button>
  );
}
