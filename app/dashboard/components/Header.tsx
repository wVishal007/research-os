"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Brain, TrendingUp, Sun, Moon, Zap, User, LogOut, PanelLeftClose, PanelLeft } from "lucide-react";

export interface HeaderProps {
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
  testMode: boolean;
  onTestModeToggle: () => void;
  onAnalyticsOpen: () => void;
}

export function Header({
  sidebarOpen,
  onSidebarToggle,
  testMode,
  onTestModeToggle,
  onAnalyticsOpen,
}: HeaderProps) {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  return (
    <header className="border-b border-white/5 bg-background/60 backdrop-blur-xl sticky top-0 z-50 scanline-overlay">
      <div className="container mx-auto px-3 md:px-4 lg:px-6 py-2.5 md:py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <Button variant="ghost" size="icon" onClick={onSidebarToggle} className="mr-1 md:mr-2 hidden md:flex">
              {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
            </Button>
            <div className="relative">
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center animate-logo-pulse">
                <Brain className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-sm md:text-lg font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
                <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  ResearchOS
                </span>
              </h1>
              <div className="flex items-center gap-1.5">
                <span className="status-dot-idle" />
                <p className="text-[10px] md:text-xs text-muted-foreground hidden md:block">Autonomous AI Research</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 md:gap-3">
            <Button variant="ghost" size="icon" onClick={onAnalyticsOpen} title="Analytics" className="w-7 h-7 md:w-9 md:h-9 text-muted-foreground hover:text-cyan-400">
              <TrendingUp className="w-3.5 h-3.5 md:w-4 md:h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="w-7 h-7 md:w-9 md:h-9 text-muted-foreground hover:text-purple-400">
              {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onTestModeToggle}
              className={`text-xs h-7 md:h-9 ${testMode ? "text-emerald-400 neon-glow-green" : "text-muted-foreground"}`}
            >
              <Zap className={`w-3 h-3 md:w-4 md:h-4 mr-1 ${testMode ? "text-emerald-400" : ""}`} />
              <span className="hidden md:inline">Test</span>
            </Button>
            {session ? (
              <div className="flex items-center gap-1.5 md:gap-2">
                {session.user?.image ? (
                  <img src={session.user.image} alt={session.user.name || "User"} className="w-7 h-7 md:w-8 md:h-8 rounded-full ring-1 ring-purple-500/50" />
                ) : (
                  <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center ring-1 ring-purple-500/50">
                    <User className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
                  </div>
                )}
                <Button variant="ghost" size="icon" onClick={async () => { await signOut({ redirect: false }); router.push("/auth/signin"); router.refresh(); }} className="w-7 h-7 md:w-9 md:h-9 text-muted-foreground hover:text-red-400">
                  <LogOut className="w-3.5 h-3.5" />
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
