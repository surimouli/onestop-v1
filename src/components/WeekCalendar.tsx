"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarEvent, Tag, loadEvents, saveEvents, uid } from "@/lib/storage";

const TAGS: Tag[] = ["work", "school", "health", "errands", "social"];

const TAG_META: Record<Tag, { label: string; pill: string; dot: string; soft: string }> = {
  work:   { label: "Work",   pill: "bg-slate-900 text-white",  dot: "bg-slate-900",  soft: "bg-slate-900/10 text-slate-900" },
  school: { label: "School", pill: "bg-blue-600 text-white",   dot: "bg-blue-600",   soft: "bg-blue-600/12 text-blue-800" },
  health: { label: "Health", pill: "bg-emerald-600 text-white",dot: "bg-emerald-600",soft: "bg-emerald-600/12 text-emerald-800" },
  errands:{ label: "Errands",pill: "bg-orange-600 text-white", dot: "bg-orange-600", soft: "bg-orange-600/12 text-orange-800" },
  social: { label: "Social", pill: "bg-pink-600 text-white",   dot: "bg-pink-600",   soft: "bg-pink-600/12 text-pink-800" },
};

function startOfWeekMonday(d: Date) {
  const x = new Date(d);
  const day = x.getDay(); // 0=Sun
  const diff = (day === 0 ? -6 : 1 - day);
  x.setDate(x.getDate() + diff);
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d: Date, days: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function toLocalInputValue(date: Date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
    date.getDate()
  )}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function minutesSinceMidnight(d: Date) {
  return d.getHours() * 60 + d.getMinutes();
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function prettyRange(a: Date, b: Date) {
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  return `${a.toLocaleDateString(undefined, opts)} – ${b.toLocaleDateString(undefined, opts)}`;
}

function timeLabel(hour: number) {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  const ampm = hour < 12 ? "AM" : "PM";
  return `${h} ${ampm}`;
}

type Draft = {
  id: string;
  title: string;
  startLocal: string;
  endLocal: string;
  tag: Tag;
};

export default function WeekCalendar() {
  const [weekAnchor, setWeekAnchor] = useState<Date>(() => new Date());
  const weekStart = useMemo(() => startOfWeekMonday(weekAnchor), [weekAnchor]);
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    setEvents(loadEvents());
  }, []);

  function persist(next: CalendarEvent[]) {
    setEvents(next);
    saveEvents(next);
  }

  function openNewAt(day: Date, hour: number) {
    const start = new Date(day);
    start.setHours(hour, 0, 0, 0);

    const end = new Date(start);
    end.setHours(start.getHours() + 1);

    setDraft({
      id: uid(),
      title: "",
      startLocal: toLocalInputValue(start),
      endLocal: toLocalInputValue(end),
      tag: "work",
    });
    setModalOpen(true);
  }

  function openEdit(ev: CalendarEvent) {
    setDraft({
      id: ev.id,
      title: ev.title,
      startLocal: toLocalInputValue(new Date(ev.start)),
      endLocal: toLocalInputValue(new Date(ev.end)),
      tag: ev.tag,
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setDraft(null);
  }

  function handleSave() {
    if (!draft) return;
    const title = draft.title.trim();
    if (!title) return;

    const start = new Date(draft.startLocal);
    const end = new Date(draft.endLocal);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) return;

    const nextEvent: CalendarEvent = {
      id: draft.id,
      title,
      start: start.toISOString(),
      end: end.toISOString(),
      tag: draft.tag,
    };

    const exists = events.some((e) => e.id === nextEvent.id);
    const next = exists
      ? events.map((e) => (e.id === nextEvent.id ? nextEvent : e))
      : [nextEvent, ...events];

    persist(next);
    closeModal();
  }

  function handleDelete() {
    if (!draft) return;
    const next = events.filter((e) => e.id !== draft.id);
    persist(next);
    closeModal();
  }

  // Visible range: 7am..8pm (14 hours)
  const HOURS = Array.from({ length: 14 }, (_, i) => i + 7);
  const PX_PER_MIN = 1; // 60px per hour
  const GRID_HEIGHT = 14 * 60; // 840px

  const eventsInWeek = useMemo(() => {
    const start = new Date(weekStart);
    const end = addDays(start, 7);
    return events.filter((e) => {
      const s = new Date(e.start);
      return s >= start && s < end;
    });
  }, [events, weekStart]);

  return (
    <div className="os-surface os-soft-ring p-5">
      {/* Top bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/60 px-3 py-1 text-xs font-semibold text-slate-700">
            <span className="h-2 w-2 rounded-full bg-slate-900" />
            Weekly Planner
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            Week View
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {prettyRange(weekStart, days[6])}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setWeekAnchor(addDays(weekAnchor, -7))}
            className="rounded-2xl border border-slate-200 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-white"
          >
            ← Prev
          </button>
          <button
            onClick={() => setWeekAnchor(new Date())}
            className="rounded-2xl border border-slate-200 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-white"
          >
            Today
          </button>
          <button
            onClick={() => setWeekAnchor(addDays(weekAnchor, 7))}
            className="rounded-2xl border border-slate-200 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-white"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Tag chips */}
      <div className="mt-5 flex flex-wrap gap-2">
        {TAGS.map((t) => (
          <span
            key={t}
            className={`inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold ${TAG_META[t].soft}`}
          >
            <span className={`h-2 w-2 rounded-full ${TAG_META[t].dot}`} />
            {TAG_META[t].label}
          </span>
        ))}
      </div>

      {/* Grid */}
      <div className="mt-5 overflow-x-auto">
        <div className="min-w-245">
          {/* Header row */}
          <div className="grid grid-cols-[92px_repeat(7,1fr)] gap-3">
            <div />
            {days.map((d) => {
              const isToday = sameDay(d, new Date());
              return (
                <div key={d.toISOString()} className="px-1">
                  <div
                    className={[
                      "rounded-2xl border px-4 py-3 text-sm font-semibold shadow-sm",
                      isToday
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white/70 text-slate-900",
                    ].join(" ")}
                  >
                    {d.toLocaleDateString(undefined, { weekday: "long" })}
                    <div className={isToday ? "text-white/80" : "text-slate-500"}>
                      {d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Body */}
          <div className="mt-3 grid grid-cols-[92px_repeat(7,1fr)] gap-3">
            {/* Time labels */}
            <div className="relative">
              <div className="h-210">
                {HOURS.map((h, idx) => (
                  <div key={h} className="relative" style={{ height: 60 }}>
                    <div className="absolute -top-2 left-0 text-xs font-semibold text-slate-500">
                      {timeLabel(h)}
                    </div>
                    {idx !== HOURS.length - 1 && (
                      <div className="absolute bottom-0 left-0 right-3 border-b border-slate-200/50" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Day columns */}
            {days.map((day) => {
              const dayEvents = eventsInWeek.filter((e) =>
                sameDay(new Date(e.start), day)
              );

              return (
                <div key={day.toISOString()} className="relative">
                  <div className="h-210 rounded-3xl border border-slate-200 bg-white/70 shadow-sm">
                    {HOURS.map((h) => (
                      <button
                        key={h}
                        onClick={() => openNewAt(day, h)}
                        className="relative w-full border-b border-slate-200/40 text-left transition hover:bg-slate-50/70"
                        style={{ height: 60 }}
                        title={`Add at ${timeLabel(h)}`}
                      >
                        <span className="sr-only">Add event</span>
                      </button>
                    ))}
                  </div>

                  {/* Events */}
                  <div className="pointer-events-none absolute inset-0">
                    {dayEvents.map((ev) => {
                      const s = new Date(ev.start);
                      const e = new Date(ev.end);

                      const startMin = clamp(minutesSinceMidnight(s) - 7 * 60, 0, 14 * 60);
                      const endMin = clamp(minutesSinceMidnight(e) - 7 * 60, 0, 14 * 60);

                      const top = startMin * PX_PER_MIN;
                      const height = Math.max(34, (endMin - startMin) * PX_PER_MIN);

                      return (
                        <div
                          key={ev.id}
                          className="pointer-events-auto absolute left-3 right-3"
                          style={{ top, height }}
                        >
                          <button
                            onClick={() => openEdit(ev)}
                            className={[
                              "group h-full w-full rounded-3xl px-4 py-3 text-left shadow-lg ring-1 ring-black/5 transition",
                              "hover:-translate-y-px hover:shadow-xl",
                              TAG_META[ev.tag].pill,
                            ].join(" ")}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="truncate text-sm font-bold tracking-tight">
                                  {ev.title}
                                </div>
                                <div className="mt-1 text-xs opacity-90">
                                  {s.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} –{" "}
                                  {e.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                                </div>
                              </div>

                              <div className="mt-0.5 rounded-full bg-white/20 px-2 py-1 text-[10px] font-bold uppercase tracking-wide">
                                {TAG_META[ev.tag].label}
                              </div>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Tip: click an hour slot to add. Click an event to edit. (Drag-to-create comes next.)
          </p>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-[28px] bg-white/90 p-6 shadow-2xl ring-1 ring-slate-200 backdrop-blur">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold tracking-tight text-slate-900">
                  {events.some((e) => e.id === draft.id) ? "Edit event" : "New event"}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Keep it simple. You can always refine later.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-2xl px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 grid gap-4">
              <label className="grid gap-1">
                <span className="text-xs font-semibold text-slate-700">Title</span>
                <input
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="Gym, Study session, Work shift..."
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-xs font-semibold text-slate-700">Start</span>
                  <input
                    type="datetime-local"
                    value={draft.startLocal}
                    onChange={(e) => setDraft({ ...draft, startLocal: e.target.value })}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </label>

                <label className="grid gap-1">
                  <span className="text-xs font-semibold text-slate-700">End</span>
                  <input
                    type="datetime-local"
                    value={draft.endLocal}
                    onChange={(e) => setDraft({ ...draft, endLocal: e.target.value })}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
                  />
                </label>
              </div>

              <label className="grid gap-1">
                <span className="text-xs font-semibold text-slate-700">Tag</span>
                <select
                  value={draft.tag}
                  onChange={(e) => setDraft({ ...draft, tag: e.target.value as Tag })}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
                >
                  {TAGS.map((t) => (
                    <option key={t} value={t}>
                      {TAG_META[t].label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                onClick={handleDelete}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Delete
              </button>

              <div className="flex gap-2">
                <button
                  onClick={closeModal}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
                >
                  Save
                </button>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Everything is stored locally for now. Next: Today tasks + agenda sidebar ✨
            </p>
          </div>
        </div>
      )}
    </div>
  );
}