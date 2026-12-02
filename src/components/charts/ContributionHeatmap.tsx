"use client";

import { useMemo, useState } from "react";
import { addDays, formatFullDate, parseDateKey } from "../../lib/dates";
import { isLogged } from "../../lib/analytics";
import type { DayStatus, Habit } from "../../types/habit";

interface ContributionHeatmapProps {
  habits: Habit[];
  today: string;
  habitId?: string;
  weeks?: number;
}

interface HeatCell {
  dateKey: string;
  inFuture: boolean;
  status: DayStatus | null;
  completed: number;
  total: number;
  ratio: number;
}

/**
 * GitHub-style Green + White consistency heatmap (last 16 weeks).
 */
export default function ContributionHeatmap({
  habits,
  today,
  habitId,
  weeks = 16,
}: ContributionHeatmapProps) {
  const [selectedCell, setSelectedCell] = useState<HeatCell | null>(null);

  const columns = useMemo(() => {
    if (!today) return [];
    const targetHabits = habitId
      ? habits.filter((h) => h.id === habitId)
      : habits.filter((h) => !h.archived);

    const todayDow = parseDateKey(today).getDay();
    const endKey = addDays(today, 6 - todayDow);
    const totalDays = weeks * 7;
    const startKey = addDays(endKey, -(totalDays - 1));

    const cols: HeatCell[][] = [];
    for (let w = 0; w < weeks; w++) {
      const col: HeatCell[] = [];
      for (let d = 0; d < 7; d++) {
        const dateKey = addDays(startKey, w * 7 + d);
        const inFuture = dateKey > today;
        let completed = 0;
        let status: DayStatus | null = null;

        if (!inFuture) {
          if (habitId && targetHabits[0]) {
            status = targetHabits[0].completions[dateKey] ?? null;
            completed = isLogged(status) ? 1 : 0;
          } else {
            for (const h of targetHabits) {
              if (isLogged(h.completions[dateKey])) completed++;
            }
          }
        }

        const total = targetHabits.length;
        const ratio = total === 0 ? 0 : completed / total;

        col.push({ dateKey, inFuture, status, completed, total, ratio });
      }
      cols.push(col);
    }
    return cols;
  }, [habits, today, habitId, weeks]);

  function getCellColor(cell: HeatCell): string {
    if (cell.inFuture) return "bg-emerald-50/40 border-emerald-100 opacity-40";

    if (habitId) {
      if (cell.status === "full") return "bg-emerald-600 border-emerald-700/40";
      if (cell.status === "mini") return "bg-amber-400 border-amber-500/40";
      if (cell.status === "shield") return "bg-teal-500 border-teal-600/40";
      return "bg-emerald-50 border-emerald-200/80";
    }

    if (cell.completed === 0) return "bg-emerald-50 border-emerald-200/80";
    if (cell.ratio < 0.35) return "bg-emerald-200 border-emerald-300";
    if (cell.ratio < 0.65) return "bg-emerald-400 border-emerald-500/50";
    if (cell.ratio < 0.95) return "bg-emerald-500 border-emerald-600/50";
    return "bg-emerald-600 border-emerald-700/60";
  }

  return (
    <div className="w-full">
      <div className="mb-3 flex min-h-[22px] flex-wrap items-center justify-between gap-2 text-xs">
        {selectedCell ? (
          <div className="text-emerald-950">
            <span className="font-bold text-emerald-700">
              {formatFullDate(selectedCell.dateKey)}
            </span>
            <span className="ml-2 text-emerald-800/80">
              {selectedCell.inFuture
                ? "Upcoming"
                : habitId
                  ? selectedCell.status
                    ? `Status: ${selectedCell.status.toUpperCase()}`
                    : "Not logged"
                  : `${selectedCell.completed}/${selectedCell.total} habits done (${Math.round(
                      selectedCell.ratio * 100
                    )}%)`}
            </span>
          </div>
        ) : (
          <span className="text-emerald-700/65">
            Last {weeks} weeks · tap or hover a day
          </span>
        )}

        {habitId ? (
          <div className="flex items-center gap-2.5 text-[11px] font-medium text-emerald-800/75">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-600" />
              Full
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-amber-400" />
              Mini
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-teal-500" />
              Shield
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-800/70">
            <span>Less</span>
            <span className="h-2.5 w-2.5 rounded-[3px] border border-emerald-200 bg-emerald-50" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-200" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-400" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-500" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-600" />
            <span>More</span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1.5">
          <div className="grid grid-rows-7 gap-1.5 pr-1 text-[10px] font-semibold text-emerald-700/65">
            <span className="leading-[14px]">S</span>
            <span className="leading-[14px]">M</span>
            <span className="leading-[14px]">T</span>
            <span className="leading-[14px]">W</span>
            <span className="leading-[14px]">T</span>
            <span className="leading-[14px]">F</span>
            <span className="leading-[14px]">S</span>
          </div>

          {columns.map((col, wIdx) => (
            <div key={wIdx} className="grid grid-rows-7 gap-1.5">
              {col.map((cell) => (
                <button
                  key={cell.dateKey}
                  type="button"
                  disabled={cell.inFuture}
                  onMouseEnter={() => setSelectedCell(cell)}
                  onFocus={() => setSelectedCell(cell)}
                  onClick={() => setSelectedCell(cell)}
                  aria-label={`${cell.dateKey}: ${cell.completed} completed`}
                  className={`h-3.5 w-3.5 rounded-[4px] border transition-transform hover:scale-125 focus:ring-1 focus:ring-emerald-600 focus:outline-none sm:h-4 sm:w-4 ${getCellColor(
                    cell
                  )}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
