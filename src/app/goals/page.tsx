import AppShell from "@/components/AppShell";

export default function GoalsPage() {
  return (
    <AppShell active="goals" title="Goals" subtitle="Track your progress" showFab>
      <div className="os-surface p-6 text-center">
        <div className="mx-auto h-20 w-20 rounded-3xl os-accent-bg flex items-center justify-center text-2xl font-bold">
          ◎
        </div>
        <h2 className="mt-5 text-xl font-bold">Goals & Tracking</h2>
        <p className="mt-2 text-sm os-text-muted">
          Set goals, track progress, and visualize your journey to becoming your best self.
        </p>

        <div className="mt-5 flex justify-center gap-2 flex-wrap">
          <span className="os-chip px-4 py-2 text-xs font-semibold">Progress</span>
          <span className="os-chip px-4 py-2 text-xs font-semibold">Budget</span>
          <span className="os-chip px-4 py-2 text-xs font-semibold">Fitness</span>
          <span className="os-chip px-4 py-2 text-xs font-semibold">Wellness</span>
        </div>

        <p className="mt-6 text-sm os-text-muted">
          Coming soon — we’re building something great!
        </p>
      </div>
    </AppShell>
  );
}