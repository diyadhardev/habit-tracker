"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  FileBarChart2,
  Leaf,
  LogOut,
  Plus,
  Settings,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { useHabits } from "../context/HabitsContext";
import { isHabitScheduledOn, isLogged } from "../lib/analytics";
import AddHabitModal from "./AddHabitModal";

const NAV_ITEMS = [
  { href: "/", label: "Today", shortLabel: "Today", icon: CheckCircle2 },
  { href: "/analytics", label: "Graphs", shortLabel: "Graphs", icon: BarChart3 },
  {
    href: "/reports",
    label: "Monthly Reports",
    shortLabel: "Reports",
    icon: FileBarChart2,
  },
  {
    href: "/calendar",
    label: "Calendar",
    shortLabel: "Calendar",
    icon: CalendarDays,
  },
  {
    href: "/settings",
    label: "Settings",
    shortLabel: "More",
    icon: Settings,
  },
] as const;

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, status: authStatus } = useAuth();
  const {
    mounted,
    dbStatus,
    activeHabits,
    today,
    modalOpen,
    editingHabit,
    openAddModal,
    closeModal,
    addHabit,
    updateHabitData,
  } = useHabits();

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname.startsWith("/login/") ||
    pathname.startsWith("/signup/");

  if (isAuthPage) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
    router.refresh();
  };

  const dueToday = today
    ? activeHabits.filter(
        (h) => isHabitScheduledOn(h, today) || isLogged(h.completions[today])
      )
    : activeHabits;

  const doneToday = today
    ? dueToday.filter((h) => isLogged(h.completions[today])).length
    : 0;

  const todayPercent =
    dueToday.length === 0 ? 0 : Math.round((doneToday / dueToday.length) * 100);

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0];

  return (
    <div className="relative flex min-h-screen bg-[#f4fbf6] text-emerald-950">
      {/* Soft mint decorative wash */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden
      >
        <div className="absolute -top-36 left-1/3 h-80 w-80 rounded-full bg-emerald-200/45 blur-3xl sm:h-[26rem] sm:w-[26rem]" />
        <div className="absolute right-0 bottom-0 h-72 w-72 rounded-full bg-green-200/35 blur-3xl" />
      </div>

      {/* Desktop Left Sidebar — crisp white + emerald */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-emerald-200/80 bg-white/95 px-4 py-6 backdrop-blur-xl md:flex">
        <Link
          href="/"
          className="mb-6 flex items-center gap-2.5 rounded-xl px-2 py-1 transition hover:bg-emerald-50"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
            <Leaf className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <span className="block text-base font-bold tracking-tight text-emerald-950">
              Diya
            </span>
            <span className="block text-[11px] font-semibold tracking-wider text-emerald-600 uppercase">
              Habit Grove
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={openAddModal}
          className="mb-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          New Habit
        </button>

        <nav className="flex flex-1 flex-col gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-900 shadow-xs"
                    : "border border-transparent text-emerald-800/70 hover:bg-emerald-50/70 hover:text-emerald-950"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-emerald-600" : "text-emerald-600/60"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar daily progress card */}
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-emerald-800">Today</span>
            <span className="font-bold text-emerald-700">
              {mounted ? `${doneToday}/${dueToday.length}` : "—"}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-200/70">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-green-400 transition-all duration-500"
              style={{ width: `${mounted ? todayPercent : 0}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] font-medium text-emerald-700/80">
            {mounted ? `${todayPercent}% daily momentum` : "Loading…"}
          </p>
        </div>

        {authStatus === "authenticated" && user && (
          <div className="mt-4 rounded-2xl border border-emerald-200/80 bg-white p-3">
            <p className="truncate text-xs font-semibold text-emerald-950">
              {user.email}
            </p>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Wrapper */}
      <div className="relative flex min-h-screen min-w-0 flex-1 flex-col md:pl-64">
        {/* Mobile Sticky Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-emerald-200/80 bg-white/95 px-3.5 py-2.5 backdrop-blur-xl sm:px-4 sm:py-3 md:hidden">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Leaf className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-bold text-emerald-950">
                Diya
              </span>
              <span className="block truncate text-[11px] font-medium text-emerald-700/75">
                {currentNav.label}
              </span>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            {authStatus === "authenticated" && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-white text-emerald-700 transition hover:bg-emerald-50"
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.98]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>Add Habit</span>
            </button>
          </div>
        </header>

        {/* Routed Page Content */}
        <main className="relative mx-auto w-full max-w-5xl flex-1 px-3.5 pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-8 md:pb-12 lg:px-8">
          {children}
        </main>

        <footer className="hidden px-6 pb-6 text-center text-[11px] text-emerald-700/60 md:block">
          Diya · Green Habit Tracker ·{" "}
          {dbStatus === "mongodb"
            ? "Synced with MongoDB (per account)"
            : "Local browser storage"}
        </footer>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-emerald-200 bg-white/95 px-2 pt-1.5 backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-semibold transition ${
                  active
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-emerald-800/55 hover:text-emerald-900"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={active ? 2.4 : 2} />
                <span className="truncate">{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Global Create / Edit Habit Modal */}
      <AddHabitModal
        open={modalOpen}
        editingHabit={editingHabit}
        onClose={closeModal}
        onSubmit={(data) => {
          if (editingHabit) {
            updateHabitData(editingHabit.id, data);
          } else {
            addHabit(data);
          }
        }}
      />
    </div>
  );
}
