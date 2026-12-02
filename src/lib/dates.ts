/** Format a Date to local YYYY-MM-DD */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Parse YYYY-MM-DD into a local Date (noon to avoid DST shifts) */
export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

/** Returns today's date as YYYY-MM-DD in local time */
export function getTodayKey(): string {
  return toDateKey(new Date());
}

/** Add/subtract days to a YYYY-MM-DD date key */
export function addDays(dateKey: string, delta: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + delta);
  return toDateKey(dt);
}

/** Friendly long date for the header, e.g. "Monday, November 30" */
export function formatDisplayDate(date = new Date()): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

/** Short date label e.g. "Nov 30" */
export function formatShortDate(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** Full readable date e.g. "Mon, Nov 30, 2026" */
export function formatFullDate(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Month key YYYY-MM from year and 1-indexed month (1..12) */
export function toMonthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** Parse YYYY-MM into { year, month (1..12) } */
export function parseMonthKey(monthKey: string): { year: number; month: number } {
  const [y, m] = monthKey.split("-").map(Number);
  return { year: y || 2026, month: m || 1 };
}

/** Extract YYYY-MM from YYYY-MM-DD */
export function monthKeyFromDate(dateKey: string): string {
  return dateKey.slice(0, 7);
}

/** Format month label e.g. "November 2026" or short "Nov '26" */
export function formatMonthLabel(
  year: number,
  month: number,
  short = false
): string {
  const dt = new Date(year, month - 1, 1, 12, 0, 0);
  if (short) {
    const mon = dt.toLocaleDateString("en-US", { month: "short" });
    return `${mon} '${String(year).slice(-2)}`;
  }
  return dt.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

/** Shift month by delta (-1, +1, etc.) */
export function shiftMonth(
  year: number,
  month: number,
  delta: number
): { year: number; month: number } {
  const dt = new Date(year, month - 1 + delta, 1, 12, 0, 0);
  return { year: dt.getFullYear(), month: dt.getMonth() + 1 };
}

/** Number of days in a month (month is 1..12) */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** All YYYY-MM-DD date keys for a given year & month (1..12) */
export function getMonthDateKeys(year: number, month: number): string[] {
  const count = getDaysInMonth(year, month);
  const prefix = toMonthKey(year, month);
  return Array.from(
    { length: count },
    (_, i) => `${prefix}-${String(i + 1).padStart(2, "0")}`
  );
}

/** Last N date keys ending at `todayKey` (chronological) */
export function getLastNDays(todayKey: string, count: number): string[] {
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    out.push(addDays(todayKey, -i));
  }
  return out;
}

/** Last N months ending at today's month (chronological) */
export function getLastNMonths(
  todayKey: string,
  count: number
): Array<{ year: number; month: number; monthKey: string }> {
  const { year, month } = parseMonthKey(monthKeyFromDate(todayKey));
  const out: Array<{ year: number; month: number; monthKey: string }> = [];
  for (let i = count - 1; i >= 0; i--) {
    const shifted = shiftMonth(year, month, -i);
    out.push({
      ...shifted,
      monthKey: toMonthKey(shifted.year, shifted.month),
    });
  }
  return out;
}

/** Inclusive list of months from startMonthKey to endMonthKey (chronological) */
export function getMonthsBetween(
  startMonthKey: string,
  endMonthKey: string
): Array<{ year: number; month: number; monthKey: string }> {
  const start = parseMonthKey(startMonthKey);
  const end = parseMonthKey(endMonthKey);
  const startIdx = start.year * 12 + (start.month - 1);
  const endIdx = end.year * 12 + (end.month - 1);
  const out: Array<{ year: number; month: number; monthKey: string }> = [];
  for (let idx = Math.min(startIdx, endIdx); idx <= endIdx; idx++) {
    const y = Math.floor(idx / 12);
    const m = (idx % 12) + 1;
    out.push({ year: y, month: m, monthKey: toMonthKey(y, m) });
  }
  return out;
}

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const WEEKDAY_SHORT = ["S", "M", "T", "W", "T", "F", "S"];
