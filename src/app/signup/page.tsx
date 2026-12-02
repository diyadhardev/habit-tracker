import { Suspense } from "react";
import AuthForm from "../../components/AuthForm";

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f4fbf6]">
          <div className="h-9 w-9 animate-pulse rounded-full bg-emerald-400/50" />
        </div>
      }
    >
      <AuthForm mode="signup" />
    </Suspense>
  );
}
