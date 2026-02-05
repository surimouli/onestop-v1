export type ThemeMode = "system" | "dark" | "light";

export type Accent =
  | "sage"
  | "ocean"
  | "sunset"
  | "lavender"
  | "rose"
  | "amber";

export type Category = {
  id: string;          // stable id
  label: string;       // user visible
  color: Accent;       // maps to accent palette
  builtIn?: boolean;
};

export type DefaultView = "day" | "week" | "month";

export type AppSettings = {
  themeMode: ThemeMode;
  accent: Accent;

  categories: Category[];

  defaultView: DefaultView;
  weekStartsOn: "sunday" | "monday";
  showWeekNumbers: boolean;
  compactMode: boolean;
};

const KEY = "onestop.settings.v1";

export const ACCENTS: Record<Accent, { label: string; rgb: string }> = {
  sage: { label: "Sage Green", rgb: "100 140 120" },
  ocean: { label: "Ocean Blue", rgb: "70 140 200" },
  sunset: { label: "Sunset Orange", rgb: "210 115 80" },
  lavender: { label: "Lavender", rgb: "160 120 220" },
  rose: { label: "Rose Pink", rgb: "220 95 140" },
  amber: { label: "Amber", rgb: "210 160 85" },
};

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: "system",
  accent: "sage",
  categories: [
    { id: "work", label: "Work", color: "ocean", builtIn: true },
    { id: "personal", label: "Personal", color: "sage", builtIn: true },
    { id: "health", label: "Health", color: "rose", builtIn: true },
    { id: "social", label: "Social", color: "amber", builtIn: true },
    { id: "other", label: "Other", color: "lavender", builtIn: true },
  ],
  defaultView: "month",
  weekStartsOn: "monday",
  showWeekNumbers: false,
  compactMode: false,
};

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(KEY);
    return raw
      ? ({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as AppSettings)
      : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: AppSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function resolveThemeMode(mode: ThemeMode) {
  if (mode === "dark" || mode === "light") return mode;
  if (typeof window === "undefined") return "dark";
  return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches
    ? "dark"
    : "light";
}

export function applySettingsToDOM(s: AppSettings) {
  if (typeof document === "undefined") return;

  const theme = resolveThemeMode(s.themeMode);
  document.documentElement.setAttribute("data-theme", theme);

  // Accent
  const accentRGB = ACCENTS[s.accent]?.rgb ?? ACCENTS.sage.rgb;
  document.documentElement.style.setProperty("--accent", accentRGB);
}