import { Suspense } from "react";
import CalendarView from "../../components/CalendarView";

export default function CalendarPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-pulse rounded-full bg-emerald-500/30" />
        </div>
      }
    >
      <CalendarView />
    </Suspense>
  );
}
