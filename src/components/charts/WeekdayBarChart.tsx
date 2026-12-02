"use client";

import type { WeekdayStat } from "../../lib/analytics";

interface WeekdayBarChartProps {
  stats: WeekdayStat[];
  accentHex?: string;
}

/**
 * Mon–Sun performance chart (Green + White theme).
 */
export default function WeekdayBarChart({
  stats,
  accentHex = "#059669",
}: WeekdayBarChartProps) {
  return (
    <div className="grid grid-cols-7 gap-2 pt-2">
      {stats.map((day) => (
        <div key={day.label} className="flex flex-col items-center gap-1.5">
          <span className="text-[11px] font-bold text-emerald-900">
            {day.rate}%
          </span>
          <div className="flex h-28 w-full max-w-[34px] items-end overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50 p-1">
            <div
              className="w-full rounded-lg transition-all duration-500"
              style={{
                height: `${Math.max(day.rate > 0 ? 10 : 0, day.rate)}%`,
                background: `linear-gradient(180deg, ${accentHex}, #34d399)`,
              }}
              title={`${day.label}: ${day.completed}/${day.scheduled} (${day.rate}%)`}
            />
          </div>
          <span className="text-[11px] font-semibold text-emerald-700">
            {day.label}
          </span>
        </div>
      ))}
    </div>
  );
}
