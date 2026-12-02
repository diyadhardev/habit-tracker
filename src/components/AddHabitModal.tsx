"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { ACCENT_OPTIONS, ACCENT_STYLES } from "../lib/accents";
import { WEEKDAY_SHORT } from "../lib/dates";
import type {
  AccentColor,
  Habit,
  HabitCategory,
  HabitFormData,
  TimeOfDay,
} from "../types/habit";
import {
  CATEGORY_META,
  CATEGORY_OPTIONS,
  TIME_OF_DAY_META,
  TIME_OF_DAY_OPTIONS,
} from "../types/habit";
import AppSelect from "./AppSelect";

const PRESETS = [7, 14, 21, 30];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [1, 2, 3, 4, 5];

interface AddHabitModalProps {
  open: boolean;
  editingHabit?: Habit | null;
  onClose: () => void;
  onSubmit: (data: HabitFormData) => void;
}

export default function AddHabitModal({
  open,
  editingHabit = null,
  onClose,
  onSubmit,
}: AddHabitModalProps) {
  if (!open) return null;
  return (
    <AddHabitModalInner
      key={editingHabit?.id ?? "new"}
      editingHabit={editingHabit}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

function AddHabitModalInner({
  editingHabit = null,
  onClose,
  onSubmit,
}: Omit<AddHabitModalProps, "open">) {
  const isPreset = editingHabit
    ? PRESETS.includes(editingHabit.targetDays)
    : true;

  const [name, setName] = useState(editingHabit?.name ?? "");
  const [miniVersion, setMiniVersion] = useState(
    editingHabit?.miniVersion ?? ""
  );
  const [targetDays, setTargetDays] = useState(
    editingHabit && isPreset ? editingHabit.targetDays : 30
  );
  const [customDays, setCustomDays] = useState(
    editingHabit && !isPreset ? String(editingHabit.targetDays) : ""
  );
  const [accent, setAccent] = useState<AccentColor>(
    editingHabit?.accent ?? "emerald"
  );
  const [category, setCategory] = useState<HabitCategory>(
    editingHabit?.category ?? "health"
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(
    editingHabit?.timeOfDay ?? "anytime"
  );
  const [scheduledDays, setScheduledDays] = useState<number[]>(
    editingHabit?.scheduledDays?.length ? editingHabit.scheduledDays : ALL_DAYS
  );
  const [notes, setNotes] = useState(editingHabit?.notes ?? "");
  const [useCustom, setUseCustom] = useState(!isPreset);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const resolvedDays = useCustom
    ? Math.max(1, Math.min(365, Number(customDays) || 0))
    : targetDays;

  const canSubmit =
    name.trim().length > 0 &&
    miniVersion.trim().length > 0 &&
    resolvedDays >= 1 &&
    scheduledDays.length > 0;

  const toggleDay = (dayIndex: number) => {
    setScheduledDays((prev) => {
      if (prev.includes(dayIndex)) {
        if (prev.length === 1) return prev;
        return prev.filter((d) => d !== dayIndex);
      }
      return [...prev, dayIndex].sort((a, b) => a - b);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      name: name.trim(),
      miniVersion: miniVersion.trim(),
      targetDays: resolvedDays,
      accent,
      category,
      timeOfDay,
      scheduledDays,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-title"
    >
      {/* Green-tinted backdrop (no black) */}
      <button
        type="button"
        aria-label="Close modal"
        className="absolute inset-0 bg-emerald-950/35 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* White card panel */}
      <div className="pb-safe relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-emerald-200 bg-white shadow-2xl shadow-emerald-900/15 sm:max-h-[90vh] sm:max-w-lg sm:rounded-2xl sm:pb-0">
        <div className="flex items-center justify-between border-b border-emerald-100 px-4 py-3.5 sm:px-5">
          <h2
            id="habit-modal-title"
            className="text-base font-bold text-emerald-950 sm:text-lg"
          >
            {editingHabit ? "Edit Habit" : "Add New Habit"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-emerald-700/70 transition hover:bg-emerald-50 hover:text-emerald-950"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 sm:gap-5 sm:px-5 sm:py-5"
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold tracking-wide text-emerald-800/80 uppercase">
              Habit Name
            </span>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='e.g. "Read 20 pages"'
              className="rounded-xl border border-emerald-200 bg-[#f6fcf8] px-3.5 py-2.5 text-base text-emerald-950 outline-none transition placeholder:text-emerald-600/45 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 sm:text-sm"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold tracking-wide text-emerald-800/80 uppercase">
              Mini / Low-Energy Version
            </span>
            <input
              value={miniVersion}
              onChange={(e) => setMiniVersion(e.target.value)}
              placeholder='e.g. "Read 2 pages"'
              className="rounded-xl border border-emerald-200 bg-[#f6fcf8] px-3.5 py-2.5 text-base text-emerald-950 outline-none transition placeholder:text-emerald-600/45 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 sm:text-sm"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wide text-emerald-800/80 uppercase">
                Category
              </span>
              <AppSelect
                size="md"
                ariaLabel="Category"
                value={category}
                onValueChange={(v) => setCategory(v as HabitCategory)}
                className="w-full"
                options={CATEGORY_OPTIONS.map((c) => ({
                  value: c,
                  label: CATEGORY_META[c].label,
                }))}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wide text-emerald-800/80 uppercase">
                Time of Day
              </span>
              <AppSelect
                size="md"
                ariaLabel="Time of Day"
                value={timeOfDay}
                onValueChange={(v) => setTimeOfDay(v as TimeOfDay)}
                className="w-full"
                options={TIME_OF_DAY_OPTIONS.map((t) => ({
                  value: t,
                  label: TIME_OF_DAY_META[t].label,
                }))}
              />
            </div>
          </div>

          <fieldset className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <legend className="text-xs font-semibold tracking-wide text-emerald-800/80 uppercase">
                Schedule ({scheduledDays.length}d/week)
              </legend>
              <div className="flex gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setScheduledDays(ALL_DAYS)}
                  className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 transition hover:bg-emerald-100"
                >
                  Daily
                </button>
                <button
                  type="button"
                  onClick={() => setScheduledDays(WEEKDAYS)}
                  className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 transition hover:bg-emerald-100"
                >
                  Weekdays
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEKDAY_SHORT.map((lbl, idx) => {
                const active = scheduledDays.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      active
                        ? "border-emerald-500 bg-emerald-600 text-white"
                        : "border-emerald-200 bg-[#f6fcf8] text-emerald-700/70 hover:bg-emerald-50"
                    }`}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="text-xs font-semibold tracking-wide text-emerald-800/80 uppercase">
              Challenge Target Days
            </legend>
            <div className="grid grid-cols-4 gap-2">
              {PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setUseCustom(false);
                    setTargetDays(n);
                  }}
                  className={`rounded-xl border py-2 text-sm font-semibold transition ${
                    !useCustom && targetDays === n
                      ? "border-emerald-500 bg-emerald-600 text-white"
                      : "border-emerald-200 bg-[#f6fcf8] text-emerald-800 hover:bg-emerald-50"
                  }`}
                >
                  {n}d
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUseCustom(true)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  useCustom
                    ? "border-emerald-500 bg-emerald-600 text-white"
                    : "border-emerald-200 bg-[#f6fcf8] text-emerald-800 hover:bg-emerald-50"
                }`}
              >
                Custom
              </button>
              {useCustom && (
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={customDays}
                  onChange={(e) => setCustomDays(e.target.value)}
                  placeholder="Days (1–365)"
                  className="w-28 flex-1 rounded-xl border border-emerald-200 bg-[#f6fcf8] px-3 py-2 text-base text-emerald-950 outline-none focus:border-emerald-500 sm:flex-none sm:text-sm"
                />
              )}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="text-xs font-semibold tracking-wide text-emerald-800/80 uppercase">
              Green Accent Shade
            </legend>
            <div className="flex flex-wrap gap-2.5">
              {ACCENT_OPTIONS.map((key) => {
                const s = ACCENT_STYLES[key];
                const selected = accent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    title={s.label}
                    aria-label={s.label}
                    onClick={() => setAccent(key)}
                    className={`h-9 w-9 rounded-full border-2 transition ${s.solid} ${
                      selected
                        ? "scale-110 border-emerald-900 shadow-md"
                        : "border-white opacity-75 hover:opacity-100"
                    }`}
                  />
                );
              })}
            </div>
          </fieldset>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold tracking-wide text-emerald-800/80 uppercase">
              Why / Notes (optional)
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Cue, reminder, or motivation..."
              className="resize-none rounded-xl border border-emerald-200 bg-[#f6fcf8] px-3.5 py-2 text-base text-emerald-950 outline-none transition placeholder:text-emerald-600/45 focus:border-emerald-500 focus:bg-white sm:text-sm"
            />
          </label>

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-1 w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {editingHabit ? "Save Changes" : "Create Habit"}
          </button>
        </form>
      </div>
    </div>
  );
}
