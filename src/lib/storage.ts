import { ACCENT_OPTIONS } from "./accents";
import { addDays } from "./dates";
import type {
  AccentColor,
  DayStatus,
  Habit,
  HabitCategory,
  TimeOfDay,
} from "../types/habit";
import { CATEGORY_OPTIONS, TIME_OF_DAY_OPTIONS } from "../types/habit";

const STORAGE_KEY_BASE = "habit-tracker:habits";
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

let activeUserId: string | null = null;

function storageKey(): string {
  return activeUserId
    ? `${STORAGE_KEY_BASE}:${activeUserId}`
    : STORAGE_KEY_BASE;
}

/** Scope localStorage cache to the signed-in user (or clear when logged out). */
export function setStorageUserId(userId: string | null): void {
  activeUserId = userId;
}

/** Normalize any loaded/imported habit so legacy records get full modern fields */
export function normalizeHabit(raw: Partial<Habit> & { id: string; name: string }): Habit {
  const accent: AccentColor =
    raw.accent && (ACCENT_OPTIONS as string[]).includes(raw.accent)
      ? raw.accent
      : "emerald";

  const category: HabitCategory =
    raw.category && (CATEGORY_OPTIONS as string[]).includes(raw.category)
      ? raw.category
      : "personal";

  const timeOfDay: TimeOfDay =
    raw.timeOfDay && (TIME_OF_DAY_OPTIONS as string[]).includes(raw.timeOfDay)
      ? raw.timeOfDay
      : "anytime";

  const scheduledDays =
    Array.isArray(raw.scheduledDays) && raw.scheduledDays.length > 0
      ? raw.scheduledDays
          .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
          .sort((a, b) => a - b)
      : [...ALL_DAYS];

  return {
    id: String(raw.id),
    name: String(raw.name),
    miniVersion: String(raw.miniVersion || "2-minute starter"),
    targetDays: Math.max(1, Math.min(365, Number(raw.targetDays) || 30)),
    accent,
    category,
    timeOfDay,
    scheduledDays: scheduledDays.length > 0 ? scheduledDays : [...ALL_DAYS],
    notes: typeof raw.notes === "string" ? raw.notes : undefined,
    createdAt: typeof raw.createdAt === "string" && raw.createdAt.length === 10
      ? raw.createdAt
      : "2026-01-01",
    archived: Boolean(raw.archived),
    shieldsRemaining:
      typeof raw.shieldsRemaining === "number" && raw.shieldsRemaining >= 0
        ? raw.shieldsRemaining
        : 2,
    completions:
      raw.completions && typeof raw.completions === "object"
        ? { ...raw.completions }
        : {},
    dailyNotes:
      raw.dailyNotes && typeof raw.dailyNotes === "object"
        ? { ...raw.dailyNotes }
        : undefined,
  };
}

/** Load habits from localStorage (client-only). Returns [] on failure. */
export function loadHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(storageKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.id === "string" && typeof item.name === "string")
      .map((item) => normalizeHabit(item));
  } catch {
    return [];
  }
}

/** Persist habits to localStorage */
export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(habits));
  } catch {
    // Quota exceeded or private mode — fail silently
  }
}

/** Deterministic pseudo-random generator for clean sample habit history */
function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/**
 * Generate 5 realistic sample habits spanning the last ~150 days (5 months)
 * so graphs, heatmaps, and monthly reports can be explored immediately.
 */
export function generateSampleHabits(todayKey: string): Habit[] {
  const specs: Array<{
    id: string;
    name: string;
    miniVersion: string;
    targetDays: number;
    accent: AccentColor;
    category: HabitCategory;
    timeOfDay: TimeOfDay;
    scheduledDays: number[];
    notes: string;
    daysBack: number;
    hitRate: number;
    miniRate: number;
    seed: number;
  }> = [
    {
      id: "sample-meditate",
      name: "Morning Meditation",
      miniVersion: "3 slow deep breaths",
      targetDays: 30,
      accent: "emerald",
      category: "mindfulness",
      timeOfDay: "morning",
      scheduledDays: [0, 1, 2, 3, 4, 5, 6],
      notes: "10 minutes of quiet breathwork before checking phone.",
      daysBack: 145,
      hitRate: 0.84,
      miniRate: 0.14,
      seed: 101,
    },
    {
      id: "sample-read",
      name: "Read 20 Pages",
      miniVersion: "Read 2 pages before bed",
      targetDays: 30,
      accent: "mint",
      category: "learning",
      timeOfDay: "evening",
      scheduledDays: [0, 1, 2, 3, 4, 5, 6],
      notes: "Non-fiction or technical books without screens.",
      daysBack: 130,
      hitRate: 0.76,
      miniRate: 0.2,
      seed: 202,
    },
    {
      id: "sample-workout",
      name: "Strength & Mobility",
      miniVersion: "5-minute stretch routine",
      targetDays: 21,
      accent: "lime",
      category: "fitness",
      timeOfDay: "morning",
      scheduledDays: [1, 2, 3, 4, 5],
      notes: "30 min bodyweight or gym session on weekdays.",
      daysBack: 118,
      hitRate: 0.72,
      miniRate: 0.16,
      seed: 303,
    },
    {
      id: "sample-hydrate",
      name: "Drink 2.5L Water",
      miniVersion: "1 full glass on waking",
      targetDays: 30,
      accent: "teal",
      category: "health",
      timeOfDay: "anytime",
      scheduledDays: [0, 1, 2, 3, 4, 5, 6],
      notes: "Keep refillable bottle at desk all day.",
      daysBack: 95,
      hitRate: 0.88,
      miniRate: 0.1,
      seed: 404,
    },
    {
      id: "sample-deepwork",
      name: "90-Min Deep Work",
      miniVersion: "25-min focused sprint",
      targetDays: 21,
      accent: "amber",
      category: "productivity",
      timeOfDay: "afternoon",
      scheduledDays: [1, 2, 3, 4, 5],
      notes: "Single-task block with notifications muted.",
      daysBack: 82,
      hitRate: 0.68,
      miniRate: 0.22,
      seed: 505,
    },
  ];

  return specs.map((spec) => {
    const rand = seededRandom(spec.seed);
    const createdAt = addDays(todayKey, -spec.daysBack);
    const completions: Record<string, DayStatus> = {};

    for (let offset = spec.daysBack; offset >= 1; offset--) {
      const dateKey = addDays(todayKey, -offset);
      const dayOfWeek = new Date(`${dateKey}T12:00:00`).getDay();
      if (!spec.scheduledDays.includes(dayOfWeek)) continue;

      // Slight upward momentum in recent months
      const recencyBoost = (1 - offset / spec.daysBack) * 0.1;
      const roll = rand();
      const threshold = Math.min(0.95, spec.hitRate + recencyBoost);

      if (roll < threshold) {
        const sub = rand();
        if (sub < 0.04) {
          completions[dateKey] = "shield";
        } else if (sub < 0.04 + spec.miniRate) {
          completions[dateKey] = "mini";
        } else {
          completions[dateKey] = "full";
        }
      }
    }

    // Leave today unlogged for 2 habits so user can try Hold-to-Complete immediately
    if (spec.id === "sample-meditate" || spec.id === "sample-hydrate") {
      completions[todayKey] = "full";
    } else if (spec.id === "sample-read") {
      completions[todayKey] = "mini";
    }

    return {
      id: spec.id,
      name: spec.name,
      miniVersion: spec.miniVersion,
      targetDays: spec.targetDays,
      accent: spec.accent,
      category: spec.category,
      timeOfDay: spec.timeOfDay,
      scheduledDays: spec.scheduledDays,
      notes: spec.notes,
      createdAt,
      archived: false,
      shieldsRemaining: 2,
      completions,
    };
  });
}
