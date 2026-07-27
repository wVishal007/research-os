"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

type ThemePreset = "professional" | "cyberpunk";

interface ThemePresetContextValue {
  preset: ThemePreset;
  setPreset: (preset: ThemePreset) => void;
  togglePreset: () => void;
}

const ThemePresetContext = React.createContext<ThemePresetContextValue | undefined>(undefined);

export function useThemePreset() {
  const context = React.useContext(ThemePresetContext);
  if (!context) {
    throw new Error("useThemePreset must be used within ThemeProvider");
  }
  return context;
}

function getInitialPreset(): ThemePreset {
  if (typeof window === "undefined") return "professional";
  const stored = localStorage.getItem("theme-preset");
  if (stored === "professional" || stored === "cyberpunk") return stored;
  return "professional";
}

export function ThemeProvider({ children, ...props }: React.ComponentProps<typeof NextThemesProvider>) {
  const [preset, setPresetState] = React.useState<ThemePreset>(getInitialPreset);

  React.useEffect(() => {
    document.documentElement.setAttribute("data-theme-preset", preset);
    localStorage.setItem("theme-preset", preset);
  }, [preset]);

  React.useEffect(() => {
    document.documentElement.setAttribute("data-theme-preset", preset);
  }, []);

  const setPreset = React.useCallback((newPreset: ThemePreset) => {
    setPresetState(newPreset);
  }, []);

  const togglePreset = React.useCallback(() => {
    setPresetState((current) => (current === "professional" ? "cyberpunk" : "professional"));
  }, []);

  return (
    <ThemePresetContext.Provider value={{ preset, setPreset, togglePreset }}>
      <NextThemesProvider {...props}>{children}</NextThemesProvider>
    </ThemePresetContext.Provider>
  );
}