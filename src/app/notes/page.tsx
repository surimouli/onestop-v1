import AppShell from "@/components/AppShell";

export default function NotesPage() {
  return (
    <AppShell active="notes" title="Notes" subtitle="Capture your thoughts" showFab>
      <div className="os-surface p-6 text-center">
        <div className="mx-auto h-20 w-20 rounded-3xl os-accent-bg flex items-center justify-center text-2xl font-bold">
          ✎
        </div>
        <h2 className="mt-5 text-xl font-bold">Notes & Journal</h2>
        <p className="mt-2 text-sm os-text-muted">
          Quick notes, daily reflections, and journaling to keep your thoughts organized.
        </p>

        <div className="mt-5 flex justify-center gap-2 flex-wrap">
          <span className="os-chip px-4 py-2 text-xs font-semibold">Quick Notes</span>
          <span className="os-chip px-4 py-2 text-xs font-semibold">Voice Memos</span>
          <span className="os-chip px-4 py-2 text-xs font-semibold">Photos</span>
        </div>

        <p className="mt-6 text-sm os-text-muted">
          Coming soon — we’re building something great!
        </p>
      </div>
    </AppShell>
  );
}