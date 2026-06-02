"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  FileSearch, History, TrendingUp, BookOpen, BarChart3,
  LogOut, LayoutDashboard, Users, Globe, MessageSquare,
} from "lucide-react";

export interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onAnalyticsOpen: () => void;
  open: boolean;
}

export function Sidebar({ activeTab, onTabChange, onAnalyticsOpen, open }: SidebarProps) {
  const { data: session } = useSession();
  const router = useRouter();

  const navItems = [
    { id: "research", icon: FileSearch, label: "Research" },
    { id: "insights", icon: BarChart3, label: "Insights" },
    { id: "community", icon: Users, label: "Community" },
    { id: "papers", icon: BookOpen, label: "Papers" },
    { id: "history", icon: History, label: "History" },
  ];

  const bottomItems = [
    { id: "analytics", icon: TrendingUp, label: "Analytics", action: onAnalyticsOpen },
    { id: "home", icon: LayoutDashboard, label: "Home", href: "/" },
  ];

  const isActive = (id: string) => activeTab === id;

  return (
    <aside
      className={`w-56 lg:w-64 min-h-[calc(100vh-57px)] md:min-h-[calc(100vh-61px)] border-r border-white/5 bg-background/80 backdrop-blur-xl p-2 md:p-3 space-y-1 fixed md:relative z-40 transition-all duration-300 ${
        open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}
    >
      {/* Neon accent line */}
      <div className="absolute top-0 right-0 w-0.5 h-full bg-gradient-to-b from-transparent via-purple-500/30 to-transparent" />

      <div className="space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${
              isActive(item.id)
                ? "bg-violet-500/15 text-violet-300 neon-glow-purple"
                : "hover:bg-white/5 text-muted-foreground hover:text-foreground"
            }`}
          >
            {isActive(item.id) && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-violet-500 rounded-r-full shadow-lg shadow-violet-500/50" />
            )}
            <item.icon className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
              isActive(item.id) ? "scale-110" : "group-hover:scale-105"
            }`} />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="pt-3 mt-3 border-t border-white/5 space-y-1">
        {bottomItems.map((item) => (
          item.href ? (
            <Link key={item.id} href={item.href}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all duration-200 group"
            >
              <item.icon className="w-4 h-4 shrink-0 group-hover:scale-105 transition-transform" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          ) : (
            <button key={item.id} onClick={item.action}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all duration-200 group"
            >
              <item.icon className="w-4 h-4 shrink-0 group-hover:scale-105 transition-transform" />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          )
        ))}
        <button
          onClick={async () => { await signOut({ redirect: false }); router.push("/auth/signin"); router.refresh(); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-all duration-200 group"
        >
          <LogOut className="w-4 h-4 shrink-0 group-hover:scale-105 transition-transform" />
          <span className="text-sm font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
