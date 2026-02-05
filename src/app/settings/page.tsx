"use client";

import AppShell from "@/components/AppShell";
import {
  ACCENTS,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  applySettingsToDOM,
  type Accent,
  type ThemeMode,
  type DefaultView,
} from "@/lib/settings";
import { useEffect, useMemo, useState } from "react";

export default function SettingsPage() {
  const [s, setS] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    const loaded = loadSettings();
    setS(loaded);
  }, []);

  function update(next: typeof s) {
    setS(next);
    saveSettings(next);
    applySettingsToDOM(next);
  }

  const themeButtons: { id: ThemeMode; label: string }[] = [
    { id: "light", label: "Light" },
    { id: "dark", label: "Dark" },
    { id: "system", label: "System" },
  ];

  const viewButtons: { id: DefaultView; label: string }[] = [
    { id: "day", label: "Day" },
    { id: "week", label: "Week" },
    { id: "month", label: "Month" },
  ];

  const accents = useMemo(() => Object.entries(ACCENTS) as [Accent, (typeof ACCENTS)[Accent]][], []);

  return (
    <AppShell active="settings" title="Settings" subtitle="Personalize your experience" showFab={false}>
      <div className="space-y-4">
        <div className="os-card p-4">
          <div className="text-sm font-bold">Appearance</div>
          <div className="mt-1 text-xs os-text-muted">
            Customize how OneStop looks on your device
          </div>

          <div className="mt-4">
            <div className="text-xs font-semibold os-text-muted">THEME MODE</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {themeButtons.map((b) => {
                const on = s.themeMode === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => update({ ...s, themeMode: b.id })}
                    className={[
                      "os-btn px-3 py-3 text-sm font-semibold",
                      on ? "os-btn-accent" : "",
                    ].join(" ")}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <div className="text-xs font-semibold os-text-muted">ACCENT COLOR</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {accents.map(([id, meta]) => {
                const on = s.accent === id;
                return (
                  <button
                    key={id}
                    onClick={() => update({ ...s, accent: id })}
                    className={["os-btn flex items-center gap-3 px-3 py-3 text-sm font-semibold", on ? "os-btn-accent" : ""].join(" ")}
                  >
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ background: `rgb(${meta.rgb})` }}
                    />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="os-card p-4">
          <div className="text-sm font-bold">Categories</div>
          <div className="mt-1 text-xs os-text-muted">
            Organize your events with custom categories
          </div>

          <div className="mt-3 space-y-2">
            {s.categories.map((c) => (
              <div key={c.id} className="os-btn flex items-center justify-between px-3 py-3">
                <div className="flex items-center gap-3">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ background: `rgb(${ACCENTS[c.color].rgb})` }}
                  />
                  <div className="text-sm font-semibold">{c.label}</div>
                </div>
                <div className="text-xs os-text-muted">{c.builtIn ? "Built-in" : "Custom"}</div>
              </div>
            ))}
          </div>

          <button className="mt-3 w-full os-btn px-3 py-3 text-sm font-semibold">
            + Add Custom Category (next)
          </button>
        </div>

        <div className="os-card p-4">
          <div className="text-sm font-bold">Layout</div>
          <div className="mt-1 text-xs os-text-muted">
            Customize your calendar experience
          </div>

          <div className="mt-4">
            <div className="text-xs font-semibold os-text-muted">DEFAULT VIEW</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {viewButtons.map((b) => {
                const on = s.defaultView === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => update({ ...s, defaultView: b.id })}
                    className={["os-btn px-3 py-3 text-sm font-semibold", on ? "os-btn-accent" : ""].join(" ")}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <div className="text-xs font-semibold os-text-muted">WEEK STARTS ON</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["sunday", "monday"] as const).map((d) => {
                const on = s.weekStartsOn === d;
                return (
                  <button
                    key={d}
                    onClick={() => update({ ...s, weekStartsOn: d })}
                    className={["os-btn px-3 py-3 text-sm font-semibold", on ? "os-btn-accent" : ""].join(" ")}
                  >
                    {d[0].toUpperCase() + d.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <ToggleRow
              title="Show Week Numbers"
              subtitle="Display week numbers in calendar"
              value={s.showWeekNumbers}
              onChange={(v) => update({ ...s, showWeekNumbers: v })}
            />
            <ToggleRow
              title="Compact Mode"
              subtitle="Show more content in less space"
              value={s.compactMode}
              onChange={(v) => update({ ...s, compactMode: v })}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function ToggleRow({
  title,
  subtitle,
  value,
  onChange,
}: {
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="os-btn flex items-center justify-between px-3 py-3">
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs os-text-muted">{subtitle}</div>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={[
          "h-6 w-11 rounded-full border transition relative",
          value ? "os-accent-bg" : "border-white/15 bg-white/5",
        ].join(" ")}
        aria-label={title}
      >
        <span
          className={[
            "absolute top-1 h-4 w-4 rounded-full bg-white transition",
            value ? "left-6" : "left-1",
          ].join(" ")}
        />
      </button>
    </div>
  );
}