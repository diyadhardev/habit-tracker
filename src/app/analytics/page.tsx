import { Suspense } from "react";
import AnalyticsView from "../../components/AnalyticsView";

export default function AnalyticsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-pulse rounded-full bg-emerald-500/30" />
        </div>
      }
    >
      <AnalyticsView />
    </Suspense>
  );
}
