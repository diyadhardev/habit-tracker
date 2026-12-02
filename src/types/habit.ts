/** Botanical green-harmonized accent color options for habit cards & charts */
export type AccentColor = "emerald" | "mint" | "lime" | "teal" | "amber";

/** How a day was logged for a habit */
export type DayStatus = "full" | "mini" | "shield";

/** Habit life-area category */
export type HabitCategory =
  | "health"
  | "fitness"
  | "mindfulness"
  | "learning"
  | "productivity"
  | "personal";

/** Preferred part of the day */
export type TimeOfDay = "anytime" | "morning" | "afternoon" | "evening";

export interface Habit {
  id: string;
  name: string;
  /** Low-energy / mini version of the habit */
  miniVersion: string;
  /** Challenge length in days */
  targetDays: number;
  accent: AccentColor;
  category: HabitCategory;
  timeOfDay: TimeOfDay;
  /** Days of week scheduled (0 = Sun .. 6 = Sat) */
  scheduledDays: number[];
  /** Optional motivation or description */
  notes?: string;
  /** ISO date string when the habit was created (YYYY-MM-DD) */
  createdAt: string;
  /** Whether the habit is archived */
  archived?: boolean;
  /** Remaining streak shields (freeze days), starts at 2 */
  shieldsRemaining: number;
  /**
   * Map of date (YYYY-MM-DD) -> status.
   * "full" = Full Win, "mini" = Mini Win, "shield" = Frozen day
   */
  completions: Record<string, DayStatus>;
  /** Optional per-day reflection notes keyed by YYYY-MM-DD */
  dailyNotes?: Record<string, string>;
}

export interface HabitFormData {
  name: string;
  miniVersion: string;
  targetDays: number;
  accent: AccentColor;
  category: HabitCategory;
  timeOfDay: TimeOfDay;
  scheduledDays: number[];
  notes?: string;
}

export const CATEGORY_META: Record<
  HabitCategory,
  { label: string; badge: string }
> = {
  health: {
    label: "Health",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  fitness: {
    label: "Fitness",
    badge: "border-lime-300 bg-lime-50 text-lime-800",
  },
  mindfulness: {
    label: "Mindfulness",
    badge: "border-teal-200 bg-teal-50 text-teal-800",
  },
  learning: {
    label: "Learning",
    badge: "border-green-200 bg-green-50 text-green-800",
  },
  productivity: {
    label: "Productivity",
    badge: "border-amber-200 bg-amber-50 text-amber-800",
  },
  personal: {
    label: "Personal",
    badge: "border-emerald-200 bg-white text-emerald-700",
  },
};

export const CATEGORY_OPTIONS = Object.keys(CATEGORY_META) as HabitCategory[];

export const TIME_OF_DAY_META: Record<TimeOfDay, { label: string }> = {
  anytime: { label: "Anytime" },
  morning: { label: "Morning" },
  afternoon: { label: "Afternoon" },
  evening: { label: "Evening" },
};

export const TIME_OF_DAY_OPTIONS = Object.keys(
  TIME_OF_DAY_META
) as TimeOfDay[];
