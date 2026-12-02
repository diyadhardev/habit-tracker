"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Database,
  Download,
  FileBarChart2,
  Flame,
  Shield,
} from "lucide-react";
import { useHabits } from "../context/HabitsContext";
import { getAccentStyle } from "../lib/accents";
import {
  buildMonthlyReportsCsv,
  getAvailableMonths,
  getHabitAllMonthReports,
  getHabitMonthReport,
} from "../lib/analytics";
import type { HabitMonthReport } from "../lib/analytics";
import {
  formatMonthLabel,
  monthKeyFromDate,
  parseMonthKey,
  shiftMonth,
  toMonthKey,
} from "../lib/dates";
import { CATEGORY_META } from "../types/habit";
import type { Habit } from "../types/habit";
import AppSelect from "./AppSelect";

type ViewMode = "by-month" | "every-month-per-habit";

export default function ReportsView() {
  const { mounted, habits, today, openAddModal, loadSampleData } = useHabits();

  const [viewMode, setViewMode] = useState<ViewMode>("by-month");
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>("");
  const [selectedHabitId, setSelectedHabitId] = useState<string>("all");
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  const currentMonthKey = today ? monthKeyFromDate(today) : "";
  const activeMonthKey = selectedMonthKey || currentMonthKey;

  const availableMonths = useMemo(
    () => getAvailableMonths(habits, today),
    [habits, today]
  );

  const { year, month } = useMemo(
    () => parseMonthKey(activeMonthKey || "2026-01"),
    [activeMonthKey]
  );

  const singleMonthReports = useMemo(() => {
    if (!today || !activeMonthKey) return [];
    return habits.map((habit) => ({
      habit,
      report: getHabitMonthReport(habit, year, month, today),
    }));
  }, [habits, year, month, today, activeMonthKey]);

  const monthSummary = useMemo(() => {
    const totals = singleMonthReports.reduce(
      (acc, { report }) => {
        acc.full += report.fullCount;
        acc.mini += report.miniCount;
        acc.shield += report.shieldCount;
        acc.completed += report.completedCount;
        acc.scheduled += report.scheduledCount;
        acc.missed += report.missedCount;
        return acc;
      },
      { full: 0, mini: 0, shield: 0, completed: 0, scheduled: 0, missed: 0 }
    );
    const rate =
      totals.scheduled === 0
        ? 0
        : Math.round((totals.completed / totals.scheduled) * 100);
    return { ...totals, rate };
  }, [singleMonthReports]);

  const perHabitAllMonths = useMemo(() => {
    if (!today) return [];
    const target =
      selectedHabitId === "all"
        ? habits
        : habits.filter((h) => h.id === selectedHabitId);

    return target.map((habit) => ({
      habit,
      months: getHabitAllMonthReports(habit, today),
    }));
  }, [habits, selectedHabitId, today]);

  const handleStepMonth = (delta: number) => {
    const next = shiftMonth(year, month, delta);
    const nextKey = toMonthKey(next.year, next.month);
    if (currentMonthKey && nextKey > currentMonthKey) return;
    setSelectedMonthKey(nextKey);
  };

  const handleExportCsv = () => {
    const list: HabitMonthReport[] =
      viewMode === "by-month"
        ? singleMonthReports.map((x) => x.report)
        : perHabitAllMonths.flatMap((x) => x.months);

    if (list.length === 0) return;
    const csv = buildMonthlyReportsCsv(list);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      viewMode === "by-month"
        ? `diya-report-${activeMonthKey}.csv`
        : "diya-all-monthly-reports.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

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
        <FileBarChart2 className="mb-3 h-8 w-8 text-emerald-600" />
        <h1 className="text-lg font-bold text-emerald-950">
          No monthly reports yet
        </h1>
        <p className="mt-1.5 max-w-sm text-sm text-emerald-800/75">
          Add habits or load sample data to inspect full month-by-month reports
          for each habit.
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
            Performance Archive
          </p>
          <h1 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
            Monthly Habit Reports
          </h1>
          <p className="mt-1 text-sm text-emerald-800/75">
            Inspect monthly breakdown for every habit or review all months per
            habit.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-800 shadow-xs transition hover:border-emerald-400 hover:bg-emerald-50 sm:w-auto"
        >
          <Download className="h-4 w-4 text-emerald-600" />
          Export CSV
        </button>
      </div>

      {/* Mode Switch + Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200/80 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full rounded-xl border border-emerald-200 bg-[#f4fbf6] p-1 text-xs sm:inline-flex sm:w-auto">
          <button
            type="button"
            onClick={() => setViewMode("by-month")}
            className={`flex-1 rounded-lg px-3 py-2 font-semibold transition sm:flex-none sm:px-3.5 ${
              viewMode === "by-month"
                ? "bg-emerald-600 text-white"
                : "text-emerald-800/75 hover:text-emerald-950"
            }`}
          >
            By Month
          </button>
          <button
            type="button"
            onClick={() => setViewMode("every-month-per-habit")}
            className={`flex-1 rounded-lg px-3 py-2 font-semibold transition sm:flex-none sm:px-3.5 ${
              viewMode === "every-month-per-habit"
                ? "bg-emerald-600 text-white"
                : "text-emerald-800/75 hover:text-emerald-950"
            }`}
          >
            Every Month per Habit
          </button>
        </div>

        {viewMode === "by-month" ? (
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => handleStepMonth(-1)}
              aria-label="Previous month"
              className="shrink-0 rounded-xl border border-emerald-200 bg-[#f6fcf8] p-2.5 text-emerald-800 transition hover:bg-emerald-50 sm:p-2"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <AppSelect
              size="md"
              ariaLabel="Select month"
              value={activeMonthKey}
              onValueChange={setSelectedMonthKey}
              className="min-w-0 flex-1 sm:flex-none"
              options={[
                ...availableMonths.map((m) => ({
                  value: m.monthKey,
                  label: m.label,
                })),
                ...(!availableMonths.some((m) => m.monthKey === activeMonthKey)
                  ? [
                      {
                        value: activeMonthKey,
                        label: formatMonthLabel(year, month),
                      },
                    ]
                  : []),
              ]}
            />

            <button
              type="button"
              disabled={activeMonthKey >= currentMonthKey}
              onClick={() => handleStepMonth(1)}
              aria-label="Next month"
              className="shrink-0 rounded-xl border border-emerald-200 bg-[#f6fcf8] p-2.5 text-emerald-800 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-35 sm:p-2"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <AppSelect
            size="md"
            ariaLabel="Filter habit"
            value={selectedHabitId}
            onValueChange={setSelectedHabitId}
            className="w-full min-w-0 sm:w-auto"
            options={[
              { value: "all", label: `All Habits (${habits.length})` },
              ...habits.map((h) => ({ value: h.id, label: h.name })),
            ]}
          />
        )}
      </div>

      {/* MODE 1: BY MONTH */}
      {viewMode === "by-month" && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <SummaryStat
              label={`${formatMonthLabel(year, month, true)} Rate`}
              value={`${monthSummary.rate}%`}
              accent="text-emerald-700"
            />
            <SummaryStat
              label="Full Wins"
              value={String(monthSummary.full)}
              accent="text-green-700"
            />
            <SummaryStat
              label="Mini / Shields"
              value={`${monthSummary.mini} / ${monthSummary.shield}`}
              accent="text-amber-700"
            />
            <SummaryStat
              label="Missed Scheduled"
              value={String(monthSummary.missed)}
              accent="text-emerald-900/75"
            />
          </div>

          <div className="space-y-4">
            {singleMonthReports.map(({ habit, report }) => (
              <HabitMonthReportCard
                key={`${habit.id}-${report.monthKey}`}
                habit={habit}
                report={report}
              />
            ))}
          </div>
        </>
      )}

      {/* MODE 2: EVERY MONTH PER HABIT */}
      {viewMode === "every-month-per-habit" && (
        <div className="space-y-5">
          {perHabitAllMonths.map(({ habit, months }) => {
            const st = getAccentStyle(habit.accent);
            const cat = CATEGORY_META[habit.category] ?? CATEGORY_META.personal;
            return (
              <section
                key={habit.id}
                className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 px-4 py-4 sm:px-5">
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-3 w-3 shrink-0 rounded-full ${st.solid}`}
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-emerald-950">
                          {habit.name}
                        </h2>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cat.badge}`}
                        >
                          {cat.label}
                        </span>
                      </div>
                      <p className="text-xs text-emerald-800/70">
                        {months.length} month{months.length === 1 ? "" : "s"}{" "}
                        tracked · Started {habit.createdAt}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/analytics?habit=${encodeURIComponent(habit.id)}`}
                    className="text-xs font-semibold text-emerald-700 transition hover:text-emerald-900"
                  >
                    View Graphs →
                  </Link>
                </div>

                <div className="divide-y divide-emerald-100">
                  {months.map((rep) => {
                    const rowKey = `${habit.id}-${rep.monthKey}`;
                    const isOpen = Boolean(expandedKeys[rowKey]);
                    return (
                      <div key={rep.monthKey} className="px-4 py-3.5 sm:px-5">
                        <button
                          type="button"
                          onClick={() => toggleExpand(rowKey)}
                          className="flex w-full flex-col gap-3 text-left sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center justify-between sm:w-40">
                            <span className="text-sm font-bold text-emerald-950">
                              {rep.label}
                            </span>
                            <span className="text-xs font-bold text-emerald-700 sm:hidden">
                              {rep.completionRate}%
                            </span>
                          </div>

                          <div className="flex flex-1 items-center gap-3">
                            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-emerald-100">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${rep.completionRate}%`,
                                  backgroundColor: st.hex,
                                }}
                              />
                            </div>
                            <span className="hidden w-11 text-right text-xs font-bold text-emerald-700 sm:inline">
                              {rep.completionRate}%
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium sm:justify-end">
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-800">
                              Full: {rep.fullCount}
                            </span>
                            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-amber-800">
                              Mini: {rep.miniCount}
                            </span>
                            <span className="rounded-md bg-teal-50 px-2 py-0.5 text-teal-800">
                              Shield: {rep.shieldCount}
                            </span>
                            <span className="rounded-md bg-[#f4fbf6] px-2 py-0.5 text-emerald-800/70">
                              Missed: {rep.missedCount}
                            </span>
                            <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-700">
                              <Flame className="h-3 w-3" />
                              {rep.bestStreakInMonth}d
                            </span>
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4 text-emerald-700" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-emerald-700" />
                            )}
                          </div>
                        </button>

                        {isOpen && (
                          <div className="mt-3.5 border-t border-emerald-100 pt-3">
                            <MonthDayStrip report={rep} accentHex={st.hex} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SummaryStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs">
      <p className="text-xs font-semibold text-emerald-800/70">{label}</p>
      <p className={`mt-1.5 text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}

function HabitMonthReportCard({
  habit,
  report,
}: {
  habit: Habit;
  report: HabitMonthReport;
}) {
  const st = getAccentStyle(habit.accent);
  const cat = CATEGORY_META[habit.category] ?? CATEGORY_META.personal;

  return (
    <article className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-3.5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${st.solid}`} />
            <h3 className="text-base font-bold text-emerald-950">
              {habit.name}
            </h3>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cat.badge}`}
            >
              {cat.label}
            </span>
          </div>
          <p className="text-xs text-emerald-800/70">
            {report.label} · {report.completedCount}/{report.scheduledCount}{" "}
            scheduled days completed
          </p>
        </div>

        <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-800">
          {report.completionRate}%
        </span>
      </div>

      <div className="mb-4 h-2 overflow-hidden rounded-full bg-emerald-100">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${report.completionRate}%`,
            backgroundColor: st.hex,
          }}
        />
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        <MiniMetric label="Full Wins" value={report.fullCount} tone="emerald" />
        <MiniMetric label="Mini Wins" value={report.miniCount} tone="amber" />
        <MiniMetric label="Shields" value={report.shieldCount} tone="teal" />
        <MiniMetric label="Missed" value={report.missedCount} tone="muted" />
        <MiniMetric
          label="Best Streak"
          value={`${report.bestStreakInMonth}d`}
          tone="lime"
          className="col-span-2 sm:col-span-1"
        />
      </div>

      <MonthDayStrip report={report} accentHex={st.hex} />
    </article>
  );
}

function MiniMetric({
  label,
  value,
  tone,
  className = "",
}: {
  label: string;
  value: number | string;
  tone: "emerald" | "amber" | "teal" | "lime" | "muted";
  className?: string;
}) {
  const toneClass = {
    emerald: "text-emerald-700",
    amber: "text-amber-700",
    teal: "text-teal-700",
    lime: "text-lime-700",
    muted: "text-emerald-900/70",
  }[tone];

  return (
    <div className={`rounded-xl border border-emerald-100 bg-[#f6fcf8] px-3 py-2 ${className}`}>
      <p className="text-[10px] font-semibold tracking-wide text-emerald-700/70 uppercase">
        {label}
      </p>
      <p className={`mt-0.5 text-base font-bold ${toneClass}`}>{value}</p>
    </div>
  );
}

function MonthDayStrip({
  report,
  accentHex,
}: {
  report: HabitMonthReport;
  accentHex: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-medium text-emerald-800/70">
        <span>Day-by-day log ({report.totalDaysInMonth} days)</span>
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1">
            <span
              className="h-2 w-2 rounded-sm"
              style={{ backgroundColor: accentHex }}
            />
            Full
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm bg-amber-400" />
            Mini
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm bg-teal-500" />
            Shield
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:grid-cols-11 md:grid-cols-16">
        {report.days.map((d) => {
          const base =
            "flex h-7 items-center justify-center rounded-lg border text-[11px] font-semibold transition";
          if (d.status === "full") {
            return (
              <div
                key={d.dateKey}
                title={`${d.dateKey}: Full Win`}
                className={`${base} border-transparent text-white`}
                style={{ backgroundColor: accentHex }}
              >
                {d.day}
              </div>
            );
          }
          if (d.status === "mini") {
            return (
              <div
                key={d.dateKey}
                title={`${d.dateKey}: Mini Win`}
                className={`${base} border-amber-300 bg-amber-400 text-white`}
              >
                {d.day}
              </div>
            );
          }
          if (d.status === "shield") {
            return (
              <div
                key={d.dateKey}
                title={`${d.dateKey}: Shielded`}
                className={`${base} border-teal-400 bg-teal-500 text-white`}
              >
                <Shield className="h-3 w-3" />
              </div>
            );
          }
          if (d.isFuture || d.isBeforeCreation) {
            return (
              <div
                key={d.dateKey}
                title={`${d.dateKey}: ${d.isFuture ? "Upcoming" : "Before start"}`}
                className={`${base} border-emerald-100 bg-white text-emerald-300`}
              >
                {d.day}
              </div>
            );
          }
          if (!d.isScheduled) {
            return (
              <div
                key={d.dateKey}
                title={`${d.dateKey}: Rest day`}
                className={`${base} border-emerald-100 bg-emerald-50/40 text-emerald-400`}
              >
                {d.day}
              </div>
            );
          }
          return (
            <div
              key={d.dateKey}
              title={`${d.dateKey}: Missed`}
              className={`${base} border-emerald-200 bg-emerald-50 text-emerald-700/70`}
            >
              {d.day}
            </div>
          );
        })}
      </div>
    </div>
  );
}
