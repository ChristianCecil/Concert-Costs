"use client";

import { Palette } from "lucide-react";
import { DAISY_THEMES, useTheme, type DaisyTheme } from "@/components/ThemeProvider";

export function ThemeSelector({ className = "" }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <label className={`form-control w-full max-w-xs ${className}`}>
      <div className="label py-0 min-h-0">
        <span className="label-text flex items-center gap-1.5 text-xs">
          <Palette className="h-3.5 w-3.5" aria-hidden />
          Theme
        </span>
      </div>
      <select
        className="select select-bordered select-sm w-full capitalize focus-ring min-h-11"
        value={theme}
        onChange={(e) => setTheme(e.target.value as DaisyTheme)}
        aria-label="Choose app theme"
      >
        {DAISY_THEMES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
