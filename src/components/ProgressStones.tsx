"use client";

import { Shield, Trophy } from "lucide-react";
import { getAccentStyle } from "../lib/accents";
import type { AccentColor, DayStatus } from "../types/habit";

interface ProgressStonesProps {
  targetDays: number;
  stones: (DayStatus | null)[];
  accent: AccentColor;
}

/**
 * Visual stepping-stone row (Green + White theme).
 */
export default function ProgressStones({
  targetDays,
  stones,
  accent,
}: ProgressStonesProps) {
  const styles = getAccentStyle(accent);
  const filled = stones.filter(Boolean).length;
  const done = filled >= targetDays;
  const displayCount = Math.min(targetDays, 45);

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-medium text-emerald-700/75">
        <span>
          {filled}/{targetDays} challenge days
        </span>
        {done && (
          <span className="font-semibold text-emerald-700">Goal complete</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {Array.from({ length: displayCount }, (_, i) => {
          const status = stones[i] ?? null;
          return <Stone key={i} status={status} accentClass={styles.glow} />;
        })}

        {targetDays > displayCount && (
          <span className="text-[10px] text-emerald-700/60">
            +{targetDays - displayCount}
          </span>
        )}

        <div
          className={`
            ml-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full
            border transition-all duration-300
            ${
              done
                ? "border-emerald-400 bg-emerald-100 text-emerald-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-500/60"
            }
          `}
          aria-hidden
        >
          <Trophy className="h-3 w-3" />
        </div>
      </div>
    </div>
  );
}

function Stone({
  status,
  accentClass,
}: {
  status: DayStatus | null;
  accentClass: string;
}) {
  if (status === "full") {
    return (
      <span
        className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${accentClass}`}
        title="Full Win"
      />
    );
  }

  if (status === "mini") {
    return (
      <span
        className="h-2.5 w-2.5 rounded-full bg-amber-400 transition-all duration-300"
        title="Mini Win"
      />
    );
  }

  if (status === "shield") {
    return (
      <span
        className="flex h-2.5 w-2.5 items-center justify-center rounded-full bg-teal-500 transition-all duration-300"
        title="Shielded"
      >
        <Shield className="h-1.5 w-1.5 text-white" />
      </span>
    );
  }

  return (
    <span
      className="h-2.5 w-2.5 rounded-full bg-emerald-100 ring-1 ring-emerald-200 transition-all duration-300"
      title="Upcoming"
    />
  );
}
