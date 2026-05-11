"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { 
  FileSearch, 
  History, 
  TrendingUp, 
  BookOpen, 
  BarChart3, 
  LogOut,
  LayoutDashboard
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
    { id: 'research', icon: FileSearch, label: 'Research' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'analytics', icon: TrendingUp, label: 'Analytics', action: onAnalyticsOpen },
    { id: 'papers', icon: BookOpen, label: 'Papers' },
    { id: 'insights', icon: BarChart3, label: 'Insights' },
  ];

  return (
    <aside className={`w-48 md:w-56 lg:w-64 min-h-[calc(100vh-57px)] md:min-h-[calc(100vh-73px)] border-r border-[var(--border)] bg-[var(--card)] backdrop-blur-sm p-2 md:p-4 space-y-1 md:space-y-2 fixed md:relative z-40 ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} transition-transform`}>
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => item.action ? item.action() : onTabChange(item.id)}
          className={`w-full flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg transition-colors ${
            activeTab === item.id
              ? "bg-violet-500/20 text-violet-400"
              : "hover:bg-white/5 text-muted-foreground"
          }`}
        >
          <item.icon className="w-4 h-4 md:w-5 md:h-5" />
          <span className="text-sm">{item.label}</span>
        </button>
      ))}
      <div className="pt-2 md:pt-4 border-t border-white/5">
        <Link 
          href="/"
          className="w-full flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg hover:bg-white/5 text-muted-foreground transition-colors"
        >
          <LayoutDashboard className="w-4 h-4 md:w-5 md:h-5" />
          <span className="text-sm">Home</span>
        </Link>
        <button
          onClick={async () => { await signOut({ redirect: false }); router.push("/auth/signin"); router.refresh(); }}
          className="w-full flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg hover:bg-white/5 text-muted-foreground transition-colors"
        >
          <LogOut className="w-4 h-4 md:w-5 md:h-5" />
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </aside>
  );
}