"use client";

import { useRef, useState } from "react";
import {
  ArchiveRestore,
  CheckCircle2,
  Database,
  Download,
  Leaf,
  LogOut,
  Server,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { useHabits } from "../context/HabitsContext";
import { getAccentStyle } from "../lib/accents";
import ConfirmDialog from "./ConfirmDialog";

type SettingsConfirm =
  | { type: "delete-archived"; id: string; name: string }
  | { type: "load-sample" }
  | { type: "clear-all" }
  | null;

export default function SettingsView() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const {
    mounted,
    dbStatus,
    habits,
    activeHabits,
    archivedHabits,
    today,
    toggleArchive,
    deleteHabit,
    importHabits,
    loadSampleData,
    clearAllHabits,
  } = useHabits();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<SettingsConfirm>(null);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
    router.refresh();
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      { exportedAt: today, app: "diya-habit-tracker", habits },
      null,
      2
    );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `diya-habits-backup-${today || "export"}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback(`Exported ${habits.length} habit(s) to JSON.`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.habits)
          ? parsed.habits
          : [];
      const res = importHabits(list);
      setFeedback(
        res.ok
          ? `Imported ${res.count} habit(s) successfully.`
          : "No valid habits found in file."
      );
    } catch {
      setFeedback("Invalid JSON file. Could not import.");
    } finally {
      e.target.value = "";
    }
  };

  if (!mounted) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-pulse rounded-full bg-emerald-400/50" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-emerald-600 uppercase">
          Workspace &amp; Data
        </p>
        <h1 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
          Settings &amp; Archive
        </h1>
        <p className="mt-1 text-sm text-emerald-800/75">
          Manage MongoDB sync, archived habits, backups, and sample data.
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          {feedback}
        </div>
      )}

      {user && (
        <section className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                <UserRound className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-emerald-950">Account</h2>
                <p className="truncate text-xs text-emerald-800/70">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-[#f6fcf8] px-4 py-2.5 text-xs font-semibold text-emerald-900 transition hover:border-emerald-400 hover:bg-emerald-50 sm:w-auto"
            >
              <LogOut className="h-4 w-4 text-emerald-600" />
              Log out
            </button>
          </div>
        </section>
      )}

      {/* Theme + MongoDB Connection Status */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Leaf className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-emerald-950">
                Diya — Green &amp; White Theme
              </h2>
              <p className="text-xs text-emerald-800/70">
                {activeHabits.length} active habit
                {activeHabits.length === 1 ? "" : "s"} · {archivedHabits.length}{" "}
                archived
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
              {dbStatus === "mongodb" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <Server className="h-5 w-5 text-emerald-600" />
              )}
            </span>
            <div>
              <h2 className="text-base font-bold text-emerald-950">
                Database:{" "}
                {dbStatus === "mongodb"
                  ? "MongoDB Connected"
                  : dbStatus === "checking"
                    ? "Checking…"
                    : "Local Storage Fallback"}
              </h2>
              <p className="text-xs text-emerald-800/70">
                {dbStatus === "mongodb"
                  ? "Your habits sync to MongoDB under this account only."
                  : "Sign in with MongoDB configured to sync habits per user."}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Archived Habits */}
      <section className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-emerald-950">
          Archived Habits ({archivedHabits.length})
        </h2>
        <p className="mt-0.5 text-xs text-emerald-800/70">
          Archived habits remain available in Monthly Reports &amp; Graphs, and
          can be restored anytime.
        </p>

        {archivedHabits.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-emerald-200 bg-[#f6fcf8] px-4 py-6 text-center text-xs text-emerald-700/70">
            No archived habits.
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {archivedHabits.map((h) => {
              const st = getAccentStyle(h.accent);
              return (
                <li
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-[#f6fcf8] px-3.5 py-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${st.solid}`} />
                    <div>
                      <p className="text-sm font-bold text-emerald-950">
                        {h.name}
                      </p>
                      <p className="text-xs text-emerald-800/70">
                        Mini: {h.miniVersion}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleArchive(h.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      <ArchiveRestore className="h-3.5 w-3.5" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          type: "delete-archived",
                          id: h.id,
                          name: h.name,
                        })
                      }
                      className="rounded-lg p-1.5 text-emerald-700/60 transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${h.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Backup & Demo Data */}
      <section className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-emerald-950">
          Backup &amp; Sample Data
        </h2>
        <p className="mt-0.5 text-xs text-emerald-800/70">
          Export your habits as JSON, restore from a backup, or load 5 months of
          sample data to test graphs and monthly reports.
        </p>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            disabled={habits.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-[#f6fcf8] px-4 py-2.5 text-xs font-semibold text-emerald-900 transition hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-40 sm:w-auto"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            Export JSON Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-[#f6fcf8] px-4 py-2.5 text-xs font-semibold text-emerald-900 transition hover:border-emerald-400 hover:bg-emerald-50 sm:w-auto"
          >
            <Upload className="h-4 w-4 text-emerald-600" />
            Import JSON Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />

          <button
            type="button"
            onClick={() => {
              if (habits.length === 0) {
                loadSampleData();
                setFeedback(
                  "Loaded 5 sample habits with ~5 months of history."
                );
                return;
              }
              setConfirmState({ type: "load-sample" });
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 sm:w-auto"
          >
            <Database className="h-4 w-4" />
            Load Sample Data (5 Months)
          </button>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 sm:p-5">
        <h2 className="text-base font-bold text-rose-800">Danger Zone</h2>
        <p className="mt-0.5 text-xs text-rose-700/80">
          Remove all habits and completion history.
        </p>
        <button
          type="button"
          disabled={habits.length === 0}
          onClick={() => setConfirmState({ type: "clear-all" })}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-40 sm:w-auto"
        >
          <Trash2 className="h-4 w-4" />
          Clear All Data
        </button>
      </section>

      <ConfirmDialog
        open={confirmState?.type === "delete-archived"}
        title="Delete archived habit?"
        description={`"${confirmState?.type === "delete-archived" ? confirmState.name : ""}" will be permanently removed, including all history.`}
        confirmLabel="Delete Forever"
        cancelLabel="Keep Habit"
        tone="danger"
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          if (confirmState?.type === "delete-archived") {
            deleteHabit(confirmState.id);
          }
          setConfirmState(null);
        }}
      />

      <ConfirmDialog
        open={confirmState?.type === "load-sample"}
        title="Replace with sample data?"
        description="Your current habits will be replaced with 5 sample habits covering about 5 months of history. Export a backup first if you want to keep your data."
        confirmLabel="Load Sample Data"
        cancelLabel="Cancel"
        tone="warning"
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          loadSampleData();
          setFeedback("Loaded 5 sample habits with ~5 months of history.");
          setConfirmState(null);
        }}
      />

      <ConfirmDialog
        open={confirmState?.type === "clear-all"}
        title="Clear all habit data?"
        description="This permanently deletes every habit and completion history from this browser (and MongoDB if connected). Export a backup first if needed."
        confirmLabel="Clear Everything"
        cancelLabel="Keep Data"
        tone="danger"
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          clearAllHabits();
          setFeedback("All habits cleared.");
          setConfirmState(null);
        }}
      />
    </div>
  );
}
