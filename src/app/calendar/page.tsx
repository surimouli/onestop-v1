import AppShell from "@/components/AppShell";
import MonthDashboard from "@/components/calendar/MonthDashboard";

export default function CalendarPage() {
  return (
    <AppShell
      active="calendar"
      title="Calendar"
      subtitle="2 events today"
      showFab
    >
      <MonthDashboard />
    </AppShell>
  );
}