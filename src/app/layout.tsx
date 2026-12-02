import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { Suspense } from "react";
import AppShell from "../components/AppShell";
import { AuthProvider } from "../context/AuthContext";
import { HabitsProvider } from "../context/HabitsContext";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Diya — Habit Tracker & Monthly Insights",
  description:
    "Diya: a fresh green and white habit tracker with streaks, graphs, monthly reports, and calendar check-ins.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#f4fbf6] font-sans text-emerald-950">
        <AuthProvider>
          <HabitsProvider>
            <Suspense
              fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#f4fbf6]">
                  <div className="h-9 w-9 animate-pulse rounded-full bg-emerald-400/50" />
                </div>
              }
            >
              <AppShell>{children}</AppShell>
            </Suspense>
          </HabitsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
