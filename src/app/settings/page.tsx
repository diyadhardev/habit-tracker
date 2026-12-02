import { Suspense } from "react";
import SettingsView from "../../components/SettingsView";

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-pulse rounded-full bg-emerald-500/30" />
        </div>
      }
    >
      <SettingsView />
    </Suspense>
  );
}
