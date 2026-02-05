import AppShell from "@/components/AppShell";
import Link from "next/link";

export default function Home() {
  return (
    <AppShell active="home" title="Home" subtitle="A calm start to your day">
      <div className="grid gap-4">
        <div className="os-card p-5">
          <h2 className="text-base font-bold tracking-tight">Today</h2>
          <p className="mt-1 text-sm text-slate-600">
            This will become your personalized dashboard (tasks, habits, wellness, etc.).
          </p>

          <div className="mt-4 grid gap-3">
            <Link
              href="/calendar"
              className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              Open Calendar
            </Link>
            <Link
              href="/settings"
              className="rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm font-semibold hover:bg-white"
            >
              Personalize your app
            </Link>
          </div>
        </div>

        <div className="os-card p-5">
          <h3 className="text-sm font-bold">Roadmap Modules</h3>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700">
            <div className="rounded-2xl border border-slate-200 bg-white/70 px-3 py-3">Tasks & Habits</div>
            <div className="rounded-2xl border border-slate-200 bg-white/70 px-3 py-3">Notes & Journal</div>
            <div className="rounded-2xl border border-slate-200 bg-white/70 px-3 py-3">Goals & Budget</div>
            <div className="rounded-2xl border border-slate-200 bg-white/70 px-3 py-3">Health & Gym</div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}