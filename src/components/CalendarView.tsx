"use client";

import { useMemo, useState } from "react";
import {
  BatteryLow,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Database,
  Shield,
  X,
} from "lucide-react";
import { useHabits } from "../context/HabitsContext";
import { getAccentStyle } from "../lib/accents";
import { isHabitScheduledOn, isLogged } from "../lib/analytics";
import {
  formatFullDate,
  formatMonthLabel,
  getMonthDateKeys,
  monthKeyFromDate,
  parseDateKey,
  parseMonthKey,
  shiftMonth,
  toMonthKey,
  WEEKDAY_LABELS,
} from "../lib/dates";
import type { DayStatus } from "../types/habit";

export default function CalendarView() {
  const {
    mounted,
    activeHabits,
    today,
    setDayStatus,
    setDailyNote,
    openAddModal,
    loadSampleData,
  } = useHabits();

  const [monthKey, setMonthKey] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const currentMonthKey = today ? monthKeyFromDate(today) : "";
  const activeMonthKey = monthKey || currentMonthKey;
  const { year, month } = useMemo(
    () => parseMonthKey(activeMonthKey || "2026-01"),
    [activeMonthKey]
  );

  const calendarCells = useMemo(() => {
    if (!activeMonthKey) return [];
    const dateKeys = getMonthDateKeys(year, month);
    const firstDow = parseDateKey(dateKeys[0]).getDay();
    const leadingBlanks = Array.from({ length: firstDow }, () => null);
    return [...leadingBlanks, ...dateKeys];
  }, [year, month, activeMonthKey]);

  const handleStepMonth = (delta: number) => {
    const next = shiftMonth(year, month, delta);
    const nextKey = toMonthKey(next.year, next.month);
    if (currentMonthKey && nextKey > currentMonthKey) return;
    setMonthKey(nextKey);
  };

  const activeDate = selectedDate || today;
  const isFutureDate = Boolean(today && activeDate > today);

  if (!mounted) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-pulse rounded-full bg-emerald-400/50" />
      </div>
    );
  }

  if (activeHabits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-300 bg-white px-4 py-16 text-center shadow-xs">
        <CalendarDays className="mb-3 h-8 w-8 text-emerald-600" />
        <h1 className="text-lg font-bold text-emerald-950">
          Calendar is empty
        </h1>
        <p className="mt-1.5 max-w-sm text-sm text-emerald-800/75">
          Add habits or load sample data to inspect daily logs and backfill past
          check-ins.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={openAddModal}
            className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Add Habit
          </button>
          <button
            type="button"
            onClick={loadSampleData}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <Database className="h-4 w-4 text-emerald-600" />
            Load sample data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-emerald-600 uppercase">
          Daily Log &amp; Backfill
        </p>
        <h1 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
          Habit Calendar
        </h1>
        <p className="mt-1 text-sm text-emerald-800/75">
          Select any date to log missed check-ins, switch win types, or add
          notes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Calendar Grid */}
        <section className="rounded-2xl border border-emerald-200/80 bg-white p-3.5 shadow-xs sm:p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="truncate text-base font-bold text-emerald-950 sm:text-lg">
              {formatMonthLabel(year, month)}
            </h2>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStepMonth(-1)}
                aria-label="Previous month"
                className="rounded-xl border border-emerald-200 bg-[#f6fcf8] p-2 text-emerald-800 transition hover:bg-emerald-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMonthKey(currentMonthKey);
                  setSelectedDate(today);
                }}
                className="rounded-xl border border-emerald-200 bg-[#f6fcf8] px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                Today
              </button>
              <button
                type="button"
                disabled={activeMonthKey >= currentMonthKey}
                onClick={() => handleStepMonth(1)}
                aria-label="Next month"
                className="rounded-xl border border-emerald-200 bg-[#f6fcf8] p-2 text-emerald-800 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-emerald-700/70 sm:mb-2 sm:gap-1.5">
            {WEEKDAY_LABELS.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {calendarCells.map((dateKey, idx) => {
              if (!dateKey) {
                return <div key={`blank-${idx}`} className="aspect-square" />;
              }

              const dayNum = Number(dateKey.slice(8, 10));
              const future = Boolean(today && dateKey > today);
              const isToday = dateKey === today;
              const isSelected = dateKey === activeDate;

              const scheduled = activeHabits.filter(
                (h) =>
                  isHabitScheduledOn(h, dateKey) ||
                  isLogged(h.completions[dateKey])
              );
              const done = scheduled.filter((h) =>
                isLogged(h.completions[dateKey])
              ).length;
              const ratio = scheduled.length === 0 ? 0 : done / scheduled.length;

              let bgClass =
                "bg-[#f6fcf8] border-emerald-100 text-emerald-900";
              if (future) {
                bgClass = "bg-white border-emerald-100/70 text-emerald-300";
              } else if (done > 0) {
                if (ratio >= 0.95) {
                  bgClass =
                    "bg-emerald-600 border-emerald-600 text-white font-bold";
                } else if (ratio >= 0.6) {
                  bgClass =
                    "bg-emerald-400 border-emerald-500 text-white font-semibold";
                } else {
                  bgClass =
                    "bg-emerald-100 border-emerald-300 text-emerald-900 font-semibold";
                }
              }

              return (
                <button
                  key={dateKey}
                  type="button"
                  disabled={future}
                  onClick={() => setSelectedDate(dateKey)}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border text-xs transition sm:text-sm ${bgClass} ${
                    isSelected
                      ? "ring-2 ring-emerald-700 ring-offset-2 ring-offset-white"
                      : "hover:border-emerald-400"
                  } ${future ? "cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <span>{dayNum}</span>
                  {!future && scheduled.length > 0 && (
                    <span className="mt-0.5 text-[9px] opacity-80">
                      {done}/{scheduled.length}
                    </span>
                  )}
                  {isToday && (
                    <span
                      className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-amber-400"
                      title="Today"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Date Check-In Panel */}
        <section className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs sm:p-5 lg:col-span-5">
          <div className="mb-4 border-b border-emerald-100 pb-3">
            <p className="text-[11px] font-semibold tracking-wider text-emerald-600 uppercase">
              {activeDate === today ? "Today's Check-In" : "Selected Date"}
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-emerald-950">
              {activeDate ? formatFullDate(activeDate) : "Select a day"}
            </h2>
          </div>

          {isFutureDate ? (
            <p className="text-sm text-emerald-800/70">
              Future dates cannot be logged yet.
            </p>
          ) : (
            <div className="space-y-3">
              {activeHabits.map((habit) => {
                const status: DayStatus | null =
                  habit.completions[activeDate] ?? null;
                const note = habit.dailyNotes?.[activeDate] ?? "";
                const st = getAccentStyle(habit.accent);
                const scheduled = isHabitScheduledOn(habit, activeDate);

                return (
                  <div
                    key={habit.id}
                    className="rounded-xl border border-emerald-100 bg-[#f6fcf8] p-3"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${st.solid}`}
                        />
                        <span className="truncate text-sm font-bold text-emerald-950">
                          {habit.name}
                        </span>
                      </div>
                      {!scheduled && (
                        <span className="shrink-0 text-[10px] font-medium text-emerald-700/60">
                          Rest day
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <StatusChip
                        active={status === "full"}
                        tone="emerald"
                        onClick={() =>
                          setDayStatus(
                            habit.id,
                            activeDate,
                            status === "full" ? null : "full"
                          )
                        }
                      >
                        <Check className="h-3 w-3" />
                        Full
                      </StatusChip>
                      <StatusChip
                        active={status === "mini"}
                        tone="amber"
                        onClick={() =>
                          setDayStatus(
                            habit.id,
                            activeDate,
                            status === "mini" ? null : "mini"
                          )
                        }
                      >
                        <BatteryLow className="h-3 w-3" />
                        Mini
                      </StatusChip>
                      <StatusChip
                        active={status === "shield"}
                        tone="teal"
                        disabled={
                          status !== "shield" && habit.shieldsRemaining <= 0
                        }
                        onClick={() =>
                          setDayStatus(
                            habit.id,
                            activeDate,
                            status === "shield" ? null : "shield"
                          )
                        }
                      >
                        <Shield className="h-3 w-3" />
                        Shield
                      </StatusChip>
                      {status && (
                        <button
                          type="button"
                          onClick={() => setDayStatus(habit.id, activeDate, null)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-800 transition hover:bg-emerald-50 sm:min-h-0 sm:px-2 sm:py-1 sm:text-[11px]"
                          title="Clear log"
                        >
                          <X className="h-3 w-3" />
                          Clear
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={note}
                      onChange={(e) =>
                        setDailyNote(habit.id, activeDate, e.target.value)
                      }
                      placeholder="Add quick note for this day..."
                      className="mt-2.5 w-full rounded-lg border border-emerald-200 bg-white px-2.5 py-2 text-base text-emerald-950 outline-none placeholder:text-emerald-600/45 focus:border-emerald-500 sm:py-1.5 sm:text-xs"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatusChip({
  active,
  tone,
  disabled = false,
  onClick,
  children,
}: {
  active: boolean;
  tone: "emerald" | "amber" | "teal";
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const activeStyle = {
    emerald: "border-emerald-600 bg-emerald-600 text-white font-semibold",
    amber: "border-amber-500 bg-amber-500 text-white font-semibold",
    teal: "border-teal-600 bg-teal-600 text-white font-semibold",
  }[tone];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-3 py-1.5 text-xs transition disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[11px] ${
        active
          ? activeStyle
          : "border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50"
      }`}
    >
      {children}
    </button>
  );
}
