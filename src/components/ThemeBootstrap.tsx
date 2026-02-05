"use client";

import { useEffect } from "react";
import { applySettingsToDOM, loadSettings } from "@/lib/settings";

export default function ThemeBootstrap() {
  useEffect(() => {
    const s = loadSettings();
    applySettingsToDOM(s);
  }, []);
  return null;
}