"use client";

import { useThemePreset } from "@/components/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Sparkles, Shield } from "lucide-react";

export function ThemePresetToggle() {
  const { preset, setPreset } = useThemePreset();

  return (
    <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
      <Button
        variant={preset === "professional" ? "default" : "ghost"}
        size="sm"
        onClick={() => setPreset("professional")}
        className="h-7 px-2 text-xs"
      >
        <Shield className="w-3 h-3 mr-1" />
        Professional
      </Button>
      <Button
        variant={preset === "cyberpunk" ? "default" : "ghost"}
        size="sm"
        onClick={() => setPreset("cyberpunk")}
        className="h-7 px-2 text-xs"
      >
        <Sparkles className="w-3 h-3 mr-1" />
        Cyberpunk
      </Button>
    </div>
  );
}
