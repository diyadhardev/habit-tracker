"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Archive,
  BarChart3,
  BatteryLow,
  Flame,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Shield,
  Trash2,
  Undo2,
} from "lucide-react";
import { getAccentStyle } from "../lib/accents";
import { getBestStreak, getCurrentStreak, isHabitScheduledOn } from "../lib/analytics";
import { CATEGORY_META, TIME_OF_DAY_META } from "../types/habit";
import type { DayStatus, Habit } from "../types/habit";
import ConfirmDialog from "./ConfirmDialog";
import HoldToComplete from "./HoldToComplete";
import ProgressStones from "./ProgressStones";

interface HabitCardProps {
  habit: Habit;
  today: string;
  onFullWin: (id: string) => void;
  onMiniWin: (id: string) => void;
  onShield: (id: string) => void;
  onUndoToday: (id: string) => void;
  onEdit: (habit: Habit) => void;
  onArchive: (id: string) => void;
  onReset: (id: string) => void;
  onDelete: (id: string) => void;
}

function buildStones(habit: Habit): (DayStatus | null)[] {
  const entries = Object.entries(habit.completions).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  const stones: (DayStatus | null)[] = Array(habit.targetDays).fill(null);
  entries.slice(0, habit.targetDays).forEach(([, status], i) => {
    stones[i] = status;
  });
  return stones;
}

export default function HabitCard({
  habit,
  today,
  onFullWin,
  onMiniWin,
  onShield,
  onUndoToday,
  onEdit,
  onArchive,
  onReset,
  onDelete,
}: HabitCardProps) {
  const [confirmAction, setConfirmAction] = useState<"reset" | "delete" | null>(
    null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [mobileMenuOpen]);
  const todayStatus = today ? (habit.completions[today] ?? null) : null;
  const styles = getAccentStyle(habit.accent);
  const stones = buildStones(habit);
  const shieldedToday = todayStatus === "shield";
  const loggedToday = Boolean(todayStatus);
  const scheduledToday = today ? isHabitScheduledOn(habit, today) : true;
  const currentStreak = getCurrentStreak(habit, today);
  const bestStreak = getBestStreak(habit, today);
  const catMeta = CATEGORY_META[habit.category] ?? CATEGORY_META.personal;
  const timeMeta = TIME_OF_DAY_META[habit.timeOfDay] ?? TIME_OF_DAY_META.anytime;

  return (
    <article
      className={`
        group relative overflow-hidden rounded-2xl border
        bg-white p-4 shadow-xs transition-all duration-300 sm:p-5
        hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-900/5
        ${loggedToday ? styles.border : "border-emerald-200/80"}
      `}
    >
      {/* Subtle top-right green tint */}
      <div
        className={`pointer-events-none absolute -top-16 -right-16 h-36 w-36 rounded-full opacity-10 blur-3xl ${styles.solid}`}
        aria-hidden
      />

      {/* Header row */}
      <div className="relative mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${catMeta.badge}`}
            >
              {catMeta.label}
            </span>
            {habit.timeOfDay !== "anytime" && (
              <span className="rounded-full border border-emerald-200 bg-emerald-50/70 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                {timeMeta.label}
              </span>
            )}
            {!scheduledToday && !loggedToday && (
              <span className="rounded-full border border-emerald-100 bg-[#f4fbf6] px-2 py-0.5 text-[10px] font-medium text-emerald-700/60">
                Rest day
              </span>
            )}
            <span
              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800"
              title={`Best streak: ${bestStreak} days`}
            >
              <Flame className="h-3 w-3 text-emerald-600" />
              {currentStreak}d streak
            </span>
          </div>

          <h3 className="truncate text-base font-bold text-emerald-950 sm:text-lg">
            {habit.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-emerald-800/70 sm:text-sm">
            Mini: {habit.miniVersion}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <Link
            href={`/analytics?habit=${encodeURIComponent(habit.id)}`}
            title="View habit graphs"
            aria-label="View habit graphs"
            className="rounded-lg p-2 text-emerald-700/60 transition hover:bg-emerald-50 hover:text-emerald-900"
          >
            <BarChart3 className="h-4 w-4" />
          </Link>
          <button
            type="button"
            title="Edit habit"
            aria-label="Edit habit"
            onClick={() => onEdit(habit)}
            className="rounded-lg p-2 text-emerald-700/60 transition hover:bg-emerald-50 hover:text-emerald-900"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Archive habit"
            aria-label="Archive habit"
            onClick={() => onArchive(habit.id)}
            className="hidden rounded-lg p-2 text-emerald-700/60 transition hover:bg-emerald-50 hover:text-emerald-900 sm:inline-flex"
          >
            <Archive className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Reset progress"
            aria-label="Reset progress"
            onClick={() => setConfirmAction("reset")}
            className="hidden rounded-lg p-2 text-emerald-700/60 transition hover:bg-emerald-50 hover:text-emerald-900 sm:inline-flex"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Delete habit"
            aria-label="Delete habit"
            onClick={() => setConfirmAction("delete")}
            className="hidden rounded-lg p-2 text-emerald-700/60 transition hover:bg-rose-50 hover:text-rose-600 sm:inline-flex"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          {/* Mobile overflow menu for Archive, Reset & Delete */}
          <div ref={menuRef} className="relative sm:hidden">
            <button
              type="button"
              aria-label="More habit actions"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg p-2 text-emerald-700/65 transition hover:bg-emerald-50 hover:text-emerald-900"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
            {mobileMenuOpen && (
              <div className="absolute right-0 z-20 mt-1 w-40 rounded-xl border border-emerald-200 bg-white p-1 shadow-lg shadow-emerald-900/10">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onArchive(habit.id);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
                >
                  <Archive className="h-3.5 w-3.5 text-emerald-600" />
                  Archive
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setConfirmAction("reset");
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-50"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
                  Reset progress
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setConfirmAction("delete");
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete habit
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmAction === "reset"}
        title="Reset habit progress?"
        description={`This clears all completions, notes, and streak history for "${habit.name}", and restores 2 shields. This cannot be undone.`}
        confirmLabel="Reset Progress"
        cancelLabel="Keep Progress"
        tone="warning"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          onReset(habit.id);
          setConfirmAction(null);
        }}
      />

      <ConfirmDialog
        open={confirmAction === "delete"}
        title="Delete this habit?"
        description={`"${habit.name}" and all of its completion history will be permanently removed.`}
        confirmLabel="Delete Habit"
        cancelLabel="Keep Habit"
        tone="danger"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          onDelete(habit.id);
          setConfirmAction(null);
        }}
      />

      {/* Progress stones */}
      <div className="relative mb-4">
        <ProgressStones
          targetDays={habit.targetDays}
          stones={stones}
          accent={habit.accent}
        />
      </div>

      {/* Status chip + Undo */}
      {todayStatus && (
        <div className="relative mb-3 flex flex-wrap items-center gap-2">
          {todayStatus === "full" && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white ${styles.solid}`}
            >
              Full Win today
            </span>
          )}
          {todayStatus === "mini" && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              Mini Win today
            </span>
          )}
          {todayStatus === "shield" && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-800">
              Shielded today
            </span>
          )}

          <button
            type="button"
            onClick={() => onUndoToday(habit.id)}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 transition hover:bg-emerald-100"
          >
            <Undo2 className="h-3 w-3" />
            Undo
          </button>
        </div>
      )}

      {/* Actions */}
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <HoldToComplete
            accent={habit.accent}
            completed={todayStatus === "full"}
            disabled={loggedToday && todayStatus !== "full"}
            onComplete={() => onFullWin(habit.id)}
          />

          <button
            type="button"
            disabled={loggedToday}
            onClick={() => onMiniWin(habit.id)}
            title={habit.miniVersion}
            className={`
              inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 py-2
              text-xs font-semibold transition
              ${
                todayStatus === "mini"
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-emerald-200 bg-[#f6fcf8] text-emerald-800 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
              }
              disabled:cursor-not-allowed disabled:opacity-45
            `}
          >
            <BatteryLow className="h-3.5 w-3.5" />
            <span className="hidden min-[380px]:inline">Mini Win</span>
            <span className="min-[380px]:hidden">Mini</span>
          </button>
        </div>

        <button
          type="button"
          disabled={loggedToday || habit.shieldsRemaining <= 0}
          onClick={() => onShield(habit.id)}
          className={`
            inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full
            border px-3 py-2 text-xs font-semibold transition
            ${
              shieldedToday
                ? "border-teal-300 bg-teal-50 text-teal-800"
                : "border-emerald-200 bg-[#f6fcf8] text-emerald-800 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
            }
            disabled:cursor-not-allowed disabled:opacity-45
          `}
          title="Freeze today without breaking your streak"
        >
          <Shield className="h-3.5 w-3.5" />
          <span>
            {habit.shieldsRemaining} shield
            {habit.shieldsRemaining === 1 ? "" : "s"}
          </span>
        </button>
      </div>
    </article>
  );
}
