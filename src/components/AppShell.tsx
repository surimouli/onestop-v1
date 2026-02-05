import Link from "next/link";
import {
  CalendarDays,
  CheckSquare,
  NotebookPen,
  Target,
  Settings as SettingsIcon,
  Search,
  Bell,
  Sparkles,
} from "lucide-react";

type Tab = "calendar" | "tasks" | "notes" | "goals" | "settings";

const tabs: { id: Tab; label: string; href: string; Icon: any }[] = [
  { id: "calendar", label: "Calendar", href: "/calendar", Icon: CalendarDays },
  { id: "tasks", label: "Tasks", href: "/tasks", Icon: CheckSquare },
  { id: "notes", label: "Notes", href: "/notes", Icon: NotebookPen },
  { id: "goals", label: "Goals", href: "/goals", Icon: Target },
  { id: "settings", label: "Settings", href: "/settings", Icon: SettingsIcon },
];

export default function AppShell({
  children,
  active,
  title,
  subtitle,
  showFab = true,
}: {
  children: React.ReactNode;
  active: Tab;
  title: string;
  subtitle?: string;
  showFab?: boolean;
}) {
  return (
    <div className="min-h-screen">
      {/* Top app header */}
      <header className="sticky top-0 z-40 border-b os-divider bg-[rgba(20,18,16,0.60)] backdrop-blur">
        <div className="mx-auto max-w-[520px] px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-2xl os-accent-bg">
                <Sparkles size={18} className="os-accent" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-lg font-bold tracking-tight">
                    {title}
                  </h1>
                </div>
                {subtitle ? (
                  <p className="truncate text-sm os-text-muted">{subtitle}</p>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button className="os-btn p-2">
                <Search size={18} className="opacity-85" />
              </button>
              <button className="os-btn p-2 relative">
                <Bell size={18} className="opacity-85" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-400" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-[520px] px-4 pb-24 pt-4">
        {children}
      </main>

      {/* Floating Add button */}
      {showFab && (
        <button
          className="fixed bottom-[86px] right-4 z-50 os-fab rounded-2xl px-5 py-4"
          aria-label="Add"
          title="Quick add (coming next)"
        >
          <span className="text-xl font-bold">+</span>
        </button>
      )}

      {/* Bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-50 os-bottomnav">
        <div className="mx-auto max-w-[520px] px-3 py-2">
          <div className="grid grid-cols-5 gap-1">
            {tabs.map(({ id, label, href, Icon }) => {
              const on = id === active;
              return (
                <Link
                  key={id}
                  href={href}
                  className={[
                    "flex flex-col items-center justify-center rounded-2xl px-2 py-2 text-[11px] font-semibold transition",
                    on
                      ? "text-[rgb(var(--accent))]"
                      : "text-[rgba(245,245,244,0.70)] hover:bg-white/5",
                  ].join(" ")}
                >
                  <Icon size={18} className={on ? "" : "opacity-80"} />
                  <span className="mt-1">{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}