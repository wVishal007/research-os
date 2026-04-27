"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { 
  Brain, 
  Sparkles, 
  FileText, 
  BarChart3, 
  Clock, 
  Loader2,
  CheckCircle2, 
  AlertCircle, 
  Save,
  Download,
  Trash2,
  RefreshCw,
  Zap,
  BookOpen,
  Target,
  Layers,
  Database,
  GitBranch,
  Shield,
  Lightbulb,
  FileCheck,
  Eye,
  ArrowRight,
  Moon,
  Sun,
  History,
  LogOut,
  User,
  TrendingUp,
  Calendar,
  LayoutDashboard,
  FileSearch,
  PanelLeftClose,
  PanelLeft,
  Scale,
  ChevronRight,
  Search,
  Home,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToastContainer, toast } from "@/components/Toast";

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
  showAnalytics: boolean;
  onAnalyticsToggle: () => void;
  onAnalyticsLoad: () => void;
  session: any;
  theme: string;
  onThemeToggle: () => void;
  testMode: boolean;
  onTestModeToggle: () => void;
}

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ElementType;
  href?: string;
  action?: () => void;
}

interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

export function DashboardLayout({
  children,
  activeTab,
  onTabChange,
  sidebarOpen,
  onSidebarToggle,
  showAnalytics,
  onAnalyticsToggle,
  onAnalyticsLoad,
  session,
  theme,
  onThemeToggle,
  testMode,
  onTestModeToggle,
}: DashboardLayoutProps) {
  const router = useRouter();
  const sidebarSections: SidebarSection[] = [
    {
      title: "Research",
      items: [
        { id: "research", label: "New Research", icon: FileSearch },
        { id: "history", label: "History", icon: History },
      ],
    },
    {
      title: "Explore",
      items: [
        { id: "analytics", label: "Analytics", icon: TrendingUp },
        { id: "papers", label: "Papers", icon: BookOpen },
        { id: "insights", label: "Data Insights", icon: BarChart3 },
      ],
    },
    {
      title: "Account",
      items: [
        { id: "home", label: "Home", icon: Home, href: "/" },
        { id: "logout", label: "Logout", icon: LogOut, action: async () => { await signOut({ redirect: false }); router.push("/auth/signin"); router.refresh(); } },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <ToastContainer />
      
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 h-14 border-b border-[var(--border)] bg-[var(--card)]/80 backdrop-blur-md">
        <div className="flex items-center justify-between h-full px-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onSidebarToggle}
              className="w-9 h-9"
            >
              {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
            </Button>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <span className="hidden sm:block font-semibold tracking-tight">ResearchOS</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onAnalyticsToggle}
              className="w-9 h-9"
              title="Analytics"
            >
              <TrendingUp className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onThemeToggle}
              className="w-9 h-9"
              title="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onTestModeToggle}
              className={`hidden sm:flex ${testMode ? "text-green-500" : ""}`}
            >
              <Zap className={`w-4 h-4 mr-1 ${testMode ? "text-green-500" : ""}`} />
              <span className="hidden lg:inline">Test</span>
            </Button>
            {session ? (
              <div className="flex items-center gap-2">
                {session.user?.image ? (
                  <img src={session.user.image} alt={session.user.name || "User"} className="w-8 h-8 rounded-full" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ) : (
              <Link href="/auth/signin">
                <Button variant="premium" size="sm">Sign In</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-14 left-0 bottom-0 w-64 z-40 bg-[var(--card)] border-r border-[var(--border)] overflow-y-auto"
          >
            <nav className="p-4 space-y-6">
              {sidebarSections.map((section) => (
                <div key={section.title} className="space-y-2">
                  <h3 className="text-[10px] font-semibold uppercase tracking-widest text-[var(--muted-foreground)] px-3">
                    {section.title}
                  </h3>
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      
                      if (item.href) {
                        return (
                          <Link
                            key={item.id}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                              isActive
                                ? "bg-violet-500/15 text-violet-400 border-l-2 border-violet-500"
                                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            <span className="text-sm font-medium">{item.label}</span>
                          </Link>
                        );
                      }
                      
                      if (item.action) {
                        return (
                          <motion.button
                            key={item.id}
                            onClick={item.action}
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.98 }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]`}
                          >
                            <Icon className="w-4 h-4" />
                            <span className="text-sm font-medium">{item.label}</span>
                          </motion.button>
                        );
                      }
                      
                      return (
                        <motion.button
                          key={item.id}
                          onClick={() => {
                            if (item.id === "analytics") {
                              onAnalyticsToggle();
                              onAnalyticsLoad();
                            } else {
                              onTabChange(item.id);
                            }
                          }}
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.98 }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                            isActive
                              ? "bg-violet-500/15 text-violet-400 border-l-2 border-violet-500"
                              : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="text-sm font-medium">{item.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main 
        className={`pt-14 min-h-screen transition-all duration-300 ${
          sidebarOpen ? "pl-64" : "pl-0"
        }`}
      >
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}