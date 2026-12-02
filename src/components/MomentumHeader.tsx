"use client";

import Link from "next/link";
import { BarChart3, Flame, Plus, TrendingUp } from "lucide-react";
import { getMomentumMessage } from "../lib/momentum";

interface MomentumHeaderProps {
  doneCount: number;
  totalCount: number;
  bestActiveStreak: number;
  weeklyRate: number;
  displayDate: string;
  onAdd: () => void;
}

export default function MomentumHeader({
  doneCount,
  totalCount,
  bestActiveStreak,
  weeklyRate,
  displayDate,
  onAdd,
}: MomentumHeaderProps) {
  const ratio = totalCount === 0 ? 0 : doneCount / totalCount;
  const percent = Math.round(ratio * 100);
  const message = getMomentumMessage(doneCount, totalCount);

  const size = 56;
  const stroke = 4.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - ratio);

  return (
    <header className="mb-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-emerald-600 uppercase">
            Today&apos;s Dashboard
          </p>
          <h1 className="mt-1 text-xl font-bold text-emerald-950 sm:text-3xl">
            {displayDate || "\u00a0"}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div
            className="relative flex h-[56px] w-[56px] items-center justify-center rounded-full bg-white shadow-xs ring-1 ring-emerald-100"
            title={`${doneCount} of ${totalCount} done`}
          >
            <svg
              className="-rotate-90"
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
                strokeWidth={stroke}
                className="stroke-emerald-100"
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                strokeWidth={stroke}
                strokeLinecap="round"
                className="stroke-emerald-600 transition-all duration-500"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>
            <span className="absolute text-xs font-bold text-emerald-900">
              {totalCount === 0 ? "—" : `${doneCount}/${totalCount}`}
            </span>
          </div>

          <button
            type="button"
            onClick={onAdd}
            className="hidden items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.98] md:inline-flex"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add Habit
          </button>
        </div>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs sm:col-span-2">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-emerald-700 uppercase">
              Today&apos;s Momentum
            </span>
            <span className="text-xs font-bold text-emerald-700">
              {percent}%
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-green-400 transition-all duration-500 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>

          <p className="mt-2.5 text-sm leading-snug text-emerald-800/80">
            {message}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-emerald-200/80 bg-white p-3.5 shadow-xs">
          <div className="flex flex-col justify-between rounded-xl bg-emerald-50/80 p-2.5">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <Flame className="h-3.5 w-3.5 text-emerald-600" />
              Top Streak
            </span>
            <span className="mt-1 text-xl font-bold text-emerald-950">
              {bestActiveStreak}
              <span className="ml-0.5 text-xs font-medium text-emerald-700/70">
                d
              </span>
            </span>
          </div>

          <Link
            href="/analytics"
            className="flex flex-col justify-between rounded-xl bg-emerald-50/80 p-2.5 transition hover:bg-emerald-100/80"
          >
            <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              7D Rate
            </span>
            <span className="mt-1 flex items-baseline justify-between text-xl font-bold text-emerald-950">
              <span>{weeklyRate}%</span>
              <BarChart3 className="h-3.5 w-3.5 text-emerald-600" />
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
