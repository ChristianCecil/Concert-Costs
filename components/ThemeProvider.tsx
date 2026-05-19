"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { toast } from "sonner";

export const DAISY_THEMES = [
  "light",
  "dark",
  "cupcake",
  "forest",
  "synthwave",
  "retro",
] as const;

export type DaisyTheme = (typeof DAISY_THEMES)[number];

export const STORAGE_KEY = "concert-cost-theme";

type ThemeContextValue = {
  theme: DaisyTheme;
  setTheme: (theme: DaisyTheme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<DaisyTheme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as DaisyTheme | null;
    if (stored && DAISY_THEMES.includes(stored)) {
      setThemeState(stored);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme, mounted]);

  const setTheme = useCallback((next: DaisyTheme) => {
    setThemeState(next);
    toast.success(`Theme set to ${next}`, { duration: 2000 });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
