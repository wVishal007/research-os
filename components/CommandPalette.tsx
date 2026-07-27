"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, FileSearch, BarChart3, Users, BookOpen, History, Globe,
  MessageSquare, UserPlus, ArrowRight, Command, CornerDownLeft,
  Zap, TrendingUp, Settings, LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface CommandAction {
  id: string;
  label: string;
  description?: string;
  icon: React.ComponentType<any>;
  group: "navigation" | "actions" | "recent";
  shortcut?: string;
  onClick: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tabId: string) => void;
  onNewResearch?: () => void;
  history?: any[];
  onLoadHistory?: (id: string) => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onNewResearch,
  history = [],
  onLoadHistory,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const navItems: CommandAction[] = [
    { id: "nav-research", label: "Research", description: "Start a new research query", icon: FileSearch, group: "navigation", onClick: () => { onNavigate("research"); onClose(); } },
    { id: "nav-insights", label: "Insights", description: "CSV data analysis", icon: BarChart3, group: "navigation", onClick: () => { onNavigate("insights"); onClose(); } },
    { id: "nav-community", label: "Community", description: "Browse posts and discussions", icon: Users, group: "navigation", onClick: () => { onNavigate("community"); onClose(); } },
    { id: "nav-discover", label: "Discover People", description: "Find and follow researchers", icon: UserPlus, group: "navigation", onClick: () => { onNavigate("discover"); onClose(); } },
    { id: "nav-papers", label: "Academic Papers", description: "Search research papers", icon: BookOpen, group: "navigation", onClick: () => { onNavigate("papers"); onClose(); } },
    { id: "nav-history", label: "Research History", description: "View past research", icon: History, group: "navigation", onClick: () => { onNavigate("history"); onClose(); } },
    { id: "nav-published", label: "Published", description: "Browse published research", icon: Globe, group: "navigation", onClick: () => { onNavigate("published"); onClose(); } },
    { id: "nav-pdf-chat", label: "PDF Chat", description: "Chat with your documents", icon: MessageSquare, group: "navigation", onClick: () => { onNavigate("pdf-chat"); onClose(); } },
    { id: "nav-scraper", label: "Web Scraper", description: "Scrape web content", icon: Globe, group: "navigation", onClick: () => { onNavigate("scraper"); onClose(); } },
  ];

  const actionItems: CommandAction[] = [
    { id: "action-new-research", label: "New Research", description: "Start a fresh research query", icon: Zap, group: "actions", shortcut: "N", onClick: () => { onNavigate("research"); onNewResearch?.(); onClose(); } },
    { id: "action-analytics", label: "View Analytics", description: "Research analytics dashboard", icon: TrendingUp, group: "actions", onClick: () => { onNavigate("history"); onClose(); } },
    { id: "action-settings", label: "Settings", description: "Manage your preferences", icon: Settings, group: "actions", onClick: () => { router.push("/dashboard/settings"); onClose(); } },
    { id: "action-profile", label: "Profile", description: "View and edit your profile", icon: Users, group: "actions", onClick: () => { router.push("/dashboard/profile"); onClose(); } },
    { id: "action-home", label: "Home", description: "Go to landing page", icon: ArrowRight, group: "actions", onClick: () => { router.push("/"); onClose(); } },
  ];

  const recentItems: CommandAction[] = useMemo(() => {
    return history.slice(0, 5).map((item, i) => ({
      id: `recent-${item.id || i}`,
      label: item.query || "Untitled Research",
      description: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : undefined,
      icon: History,
      group: "recent" as const,
      onClick: () => { onLoadHistory?.(item.id || item._id); onClose(); },
    }));
  }, [history, onLoadHistory, onClose]);

  const allItems = useMemo(() => [...navItems, ...actionItems, ...recentItems], [navItems, actionItems, recentItems]);

  const filtered = useMemo(() => {
    if (!query.trim()) return allItems;
    const q = query.toLowerCase();
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    );
  }, [query, allItems]);

  const groups = useMemo(() => {
    const g: Record<string, CommandAction[]> = {};
    for (const item of filtered) {
      const key = item.group;
      if (!g[key]) g[key] = [];
      g[key].push(item);
    }
    return g;
  }, [filtered]);

  const flatList = useMemo(() => filtered, [filtered]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const el = listRef.current?.children[selectedIndex] as HTMLElement | null;
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((i) => (i + 1) % flatList.length);
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((i) => (i - 1 + flatList.length) % flatList.length);
          break;
        case "Enter":
          e.preventDefault();
          flatList[selectedIndex]?.onClick();
          break;
        case "Escape":
          onClose();
          break;
      }
    },
    [flatList, selectedIndex, onClose]
  );

  const groupLabel: Record<string, string> = {
    navigation: "Navigate",
    actions: "Actions",
    recent: "Recent Research",
  };

  let globalIdx = -1;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="fixed inset-x-0 top-[15vh] z-[101] mx-auto w-full max-w-lg px-4"
          >
            <div className="rounded-xl border border-white/10 bg-background/95 backdrop-blur-xl shadow-2xl overflow-hidden">
              {/* Search Input */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
                <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Type a command or search..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] text-muted-foreground bg-white/5 border border-white/10 rounded">
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div ref={listRef} className="max-h-[50vh] overflow-y-auto p-1.5 scrollbar-hide">
                {flatList.length === 0 && (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    No results found for &ldquo;{query}&rdquo;
                  </div>
                )}

                {Object.entries(groups).map(([group, items]) => (
                  <div key={group} className="mb-1">
                    <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                      {groupLabel[group] || group}
                    </div>
                    {items.map((item) => {
                      globalIdx++;
                      const idx = globalIdx;
                      const Icon = item.icon;
                      const isSelected = idx === selectedIndex;
                      return (
                        <button
                          key={item.id}
                          onClick={item.onClick}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                            isSelected
                              ? "bg-violet-500/10 text-foreground"
                              : "text-muted-foreground hover:bg-white/5"
                          }`}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-violet-400" : ""}`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm truncate">{item.label}</p>
                            {item.description && (
                              <p className="text-[11px] text-muted-foreground truncate">{item.description}</p>
                            )}
                          </div>
                          {item.shortcut && (
                            <kbd className="text-[10px] text-muted-foreground bg-white/5 border border-white/10 px-1.5 py-0.5 rounded">
                              {item.shortcut}
                            </kbd>
                          )}
                          {isSelected && (
                            <CornerDownLeft className="w-3 h-3 text-violet-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-4 py-2 border-t border-white/5 text-[10px] text-muted-foreground">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <kbd className="bg-white/5 border border-white/10 px-1 py-0.5 rounded">↑↓</kbd>
                    navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="bg-white/5 border border-white/10 px-1 py-0.5 rounded">↵</kbd>
                    select
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <Command className="w-2.5 h-2.5" />
                  K
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
