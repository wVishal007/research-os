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
    <header className="border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
      <div className="container mx-auto px-3 md:px-4 lg:px-6 py-3 md:py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onSidebarToggle}
              className="mr-1 md:mr-2"
            >
              {sidebarOpen ? <PanelLeftClose className="w-4 h-4 md:w-5 md:h-5" /> : <PanelLeft className="w-4 h-4 md:w-5 md:h-5" />}
            </Button>
            <div className="relative hidden sm:block">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                <Brain className="w-4 h-4 md:w-6 md:h-6 text-white" />
              </div>
              <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl blur opacity-30 -z-10 animate-pulse" />
            </div>
            <div>
              <h1 className="text-base md:text-xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                ResearchOS
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">
                Autonomous AI Research
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onAnalyticsOpen}
              title="Analytics"
              className="w-8 h-8 md:w-9 md:h-9"
            >
              <TrendingUp className="w-3.5 h-3.5 md:w-4 md:h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-8 h-8 md:w-9 md:h-9"
            >
              {theme === "dark" ? <Sun className="w-3.5 h-3.5 md:w-4 md:h-4" /> : <Moon className="w-3.5 h-3.5 md:w-4 md:h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onTestModeToggle}
              className={testMode ? "text-green-500" : ""}
            >
              <Zap className={`w-4 h-4 mr-1 ${testMode ? "text-green-500" : ""}`} />
              Test
            </Button>
            {session ? (
              <div className="flex items-center gap-2">
                {session.user?.image ? (
                  <img src={session.user.image} alt={session.user.name || "User"} className="w-8 h-8 rounded-full" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
                <Button variant="ghost" size="icon" onClick={async () => { await signOut({ redirect: false }); router.push("/auth/signin"); router.refresh(); }}>
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}