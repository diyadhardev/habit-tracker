"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Award,
  BarChart3,
  CheckCircle2,
  Database,
  Flame,
  TrendingUp,
} from "lucide-react";
import { useHabits } from "../context/HabitsContext";
import { getAccentStyle } from "../lib/accents";
import {
  getBestStreak,
  getCurrentStreak,
  getDailyTrendSeries,
  getMonthlyTrendSeries,
  getWeekdayStats,
  isLogged,
} from "../lib/analytics";
import AppSelect from "./AppSelect";
import ContributionHeatmap from "./charts/ContributionHeatmap";
import MonthlyBarChart from "./charts/MonthlyBarChart";
import TrendAreaChart from "./charts/TrendAreaChart";
import WeekdayBarChart from "./charts/WeekdayBarChart";

export default function AnalyticsView() {
  const searchParams = useSearchParams();
  const initialHabitParam = searchParams.get("habit");

  const { mounted, habits, activeHabits, today, openAddModal, loadSampleData } =
    useHabits();

  const [userSelectedHabitId, setUserSelectedHabitId] = useState<string | null>(
    null
  );
  const [rangeDays, setRangeDays] = useState<7 | 30 | 90>(30);
  const [monthsCount, setMonthsCount] = useState<6 | 12>(6);

  const selectedHabitId = useMemo(() => {
    if (userSelectedHabitId !== null) return userSelectedHabitId;
    if (initialHabitParam && habits.some((h) => h.id === initialHabitParam)) {
      return initialHabitParam;
    }
    return "all";
  }, [userSelectedHabitId, initialHabitParam, habits]);

  const setSelectedHabitId = (
    next: string | ((prev: string) => string)
  ) => {
    if (typeof next === "function") {
      setUserSelectedHabitId((prev) => {
        const resolved =
          prev ??
          (initialHabitParam && habits.some((h) => h.id === initialHabitParam)
            ? initialHabitParam
            : "all");
        return next(resolved);
      });
    } else {
      setUserSelectedHabitId(next);
    }
  };

  const selectedHabit = useMemo(
    () =>
      selectedHabitId === "all"
        ? null
        : habits.find((h) => h.id === selectedHabitId) ?? null,
    [habits, selectedHabitId]
  );

  const accentHex = selectedHabit
    ? getAccentStyle(selectedHabit.accent).hex
    : "#059669";

  const habitIdArg = selectedHabit ? selectedHabit.id : undefined;

  const dailySeries = useMemo(
    () => getDailyTrendSeries(habits, today, rangeDays, habitIdArg),
    [habits, today, rangeDays, habitIdArg]
  );

  const monthlySeries = useMemo(
    () => getMonthlyTrendSeries(habits, today, monthsCount, habitIdArg),
    [habits, today, monthsCount, habitIdArg]
  );

  const weekdayStats = useMemo(
    () => getWeekdayStats(habits, today, habitIdArg),
    [habits, today, habitIdArg]
  );

  const kpis = useMemo(() => {
    const scope = selectedHabit ? [selectedHabit] : activeHabits;
    if (scope.length === 0 || !today) {
      return { currentStreak: 0, bestStreak: 0, totalWins: 0, rate30d: 0 };
    }

    const currentStreak = selectedHabit
      ? getCurrentStreak(selectedHabit, today)
      : scope.reduce((m, h) => Math.max(m, getCurrentStreak(h, today)), 0);

    const bestStreak = scope.reduce(
      (m, h) => Math.max(m, getBestStreak(h, today)),
      0
    );

    const totalWins = scope.reduce(
      (sum, h) =>
        sum +
        Object.values(h.completions).filter((st) => isLogged(st)).length,
      0
    );

    const last30 = getDailyTrendSeries(habits, today, 30, habitIdArg);
    const sched = last30.reduce((s, p) => s + p.scheduled, 0);
    const comp = last30.reduce((s, p) => s + p.completed, 0);
    const rate30d = sched === 0 ? 0 : Math.round((comp / sched) * 100);

    return { currentStreak, bestStreak, totalWins, rate30d };
  }, [selectedHabit, activeHabits, habits, today, habitIdArg]);

  const habitLeaderboard = useMemo(() => {
    if (!today) return [];
    return activeHabits
      .map((h) => {
        const last30 = getDailyTrendSeries([h], today, 30, h.id);
        const sched = last30.reduce((s, p) => s + p.scheduled, 0);
        const comp = last30.reduce((s, p) => s + p.completed, 0);
        const rate = sched === 0 ? 0 : Math.round((comp / sched) * 100);
        return {
          habit: h,
          rate,
          currentStreak: getCurrentStreak(h, today),
          bestStreak: getBestStreak(h, today),
          totalWins: Object.values(h.completions).filter(isLogged).length,
        };
      })
      .sort((a, b) => b.rate - a.rate || b.currentStreak - a.currentStreak);
  }, [activeHabits, today]);

  if (!mounted) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-pulse rounded-full bg-emerald-400/50" />
      </div>
    );
  }

  if (habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-300 bg-white px-4 py-16 text-center shadow-xs">
        <BarChart3 className="mb-3 h-8 w-8 text-emerald-600" />
        <h1 className="text-lg font-bold text-emerald-950">
          No habit graphs yet
        </h1>
        <p className="mt-1.5 max-w-sm text-sm text-emerald-800/75">
          Add habits or load sample data to explore completion trends, monthly
          bars, and heatmaps.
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-emerald-600 uppercase">
            Visual Insights
          </p>
          <h1 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
            Graphs &amp; Habit Trends
          </h1>
          <p className="mt-1 text-sm text-emerald-800/75">
            Track overall momentum or isolate any single habit&apos;s trajectory.
          </p>
        </div>

        <AppSelect
          size="md"
          ariaLabel="Select habit"
          value={selectedHabitId}
          onValueChange={setSelectedHabitId}
          className="w-full min-w-0 bg-white shadow-xs sm:w-auto sm:min-w-[14rem]"
          options={[
            {
              value: "all",
              label: `All Active Habits (${activeHabits.length})`,
            },
            ...habits.map((h) => ({
              value: h.id,
              label: h.archived ? `${h.name} (Archived)` : h.name,
            })),
          ]}
        />
      </div>

      {/* Quick Habit Pills */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedHabitId("all")}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            selectedHabitId === "all"
              ? "bg-emerald-600 text-white"
              : "border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50"
          }`}
        >
          All Habits
        </button>
        {activeHabits.map((h) => {
          const st = getAccentStyle(h.accent);
          const active = selectedHabitId === h.id;
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => setSelectedHabitId(h.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-emerald-600 text-white"
                  : "border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${active ? "bg-white" : st.solid}`}
              />
              {h.name}
            </button>
          );
        })}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          icon={TrendingUp}
          label="30-Day Consistency"
          value={`${kpis.rate30d}%`}
          sub={selectedHabit ? selectedHabit.name : "All active habits"}
        />
        <KpiCard
          icon={Flame}
          label={selectedHabit ? "Current Streak" : "Top Active Streak"}
          value={`${kpis.currentStreak}d`}
          sub="Consecutive scheduled days"
        />
        <KpiCard
          icon={Award}
          label="Best Streak"
          value={`${kpis.bestStreak}d`}
          sub="All-time record"
        />
        <KpiCard
          icon={CheckCircle2}
          label="Total Logged Days"
          value={String(kpis.totalWins)}
          sub="Full, mini & shielded"
        />
      </div>

      {/* Daily Trend Line/Area Graph */}
      <section className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-emerald-950">
              Daily Completion Trend
            </h2>
            <p className="text-xs text-emerald-800/70">
              {selectedHabit
                ? `Tracking "${selectedHabit.name}" daily completion rate`
                : "Combined completion rate across active habits"}
            </p>
          </div>

          <div className="inline-flex rounded-full border border-emerald-200 bg-[#f4fbf6] p-0.5 text-xs">
            {([7, 30, 90] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setRangeDays(d)}
                className={`rounded-full px-3 py-1 font-semibold transition ${
                  rangeDays === d
                    ? "bg-emerald-600 text-white"
                    : "text-emerald-800/75 hover:text-emerald-950"
                }`}
              >
                {d}D
              </button>
            ))}
          </div>
        </div>

        <TrendAreaChart data={dailySeries} accentHex={accentHex} />
      </section>

      {/* Monthly Bar Chart + Weekday Performance */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs sm:p-5 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-emerald-950">
                Monthly Wins Breakdown
              </h2>
              <p className="text-xs text-emerald-800/70">
                Full wins, mini wins, and shields stacked per month
              </p>
            </div>
            <div className="inline-flex rounded-full border border-emerald-200 bg-[#f4fbf6] p-0.5 text-xs">
              {([6, 12] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonthsCount(m)}
                  className={`rounded-full px-3 py-1 font-semibold transition ${
                    monthsCount === m
                      ? "bg-emerald-600 text-white"
                      : "text-emerald-800/75 hover:text-emerald-950"
                  }`}
                >
                  {m}M
                </button>
              ))}
            </div>
          </div>

          <MonthlyBarChart data={monthlySeries} accentHex={accentHex} />
        </section>

        <section className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs sm:p-5">
          <h2 className="text-base font-bold text-emerald-950">Day of Week</h2>
          <p className="mb-4 text-xs text-emerald-800/70">
            90-day success rate by weekday
          </p>
          <WeekdayBarChart stats={weekdayStats} accentHex={accentHex} />
        </section>
      </div>

      {/* Consistency Heatmap */}
      <section className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-emerald-950">
              Consistency Heatmap
            </h2>
            <p className="text-xs text-emerald-800/70">
              {selectedHabit
                ? `Daily status grid for "${selectedHabit.name}"`
                : "Daily completion intensity across all active habits"}
            </p>
          </div>
          <Link
            href="/reports"
            className="text-xs font-semibold text-emerald-700 transition hover:text-emerald-900"
          >
            Open Monthly Reports →
          </Link>
        </div>

        <ContributionHeatmap
          habits={habits}
          today={today}
          habitId={habitIdArg}
          weeks={16}
        />
      </section>

      {/* Per-Habit Comparison Ranking */}
      <section className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs sm:p-5">
        <h2 className="text-base font-bold text-emerald-950">
          Habit Comparison (Last 30 Days)
        </h2>
        <p className="mb-4 text-xs text-emerald-800/70">
          Tap any habit row to filter all graphs above
        </p>

        <div className="space-y-3">
          {habitLeaderboard.map((row) => {
            const st = getAccentStyle(row.habit.accent);
            const isSelected = selectedHabitId === row.habit.id;
            return (
              <button
                key={row.habit.id}
                type="button"
                onClick={() =>
                  setSelectedHabitId((prev) =>
                    prev === row.habit.id ? "all" : row.habit.id
                  )
                }
                className={`block w-full rounded-xl border p-3 text-left transition ${
                  isSelected
                    ? "border-emerald-400 bg-emerald-50"
                    : "border-emerald-100 bg-[#f6fcf8] hover:border-emerald-300"
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${st.solid}`} />
                    <span className="truncate text-sm font-bold text-emerald-950">
                      {row.habit.name}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs text-emerald-800/75">
                    <span>Streak: {row.currentStreak}d</span>
                    <span>Best: {row.bestStreak}d</span>
                    <span className="font-bold text-emerald-700">
                      {row.rate}%
                    </span>
                  </div>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${row.rate}%`,
                      backgroundColor: st.hex,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-emerald-200/80 bg-white p-3.5 shadow-xs sm:p-4">
      <div className="flex items-center justify-between gap-2 text-emerald-700">
        <span className="truncate text-xs font-semibold">{label}</span>
        <Icon className="h-4 w-4 shrink-0 text-emerald-600" />
      </div>
      <p className="mt-1.5 text-xl font-bold text-emerald-950 sm:mt-2 sm:text-2xl">{value}</p>
      <p className="mt-0.5 truncate text-[11px] text-emerald-800/65">{sub}</p>
    </div>
  );
}
