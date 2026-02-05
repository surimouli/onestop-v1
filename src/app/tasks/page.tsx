import AppShell from "@/components/AppShell";

export default function TasksPage() {
  return (
    <AppShell active="tasks" title="Tasks" subtitle="Stay organized" showFab>
      <div className="os-surface p-6 text-center">
        <div className="mx-auto h-20 w-20 rounded-3xl os-accent-bg flex items-center justify-center text-2xl font-bold">
          ✓
        </div>
        <h2 className="mt-5 text-xl font-bold">Tasks & To-Dos</h2>
        <p className="mt-2 text-sm os-text-muted">
          Create daily checklists, track habits, and never forget what matters most.
        </p>

        <div className="mt-5 flex justify-center gap-2">
          <span className="os-chip px-4 py-2 text-xs font-semibold">Daily Habits</span>
          <span className="os-chip px-4 py-2 text-xs font-semibold">Checklists</span>
          <span className="os-chip px-4 py-2 text-xs font-semibold">Reminders</span>
        </div>

        <p className="mt-6 text-sm os-text-muted">
          Coming soon — we’re building something great!
        </p>
      </div>
    </AppShell>
  );
}