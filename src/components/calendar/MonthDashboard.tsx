"use client";

import { useEffect, useMemo, useState } from "react";
import { loadEvents, type CalendarEvent } from "@/lib/storage";
import { ChevronLeft, ChevronRight } from "lucide-react";

function startOfMonth(d: Date) {
  const x = new Date(d);
  x.setDate(1);
  x.setHours(0, 0, 0, 0);
  return x;
}
function addMonths(d: Date, n: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + n);
  return x;
}
function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
function isoDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toISOString().slice(0, 10);
}

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function monthLabel(d: Date) {
  // deterministic locale; still only shown after mount
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(d);
}

export default function MonthDashboard() {
  // Hooks MUST be called in the same order every render
  const [mounted, setMounted] = useState(false);

  // stable initial values for SSR/first render
  const [cursor, setCursor] = useState<Date>(() => new Date(2026, 1, 1));
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    setMounted(true);
    setCursor(new Date());
    setEvents(loadEvents());
  }, []);

  // Compute values unconditionally (even if we show skeleton)
  const today = useMemo(() => new Date(), [mounted]); // changes after mount
  const monthStart = useMemo(() => startOfMonth(cursor), [cursor]);
  const monthEnd = useMemo(() => startOfMonth(addMonths(cursor, 1)), [cursor]);

  const grid = useMemo(() => {
    const days: Date[] = [];
    const start = new Date(monthStart);
    start.setDate(start.getDate() - start.getDay()); // start on Sunday
    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  }, [monthStart]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of events) {
      const key = isoDay(new Date(e.start));
      map.set(key, [...(map.get(key) ?? []), e]);
    }
    return map;
  }, [events]);

  const todayCount = useMemo(() => {
    const key = isoDay(today);
    return (eventsByDay.get(key) ?? []).length;
  }, [eventsByDay, today]);

  const monthCount = useMemo(() => {
    return events.filter((e) => {
      const d = new Date(e.start);
      return d >= monthStart && d < monthEnd;
    }).length;
  }, [events, monthStart, monthEnd]);

  const upcoming = useMemo(() => {
    const now = new Date();
    return [...events]
      .map((e) => ({ ...e, _d: new Date(e.start) }))
      .filter((e) => e._d >= now)
      .sort((a, b) => a._d.getTime() - b._d.getTime())
      .slice(0, 8);
  }, [events]);

  const weekCount = useMemo(() => {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 7);
    return upcoming.filter((e: any) => e._d >= start && e._d < end).length;
  }, [upcoming]);

  // Skeleton (now safe because hooks were already called)
  if (!mounted) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="os-card p-4">
            <div className="h-7 w-10 rounded bg-white/10" />
            <div className="mt-2 h-4 w-16 rounded bg-white/10" />
          </div>
          <div className="os-card p-4">
            <div className="h-7 w-10 rounded bg-white/10" />
            <div className="mt-2 h-4 w-20 rounded bg-white/10" />
          </div>
          <div className="os-card p-4">
            <div className="h-7 w-10 rounded bg-white/10" />
            <div className="mt-2 h-4 w-14 rounded bg-white/10" />
          </div>
        </div>

        <div className="os-surface p-4">
          <div className="h-6 w-40 rounded bg-white/10" />
          <div className="mt-4 grid grid-cols-7 gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-4 rounded bg-white/10" />
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-2">
            {Array.from({ length: 42 }).map((_, i) => (
              <div
                key={i}
                className="h-12 rounded-2xl border border-white/5 bg-white/[0.02]"
              />
            ))}
          </div>
        </div>

        <div className="os-card p-4">
          <div className="h-4 w-24 rounded bg-white/10" />
          <div className="mt-3 h-16 rounded bg-white/[0.03] border border-white/5" />
        </div>
      </div>
    );
  }

  // Real UI
  return (
    <div className="space-y-4">
      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="os-card p-4">
          <div className="text-2xl font-bold">{todayCount}</div>
          <div className="text-sm os-text-muted">Today</div>
        </div>
        <div className="os-card p-4">
          <div className="text-2xl font-bold">{weekCount}</div>
          <div className="text-sm os-text-muted">This Week</div>
        </div>
        <div className="os-card p-4">
          <div className="text-2xl font-bold">{monthCount}</div>
          <div className="text-sm os-text-muted">Total</div>
        </div>
      </div>

      {/* Month card */}
      <div className="os-surface p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <div className="text-lg font-bold">{monthLabel(cursor)}</div>
            <button
              className="os-chip px-3 py-1 text-xs font-semibold os-text-muted"
              onClick={() => setCursor(new Date())}
            >
              Today
            </button>
          </div>

          <div className="flex gap-2">
            <button className="os-btn p-2" onClick={() => setCursor(addMonths(cursor, -1))}>
              <ChevronLeft size={18} />
            </button>
            <button className="os-btn p-2" onClick={() => setCursor(addMonths(cursor, 1))}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* DOW */}
        <div className="mt-4 grid grid-cols-7 gap-2 text-xs font-semibold os-text-muted">
          {DOW.map((d) => (
            <div key={d} className="text-center">{d}</div>
          ))}
        </div>

        {/* Grid */}
        <div className="mt-2 grid grid-cols-7 gap-2">
          {grid.map((d) => {
            const inMonth = d.getMonth() === cursor.getMonth();
            const isT = isSameDay(d, today);
            const dayEvents = eventsByDay.get(isoDay(d)) ?? [];

            return (
              <button
                key={d.toISOString()}
                className={[
                  "relative rounded-2xl border px-2 py-2 text-center transition",
                  inMonth
                    ? "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                    : "border-white/5 bg-white/[0.02] opacity-60",
                  isT ? "os-accent-bg" : "",
                ].join(" ")}
                title="Day details coming next"
              >
                <div className="text-sm font-bold">{d.getDate()}</div>
                {dayEvents.length > 0 && (
                  <div className="mt-1 flex items-center justify-center gap-1">
                    {dayEvents.slice(0, 3).map((_, i) => (
                      <span key={i} className="h-1.5 w-1.5 rounded-full bg-white/35" />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Coming Up */}
      <div>
        <div className="mb-2 flex items-center gap-2">
          <span className="h-4 w-1 rounded-full os-accent-bg" />
          <div className="text-sm font-bold">Coming Up</div>
        </div>

        <div className="space-y-3">
          {upcoming.length === 0 ? (
            <div className="os-card p-4 text-sm os-text-muted">
              No upcoming events yet.
            </div>
          ) : (
            upcoming.map((e: any) => {
              const d: Date = e._d;
              return (
                <div key={e.id} className="os-card p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 h-10 w-1 rounded-full os-accent-bg" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold">{e.title}</div>
                      <div className="mt-1 text-xs os-text-muted">
                        {d.toLocaleDateString(undefined, {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}
                        {" · "}
                        {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}