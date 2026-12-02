"use client";

import { useMemo, useState } from "react";
import { Database, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { useHabits } from "../context/HabitsContext";
import {
  getCurrentStreak,
  getDailyTrendSeries,
  isHabitScheduledOn,
  isLogged,
} from "../lib/analytics";
import {
  CATEGORY_META,
  CATEGORY_OPTIONS,
  TIME_OF_DAY_META,
  TIME_OF_DAY_OPTIONS,
} from "../types/habit";
import type { HabitCategory, TimeOfDay } from "../types/habit";
import AppSelect from "./AppSelect";
import HabitCard from "./HabitCard";
import MomentumHeader from "./MomentumHeader";

type StatusFilter = "all" | "pending" | "done";
type SortBy = "default" | "streak" | "name";

export default function HabitTracker() {
  const {
    mounted,
    activeHabits,
    today,
    displayDate,
    openAddModal,
    openEditModal,
    setDayStatus,
    toggleArchive,
    resetHabit,
    deleteHabit,
    loadSampleData,
  } = useHabits();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<HabitCategory | "all">(
    "all"
  );
  const [timeFilter, setTimeFilter] = useState<TimeOfDay | "all">("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortBy>("default");

  const { doneCount, totalCount, bestActiveStreak, weeklyRate } = useMemo(() => {
    if (!today) {
      return {
        doneCount: 0,
        totalCount: activeHabits.length,
        bestActiveStreak: 0,
        weeklyRate: 0,
      };
    }

    const due = activeHabits.filter(
      (h) => isHabitScheduledOn(h, today) || isLogged(h.completions[today])
    );
    const done = due.filter((h) => isLogged(h.completions[today])).length;
    const maxStreak = activeHabits.reduce(
      (best, h) => Math.max(best, getCurrentStreak(h, today)),
      0
    );

    const last7 = getDailyTrendSeries(activeHabits, today, 7);
    const totalSched = last7.reduce((s, d) => s + d.scheduled, 0);
    const totalComp = last7.reduce((s, d) => s + d.completed, 0);
    const rate =
      totalSched === 0 ? 0 : Math.round((totalComp / totalSched) * 100);

    return {
      doneCount: done,
      totalCount: due.length,
      bestActiveStreak: maxStreak,
      weeklyRate: rate,
    };
  }, [activeHabits, today]);

  const filteredHabits = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = activeHabits.filter((h) => {
      if (
        q &&
        !h.name.toLowerCase().includes(q) &&
        !h.miniVersion.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (categoryFilter !== "all" && h.category !== categoryFilter) {
        return false;
      }
      if (timeFilter !== "all" && h.timeOfDay !== timeFilter) {
        return false;
      }
      const logged = today ? isLogged(h.completions[today]) : false;
      if (statusFilter === "done" && !logged) return false;
      if (statusFilter === "pending" && logged) return false;
      return true;
    });

    if (sortBy === "streak") {
      return [...list].sort(
        (a, b) => getCurrentStreak(b, today) - getCurrentStreak(a, today)
      );
    }
    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [activeHabits, search, categoryFilter, timeFilter, statusFilter, sortBy, today]);

  if (!mounted) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-pulse rounded-full bg-emerald-400/50" />
      </div>
    );
  }

  return (
    <div>
      <MomentumHeader
        doneCount={doneCount}
        totalCount={totalCount}
        bestActiveStreak={bestActiveStreak}
        weeklyRate={weeklyRate}
        displayDate={displayDate}
        onAdd={openAddModal}
      />

      {activeHabits.length === 0 ? (
        <EmptyState onAdd={openAddModal} onLoadSample={loadSampleData} />
      ) : (
        <>
          {/* Filter & Search Bar */}
          <div className="mb-5 space-y-3 rounded-2xl border border-emerald-200/80 bg-white p-3.5 shadow-xs">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-emerald-600/60" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search habits..."
                  className="w-full rounded-xl border border-emerald-200 bg-[#f6fcf8] py-2 pr-3 pl-9 text-base text-emerald-950 outline-none transition placeholder:text-emerald-600/45 focus:border-emerald-500 focus:bg-white sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <AppSelect
                  ariaLabel="Filter by time of day"
                  value={timeFilter}
                  onValueChange={(v) => setTimeFilter(v as TimeOfDay | "all")}
                  className="w-full min-w-0 sm:w-auto"
                  options={[
                    { value: "all", label: "All Times" },
                    ...TIME_OF_DAY_OPTIONS.map((t) => ({
                      value: t,
                      label: TIME_OF_DAY_META[t].label,
                    })),
                  ]}
                />

                <AppSelect
                  ariaLabel="Sort habits"
                  value={sortBy}
                  onValueChange={(v) => setSortBy(v as SortBy)}
                  className="w-full min-w-0 sm:w-auto"
                  options={[
                    { value: "default", label: "Sort: Default" },
                    { value: "streak", label: "Sort: Highest Streak" },
                    { value: "name", label: "Sort: A–Z" },
                  ]}
                />
              </div>
            </div>

            {/* Category & Status pills */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
                <button
                  type="button"
                  onClick={() => setCategoryFilter("all")}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:py-1 ${
                    categoryFilter === "all"
                      ? "bg-emerald-600 text-white"
                      : "border border-emerald-200 bg-[#f6fcf8] text-emerald-800 hover:bg-emerald-50"
                  }`}
                >
                  All
                </button>
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:py-1 ${
                      categoryFilter === cat
                        ? "bg-emerald-600 text-white"
                        : "border border-emerald-200 bg-[#f6fcf8] text-emerald-800 hover:bg-emerald-50"
                    }`}
                  >
                    {CATEGORY_META[cat].label}
                  </button>
                ))}
              </div>

              <div className="grid w-full grid-cols-3 rounded-full border border-emerald-200 bg-[#f6fcf8] p-0.5 text-xs sm:inline-flex sm:w-auto sm:text-[11px]">
                {(["all", "pending", "done"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full px-2.5 py-1.5 font-semibold capitalize transition sm:py-1 ${
                      statusFilter === st
                        ? "bg-emerald-600 text-white"
                        : "text-emerald-700/75 hover:text-emerald-950"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredHabits.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-300 bg-white px-4 py-12 text-center">
              <SlidersHorizontal className="mb-3 h-6 w-6 text-emerald-600/70" />
              <p className="text-sm font-semibold text-emerald-950">
                No habits match current filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("all");
                  setTimeFilter("all");
                  setStatusFilter("all");
                }}
                className="mt-3 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {filteredHabits.map((habit) => (
                <li key={habit.id}>
                  <HabitCard
                    habit={habit}
                    today={today}
                    onFullWin={(id) => setDayStatus(id, today, "full")}
                    onMiniWin={(id) => setDayStatus(id, today, "mini")}
                    onShield={(id) => setDayStatus(id, today, "shield")}
                    onUndoToday={(id) => setDayStatus(id, today, null)}
                    onEdit={openEditModal}
                    onArchive={toggleArchive}
                    onReset={resetHabit}
                    onDelete={deleteHabit}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function EmptyState({
  onAdd,
  onLoadSample,
}: {
  onAdd: () => void;
  onLoadSample: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-300 bg-white px-4 py-14 text-center shadow-xs sm:py-20">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600">
        <Sparkles className="h-5 w-5" />
      </div>
      <h2 className="text-base font-bold text-emerald-950 sm:text-lg">
        No habits planted yet
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-emerald-800/75">
        Add your first habit with a mini low-energy backup, or load 5 months of
        sample habits to preview graphs and monthly reports right away.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onAdd}
          className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700"
        >
          Add your first habit
        </button>
        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
        >
          <Database className="h-4 w-4 text-emerald-600" />
          Load sample data
        </button>
      </div>
    </div>
  );
}
