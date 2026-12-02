"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { formatDisplayDate, getTodayKey } from "../lib/dates";
import {
  generateSampleHabits,
  loadHabits,
  normalizeHabit,
  saveHabits,
  setStorageUserId,
} from "../lib/storage";
import type { DayStatus, Habit, HabitFormData } from "../types/habit";
import { useAuth } from "./AuthContext";

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `habit-${Math.random().toString(36).slice(2, 10)}`;
}

/* ---------- External client store (SSR & React 19 safe) ---------- */

const SERVER_EMPTY_HABITS: Habit[] = [];
const SERVER_DATE_INFO = { today: "", displayDate: "" };

let cachedHabits: Habit[] | null = null;
let cachedDateInfo: { today: string; displayDate: string } | null = null;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeHabits(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = () => {
    cachedHabits = loadHabits();
    emitChange();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getHabitsSnapshot(): Habit[] {
  if (cachedHabits === null) {
    cachedHabits = loadHabits();
  }
  return cachedHabits;
}

function getServerHabitsSnapshot(): Habit[] {
  return SERVER_EMPTY_HABITS;
}

function setStoreHabits(updater: (prev: Habit[]) => Habit[]): Habit[] {
  const current = getHabitsSnapshot();
  const next = updater(current);
  cachedHabits = next;
  saveHabits(next);
  emitChange();
  return next;
}

const emptySubscribe = () => () => {};

function getClientDateInfo() {
  if (cachedDateInfo === null) {
    cachedDateInfo = {
      today: getTodayKey(),
      displayDate: formatDisplayDate(),
    };
  }
  return cachedDateInfo;
}

function getServerDateInfo() {
  return SERVER_DATE_INFO;
}

/* ---------- MongoDB API fire-and-forget sync helpers ---------- */

async function syncCreate(habit: Habit) {
  try {
    await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(habit),
    });
  } catch {
    // Keep optimistic local state if offline/unconfigured
  }
}

async function syncUpdate(habit: Habit) {
  try {
    await fetch(`/api/habits/${encodeURIComponent(habit.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(habit),
    });
  } catch {
    // Keep optimistic local state
  }
}

async function syncDelete(id: string) {
  try {
    await fetch(`/api/habits/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  } catch {
    // Keep optimistic local state
  }
}

async function syncReplaceAll(habits: Habit[]) {
  try {
    await fetch("/api/habits", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ habits }),
    });
  } catch {
    // Keep optimistic local state
  }
}

async function syncClearAll() {
  try {
    await fetch("/api/habits", { method: "DELETE" });
  } catch {
    // Keep optimistic local state
  }
}

/* ---------- Context ---------- */

export type DbStatus = "checking" | "mongodb" | "local";

interface HabitsContextValue {
  mounted: boolean;
  dbStatus: DbStatus;
  habits: Habit[];
  activeHabits: Habit[];
  archivedHabits: Habit[];
  today: string;
  displayDate: string;
  /** Modal state for Add / Edit habit accessible from any page */
  modalOpen: boolean;
  editingHabit: Habit | null;
  openAddModal: () => void;
  openEditModal: (habit: Habit) => void;
  closeModal: () => void;
  /** Mutations */
  addHabit: (data: HabitFormData) => void;
  updateHabitData: (id: string, data: HabitFormData) => void;
  setDayStatus: (
    id: string,
    dateKey: string,
    status: DayStatus | null
  ) => void;
  setDailyNote: (id: string, dateKey: string, note: string) => void;
  toggleArchive: (id: string) => void;
  resetHabit: (id: string) => void;
  deleteHabit: (id: string) => void;
  importHabits: (incoming: unknown[]) => { ok: boolean; count: number };
  loadSampleData: () => void;
  clearAllHabits: () => void;
}

const HabitsContext = createContext<HabitsContextValue | null>(null);

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const { status: authStatus, user } = useAuth();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const habits = useSyncExternalStore(
    subscribeHabits,
    getHabitsSnapshot,
    getServerHabitsSnapshot
  );
  const { today, displayDate } = useSyncExternalStore(
    emptySubscribe,
    getClientDateInfo,
    getServerDateInfo
  );

  const [dbStatus, setDbStatus] = useState<DbStatus>("checking");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Scope local cache + hydrate Mongo habits for the signed-in user
  useEffect(() => {
    if (authStatus === "loading") return;

    if (authStatus !== "authenticated" || !user) {
      setStorageUserId(null);
      setStoreHabits(() => []);
      setDbStatus("local");
      return;
    }

    setStorageUserId(user.id);
    cachedHabits = loadHabits();
    emitChange();

    let active = true;
    setDbStatus("checking");
    fetch("/api/habits", { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setDbStatus("local");
          return;
        }
        if (!res.ok) {
          setDbStatus("local");
          return;
        }
        const data = await res.json();
        if (!active) return;
        setDbStatus("mongodb");
        if (Array.isArray(data?.habits)) {
          const remoteHabits = data.habits.map(
            (h: Parameters<typeof normalizeHabit>[0]) => normalizeHabit(h)
          );
          setStoreHabits(() => remoteHabits);
        }
      })
      .catch(() => {
        if (active) setDbStatus("local");
      });

    return () => {
      active = false;
    };
  }, [authStatus, user]);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived),
    [habits]
  );

  const archivedHabits = useMemo(
    () => habits.filter((h) => Boolean(h.archived)),
    [habits]
  );

  const openAddModal = useCallback(() => {
    setEditingHabit(null);
    setModalOpen(true);
  }, []);

  const openEditModal = useCallback((habit: Habit) => {
    setEditingHabit(habit);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setEditingHabit(null);
  }, []);

  const updateHabit = useCallback(
    (id: string, updater: (h: Habit) => Habit) => {
      let updatedItem: Habit | null = null;
      setStoreHabits((prev) =>
        prev.map((h) => {
          if (h.id !== id) return h;
          updatedItem = updater(h);
          return updatedItem;
        })
      );
      if (updatedItem && dbStatus === "mongodb") {
        void syncUpdate(updatedItem);
      }
    },
    [dbStatus]
  );

  const addHabit = useCallback(
    (data: HabitFormData) => {
      const habit: Habit = {
        id: createId(),
        name: data.name,
        miniVersion: data.miniVersion,
        targetDays: data.targetDays,
        accent: data.accent,
        category: data.category,
        timeOfDay: data.timeOfDay,
        scheduledDays: data.scheduledDays,
        notes: data.notes,
        createdAt: today || getTodayKey(),
        archived: false,
        shieldsRemaining: 2,
        completions: {},
      };
      setStoreHabits((prev) => [habit, ...prev]);
      if (dbStatus === "mongodb") {
        void syncCreate(habit);
      }
    },
    [today, dbStatus]
  );

  const updateHabitData = useCallback(
    (id: string, data: HabitFormData) => {
      updateHabit(id, (h) => ({
        ...h,
        name: data.name,
        miniVersion: data.miniVersion,
        targetDays: data.targetDays,
        accent: data.accent,
        category: data.category,
        timeOfDay: data.timeOfDay,
        scheduledDays: data.scheduledDays,
        notes: data.notes,
      }));
    },
    [updateHabit]
  );

  const setDayStatus = useCallback(
    (id: string, dateKey: string, status: DayStatus | null) => {
      if (!dateKey) return;
      updateHabit(id, (h) => {
        const prevStatus = h.completions[dateKey] ?? null;
        if (prevStatus === status) return h;

        let nextShields = h.shieldsRemaining;
        if (prevStatus === "shield" && status !== "shield") {
          nextShields = Math.min(5, nextShields + 1);
        }
        if (status === "shield" && prevStatus !== "shield") {
          if (nextShields <= 0) return h;
          nextShields = nextShields - 1;
        }

        const nextCompletions = { ...h.completions };
        if (status === null) {
          delete nextCompletions[dateKey];
        } else {
          nextCompletions[dateKey] = status;
        }

        return {
          ...h,
          shieldsRemaining: nextShields,
          completions: nextCompletions,
        };
      });
    },
    [updateHabit]
  );

  const setDailyNote = useCallback(
    (id: string, dateKey: string, note: string) => {
      if (!dateKey) return;
      updateHabit(id, (h) => {
        const nextNotes = { ...(h.dailyNotes ?? {}) };
        const trimmed = note.trim();
        if (!trimmed) {
          delete nextNotes[dateKey];
        } else {
          nextNotes[dateKey] = trimmed;
        }
        return { ...h, dailyNotes: nextNotes };
      });
    },
    [updateHabit]
  );

  const toggleArchive = useCallback(
    (id: string) => {
      updateHabit(id, (h) => ({ ...h, archived: !h.archived }));
    },
    [updateHabit]
  );

  const resetHabit = useCallback(
    (id: string) => {
      updateHabit(id, (h) => ({
        ...h,
        completions: {},
        dailyNotes: {},
        shieldsRemaining: 2,
      }));
    },
    [updateHabit]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      setStoreHabits((prev) => prev.filter((h) => h.id !== id));
      if (dbStatus === "mongodb") {
        void syncDelete(id);
      }
    },
    [dbStatus]
  );

  const importHabits = useCallback(
    (incoming: unknown[]) => {
      const valid = incoming
        .filter(
          (item): item is Partial<Habit> & { id: string; name: string } =>
            Boolean(item) &&
            typeof item === "object" &&
            typeof (item as Habit).id === "string" &&
            typeof (item as Habit).name === "string"
        )
        .map((item) => normalizeHabit(item));

      if (valid.length === 0) {
        return { ok: false, count: 0 };
      }
      setStoreHabits(() => valid);
      if (dbStatus === "mongodb") {
        void syncReplaceAll(valid);
      }
      return { ok: true, count: valid.length };
    },
    [dbStatus]
  );

  const loadSampleData = useCallback(() => {
    const currentToday = today || getTodayKey();
    const samples = generateSampleHabits(currentToday);
    setStoreHabits(() => samples);
    if (dbStatus === "mongodb") {
      void syncReplaceAll(samples);
    }
  }, [today, dbStatus]);

  const clearAllHabits = useCallback(() => {
    setStoreHabits(() => []);
    if (dbStatus === "mongodb") {
      void syncClearAll();
    }
  }, [dbStatus]);

  const value = useMemo<HabitsContextValue>(
    () => ({
      mounted,
      dbStatus,
      habits,
      activeHabits,
      archivedHabits,
      today,
      displayDate,
      modalOpen,
      editingHabit,
      openAddModal,
      openEditModal,
      closeModal,
      addHabit,
      updateHabitData,
      setDayStatus,
      setDailyNote,
      toggleArchive,
      resetHabit,
      deleteHabit,
      importHabits,
      loadSampleData,
      clearAllHabits,
    }),
    [
      mounted,
      dbStatus,
      habits,
      activeHabits,
      archivedHabits,
      today,
      displayDate,
      modalOpen,
      editingHabit,
      openAddModal,
      openEditModal,
      closeModal,
      addHabit,
      updateHabitData,
      setDayStatus,
      setDailyNote,
      toggleArchive,
      resetHabit,
      deleteHabit,
      importHabits,
      loadSampleData,
      clearAllHabits,
    ]
  );

  return (
    <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>
  );
}

export function useHabits(): HabitsContextValue {
  const ctx = useContext(HabitsContext);
  if (!ctx) {
    throw new Error("useHabits must be used inside HabitsProvider");
  }
  return ctx;
}
