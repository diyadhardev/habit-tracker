import {
  addDays,
  formatMonthLabel,
  formatShortDate,
  getLastNDays,
  getLastNMonths,
  getMonthDateKeys,
  getMonthsBetween,
  monthKeyFromDate,
  parseDateKey,
  toMonthKey,
  WEEKDAY_LABELS,
} from "./dates";
import type { DayStatus, Habit } from "../types/habit";

export function isHabitScheduledOn(habit: Habit, dateKey: string): boolean {
  if (!habit.scheduledDays || habit.scheduledDays.length === 0) return true;
  const dow = parseDateKey(dateKey).getDay();
  return habit.scheduledDays.includes(dow);
}

/** Check if a status counts as keeping streak/habit alive */
export function isLogged(status: DayStatus | undefined | null): boolean {
  return status === "full" || status === "mini" || status === "shield";
}

/**
 * Current streak up to `todayKey`.
 * Unscheduled rest days do not break streak.
 * If today is scheduled and not yet logged, streak counts back from yesterday.
 */
export function getCurrentStreak(habit: Habit, todayKey: string): number {
  if (!todayKey) return 0;
  let streak = 0;
  let cursor = todayKey;

  if (!isLogged(habit.completions[cursor])) {
    cursor = addDays(cursor, -1);
  }

  for (let i = 0; i < 1000; i++) {
    const status = habit.completions[cursor];
    const scheduled = isHabitScheduledOn(habit, cursor);

    if (isLogged(status)) {
      streak++;
    } else if (scheduled) {
      break;
    }

    if (cursor < habit.createdAt && !isLogged(status)) {
      break;
    }
    cursor = addDays(cursor, -1);
  }

  return streak;
}

/** Longest streak across all recorded dates */
export function getBestStreak(habit: Habit, todayKey: string): number {
  const loggedDates = Object.keys(habit.completions)
    .filter((d) => isLogged(habit.completions[d]))
    .sort();
  if (loggedDates.length === 0) return 0;

  const start = loggedDates[0];
  const end = loggedDates[loggedDates.length - 1] > todayKey
    ? loggedDates[loggedDates.length - 1]
    : todayKey;

  let best = 0;
  let current = 0;
  let cursor = start;

  for (let i = 0; i < 2000 && cursor <= end; i++) {
    const status = habit.completions[cursor];
    const scheduled = isHabitScheduledOn(habit, cursor);
    if (isLogged(status)) {
      current++;
      if (current > best) best = current;
    } else if (scheduled) {
      current = 0;
    }
    cursor = addDays(cursor, 1);
  }

  return best;
}

export interface MonthDayCell {
  dateKey: string;
  day: number;
  weekday: number;
  status: DayStatus | null;
  isScheduled: boolean;
  isFuture: boolean;
  isBeforeCreation: boolean;
}

export interface HabitMonthReport {
  habitId: string;
  habitName: string;
  monthKey: string;
  year: number;
  month: number;
  label: string;
  shortLabel: string;
  fullCount: number;
  miniCount: number;
  shieldCount: number;
  completedCount: number;
  scheduledCount: number;
  missedCount: number;
  completionRate: number;
  bestStreakInMonth: number;
  totalDaysInMonth: number;
  days: MonthDayCell[];
}

/** Detailed report for a single habit in a specific year & month (1..12) */
export function getHabitMonthReport(
  habit: Habit,
  year: number,
  month: number,
  todayKey: string
): HabitMonthReport {
  const dateKeys = getMonthDateKeys(year, month);
  const monthKey = toMonthKey(year, month);

  let fullCount = 0;
  let miniCount = 0;
  let shieldCount = 0;
  let scheduledCount = 0;
  let bestStreakInMonth = 0;
  let runningStreak = 0;

  // Earliest logged date in this habit (in case user backfilled earlier than createdAt)
  const earliestLogged = Object.keys(habit.completions).sort()[0];
  const effectiveStart =
    earliestLogged && earliestLogged < habit.createdAt
      ? earliestLogged
      : habit.createdAt;

  const days: MonthDayCell[] = dateKeys.map((dateKey, idx) => {
    const status = habit.completions[dateKey] ?? null;
    const isScheduled = isHabitScheduledOn(habit, dateKey);
    const isFuture = Boolean(todayKey) && dateKey > todayKey;
    const isBeforeCreation = dateKey < effectiveStart && !status;
    const weekday = parseDateKey(dateKey).getDay();

    if (status === "full") fullCount++;
    else if (status === "mini") miniCount++;
    else if (status === "shield") shieldCount++;

    const eligibleDay = !isFuture && !isBeforeCreation;

    if (eligibleDay && (isScheduled || isLogged(status))) {
      scheduledCount++;
    }

    if (isLogged(status)) {
      runningStreak++;
      if (runningStreak > bestStreakInMonth) {
        bestStreakInMonth = runningStreak;
      }
    } else if (eligibleDay && isScheduled) {
      runningStreak = 0;
    }

    return {
      dateKey,
      day: idx + 1,
      weekday,
      status,
      isScheduled,
      isFuture,
      isBeforeCreation,
    };
  });

  const completedCount = fullCount + miniCount + shieldCount;
  const missedCount = Math.max(0, scheduledCount - completedCount);
  const completionRate =
    scheduledCount === 0
      ? 0
      : Math.min(100, Math.round((completedCount / scheduledCount) * 100));

  return {
    habitId: habit.id,
    habitName: habit.name,
    monthKey,
    year,
    month,
    label: formatMonthLabel(year, month),
    shortLabel: formatMonthLabel(year, month, true),
    fullCount,
    miniCount,
    shieldCount,
    completedCount,
    scheduledCount,
    missedCount,
    completionRate,
    bestStreakInMonth,
    totalDaysInMonth: dateKeys.length,
    days,
  };
}

/** Get all months relevant for a habit (from earliest creation/log to current month) */
export function getHabitAllMonthReports(
  habit: Habit,
  todayKey: string
): HabitMonthReport[] {
  if (!todayKey) return [];
  const endMonth = monthKeyFromDate(todayKey);
  const loggedDates = Object.keys(habit.completions).sort();
  let startMonth = monthKeyFromDate(habit.createdAt || todayKey);
  if (loggedDates.length > 0) {
    const firstLogMonth = monthKeyFromDate(loggedDates[0]);
    if (firstLogMonth < startMonth) startMonth = firstLogMonth;
  }
  if (startMonth > endMonth) startMonth = endMonth;

  const months = getMonthsBetween(startMonth, endMonth);
  return months
    .map(({ year, month }) => getHabitMonthReport(habit, year, month, todayKey))
    .reverse();
}

/** All months spanning across all habits (at least last 6 months for easy browsing) */
export function getAvailableMonths(
  habits: Habit[],
  todayKey: string
): Array<{ year: number; month: number; monthKey: string; label: string }> {
  if (!todayKey) return [];
  const endMonth = monthKeyFromDate(todayKey);
  const defaultMonths = getLastNMonths(todayKey, 6);
  let earliest = defaultMonths[0].monthKey;

  for (const h of habits) {
    const cm = monthKeyFromDate(h.createdAt || todayKey);
    if (cm < earliest) earliest = cm;
    for (const d of Object.keys(h.completions)) {
      const dm = monthKeyFromDate(d);
      if (dm < earliest) earliest = dm;
    }
  }

  return getMonthsBetween(earliest, endMonth)
    .map((m) => ({
      ...m,
      label: formatMonthLabel(m.year, m.month),
    }))
    .reverse();
}

export interface DailyTrendPoint {
  dateKey: string;
  label: string;
  full: number;
  mini: number;
  shield: number;
  completed: number;
  scheduled: number;
  rate: number;
}

/** Daily trend series over last N days for all habits or one habit */
export function getDailyTrendSeries(
  habits: Habit[],
  todayKey: string,
  daysCount: number,
  habitId?: string
): DailyTrendPoint[] {
  if (!todayKey) return [];
  const targetHabits = habitId
    ? habits.filter((h) => h.id === habitId)
    : habits.filter((h) => !h.archived);

  const dates = getLastNDays(todayKey, daysCount);

  return dates.map((dateKey) => {
    let full = 0;
    let mini = 0;
    let shield = 0;
    let scheduled = 0;

    for (const h of targetHabits) {
      const status = h.completions[dateKey];
      const isSched = isHabitScheduledOn(h, dateKey);
      if (status === "full") full++;
      else if (status === "mini") mini++;
      else if (status === "shield") shield++;

      if (isSched || isLogged(status)) {
        scheduled++;
      }
    }

    const completed = full + mini + shield;
    const rate =
      scheduled === 0 ? 0 : Math.min(100, Math.round((completed / scheduled) * 100));

    return {
      dateKey,
      label: formatShortDate(dateKey),
      full,
      mini,
      shield,
      completed,
      scheduled,
      rate,
    };
  });
}

export interface MonthlyTrendPoint {
  monthKey: string;
  label: string;
  shortLabel: string;
  full: number;
  mini: number;
  shield: number;
  completed: number;
  scheduled: number;
  rate: number;
}

/** Monthly bar series over last N months for all habits or one habit */
export function getMonthlyTrendSeries(
  habits: Habit[],
  todayKey: string,
  monthsCount: number,
  habitId?: string
): MonthlyTrendPoint[] {
  if (!todayKey) return [];
  const targetHabits = habitId
    ? habits.filter((h) => h.id === habitId)
    : habits.filter((h) => !h.archived);

  const months = getLastNMonths(todayKey, monthsCount);

  return months.map(({ year, month, monthKey }) => {
    let full = 0;
    let mini = 0;
    let shield = 0;
    let scheduled = 0;

    for (const h of targetHabits) {
      const rep = getHabitMonthReport(h, year, month, todayKey);
      full += rep.fullCount;
      mini += rep.miniCount;
      shield += rep.shieldCount;
      scheduled += rep.scheduledCount;
    }

    const completed = full + mini + shield;
    const rate =
      scheduled === 0 ? 0 : Math.min(100, Math.round((completed / scheduled) * 100));

    return {
      monthKey,
      label: formatMonthLabel(year, month),
      shortLabel: formatMonthLabel(year, month, true),
      full,
      mini,
      shield,
      completed,
      scheduled,
      rate,
    };
  });
}

export interface WeekdayStat {
  dayIndex: number;
  label: string;
  completed: number;
  scheduled: number;
  rate: number;
}

/** Day-of-week performance over last 90 days */
export function getWeekdayStats(
  habits: Habit[],
  todayKey: string,
  habitId?: string
): WeekdayStat[] {
  if (!todayKey) {
    return WEEKDAY_LABELS.map((label, dayIndex) => ({
      dayIndex,
      label,
      completed: 0,
      scheduled: 0,
      rate: 0,
    }));
  }

  const targetHabits = habitId
    ? habits.filter((h) => h.id === habitId)
    : habits.filter((h) => !h.archived);

  const buckets = WEEKDAY_LABELS.map((label, dayIndex) => ({
    dayIndex,
    label,
    completed: 0,
    scheduled: 0,
  }));

  const dates = getLastNDays(todayKey, 90);
  for (const dateKey of dates) {
    const dow = parseDateKey(dateKey).getDay();
    for (const h of targetHabits) {
      const status = h.completions[dateKey];
      const isSched = isHabitScheduledOn(h, dateKey);
      if (dateKey < h.createdAt && !status) continue;
      if (isSched || isLogged(status)) {
        buckets[dow].scheduled++;
      }
      if (isLogged(status)) {
        buckets[dow].completed++;
      }
    }
  }

  // Order Mon..Sun for nicer reading
  const ordered = [...buckets.slice(1), buckets[0]];
  return ordered.map((b) => ({
    ...b,
    rate: b.scheduled === 0 ? 0 : Math.round((b.completed / b.scheduled) * 100),
  }));
}

/** Generate CSV text for monthly reports */
export function buildMonthlyReportsCsv(reports: HabitMonthReport[]): string {
  const header = [
    "Habit",
    "Month",
    "Full Wins",
    "Mini Wins",
    "Shields",
    "Completed",
    "Scheduled",
    "Missed",
    "Completion Rate (%)",
    "Best Streak (Month)",
  ];

  const escape = (val: string | number) => {
    const s = String(val);
    return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const rows = reports.map((r) => [
    r.habitName,
    r.label,
    r.fullCount,
    r.miniCount,
    r.shieldCount,
    r.completedCount,
    r.scheduledCount,
    r.missedCount,
    r.completionRate,
    r.bestStreakInMonth,
  ]);

  return [header, ...rows].map((row) => row.map(escape).join(",")).join("\n");
}
