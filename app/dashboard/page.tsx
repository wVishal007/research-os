"use client";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

import { useEffect, useState, useRef, useCallback } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import dynamicLoader from "next/dynamic";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import {
  Brain, Loader2, AlertCircle, Zap, History, TrendingUp, LogOut,
  User, FileSearch, BookOpen, BarChart3, Database, Users, Globe,
  UserPlus, MessageSquare, Settings, Home, Search, Sparkles, Command,
  ArrowRightLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/Toast";
import { FollowButton } from "@/components/FollowButton";
import { ResearchDepth } from "@/lib/types/dashboard";
import type { ResearchTemplate } from "@/lib/templates";
import { applyTemplateToQuery } from "@/lib/templates";

import { useDashboardState } from "./hooks/useDashboardState";
import { StatsSection } from "./components/StatsSection";
import { TrustSection } from "./components/TrustSection";
import { SavedQueriesSection } from "./components/SavedQueriesSection";
import { HistoryList } from "./components/HistoryList";
import { ProgressTab } from "./sections/ProgressTab";
import { useTypewriter } from "./hooks/useTypewriter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const SIDEBAR_TABS = [
  { id: "research", icon: FileSearch, label: "Research", shortLabel: "Research" },
  { id: "insights", icon: BarChart3, label: "Insights", shortLabel: "Insights" },
  { id: "community", icon: Users, label: "Community", shortLabel: "Community" },
  { id: "discover", icon: UserPlus, label: "Discover", shortLabel: "Discover" },
  { id: "papers", icon: BookOpen, label: "Papers", shortLabel: "Papers" },
  { id: "history", icon: History, label: "History", shortLabel: "History" },
  { id: "published", icon: Globe, label: "Published", shortLabel: "Pub." },
  { id: "pdf-chat", icon: MessageSquare, label: "PDF Chat", shortLabel: "Chat" },
  { id: "scraper", icon: Globe, label: "Web Scraper", shortLabel: "Scraper" },
];

const BOTTOM_NAV_TABS = SIDEBAR_TABS.filter(t =>
  ["research", "insights", "community", "papers", "history"].includes(t.id)
);

const DynamicLoader = () => (
  <div className="flex items-center justify-center py-8">
    <div className="w-8 h-8 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
  </div>
);

const GraphSection = dynamicLoader(() => import("./components/GraphSection").then((m) => m.GraphSection), { ssr: false, loading: DynamicLoader });
const InsightsTab = dynamicLoader(() => import("./components/InsightsTab").then((m) => m.InsightsTab), { ssr: false, loading: DynamicLoader });
const ReportTab = dynamicLoader(() => import("./sections/ReportTab").then((m) => m.ReportTab), { ssr: false, loading: DynamicLoader });
const SourcesTab = dynamicLoader(() => import("./sections/SourcesTab").then((m) => m.SourcesTab), { ssr: false, loading: DynamicLoader });
const DissertationTab = dynamicLoader(() => import("./sections/DissertationTab").then((m) => m.DissertationTab), { ssr: false, loading: DynamicLoader });
const SynopsisTab = dynamicLoader(() => import("./sections/SynopsisTab").then((m) => m.SynopsisTab), { ssr: false, loading: DynamicLoader });
const FullReportDialog = dynamicLoader(() => import("@/components/FullReportDialog").then((m) => m.FullReportDialog), { ssr: false });
const ThinkingLog = dynamicLoader(() => import("@/components/ThinkingLog").then((m) => m.ThinkingLog), { ssr: false, loading: DynamicLoader });
const ResearchProgress = dynamicLoader(() => import("@/components/ResearchProgress"), { ssr: false });
const PaperFinder = dynamicLoader(() => import("@/components/dashboard/PaperFinder").then((m) => m.PaperFinder), { ssr: false });
const DebateMode = dynamicLoader(() => import("./components/DebateMode"), { ssr: false });
const CommunitySection = dynamicLoader(() => import("./components/CommunitySection").then((m) => m.CommunitySection), { ssr: false });
const PdfChatSection = dynamicLoader(() => import("@/components/PdfChatSection").then((m) => m.PdfChatSection), { ssr: false });
const WebScraper = dynamicLoader(() => import("@/components/WebScraper").then((m) => m.WebScraper), { ssr: false });
const HistoryDrawer = dynamicLoader(() => import("./components/HistoryDrawer").then((m) => m.HistoryDrawer), { ssr: false });
const CommandPalette = dynamicLoader(() => import("@/components/CommandPalette").then((m) => m.CommandPalette), { ssr: false });
const NotificationCenter = dynamicLoader(() => import("@/components/NotificationCenter").then((m) => m.NotificationCenter), { ssr: false });
const ResearchComparison = dynamicLoader(() => import("@/components/ResearchComparison").then((m) => m.ResearchComparison), { ssr: false });
const ResearchTemplates = dynamicLoader(() => import("@/components/ResearchTemplates").then((m) => m.ResearchTemplates), { ssr: false });

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tabValue, setTabValue] = useState("report");
  const [activeSideTab, setActiveSideTab] = useState("research");
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [cmdPaletteOpen, setCmdPaletteOpen] = useState(false);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [comparisonResults, setComparisonResults] = useState<any[]>([]);
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [followUpParentId, setFollowUpParentId] = useState("");
  const [followUpParentQuery, setFollowUpParentQuery] = useState("");
  const [followUpParentScore, setFollowUpParentScore] = useState(0);
  const [followUpQuery, setFollowUpQuery] = useState("");
  const [followUpDepth, setFollowUpDepth] = useState<ResearchDepth>("medium");
  const tabsListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = tabsListRef.current?.querySelector('[data-state="active"]') as HTMLElement | null;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [tabValue]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const {
    query, setQuery,
    depth, setDepth,
    isLoading, currentStatus, progress,
    result: activeResult, displayedResult,
    error,
    sourcesCount, stageMessage, stageDetail,
    stageHistory,
    liveGraphData,
    testMode, setTestMode,
    validationError, activeTemplate, handleStartResearch, submitFollowUp,
    loadHistory, loadSavedQueries, loadAnalytics,
    handleLoadHistory, resetResearch,
    history, savedQueries
  } = useDashboardState();

  const result = displayedResult || activeResult;

  const { displayed: heroTitle } = useTypewriter("Ready to Research", { speed: 35, enabled: !isLoading && !result });
  const { displayed: heroSubtitle, isTyping: subtitleTyping } = useTypewriter(
    "Enter your research query to start the autonomous AI research process.",
    { speed: 15, enabled: !isLoading && !result }
  );

  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.push("/auth/signin"); return; }
    const sUser = session.user as any;
    if (sUser?.faceIdEnabled && !sUser?.faceVerified) { router.push("/auth/face-verify"); }
  }, [session, status, router]);

  useEffect(() => {
    loadSavedQueries();
    if (session) { loadAnalytics(); loadHistory(); }
  }, [session, loadSavedQueries, loadAnalytics, loadHistory]);

  const handleTemplateSelect = (template: ResearchTemplate, queryText: string, templateDepth: ResearchDepth) => {
    setQuery(queryText);
    setDepth(templateDepth);
    setTimeout(() => handleStartResearch(template), 50);
  };

  const handleDeleteQuery = useCallback(async (id: string) => {
    try { await fetch(`/api/research/queries/${id}`, { method: "DELETE" }); loadSavedQueries(); }
    catch (err) { console.error("Delete error:", err); }
  }, [loadSavedQueries]);

  const handleSaveQuery = useCallback(async () => {
    if (!result?.report) return;
    try {
      await fetch("/api/research/queries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: result.query,
          title: result.report.title || result.query,
          preview: result.report.executiveSummary || "",
          confidenceScore: result.confidenceScore || 0,
        }),
      });
      loadSavedQueries();
    } catch (err) { console.error("Save query error:", err); }
  }, [result, loadSavedQueries]);

  const handleNewResearch = () => {
    resetResearch();
    setTabValue("report");
    setFollowUpOpen(false);
    setFollowUpParentId("");
    setFollowUpParentQuery("");
    setFollowUpParentScore(0);
    setFollowUpQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const exportMarkdown = () => {
    if (!result?.report) return;
    const blob = new Blob([result.report.markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `research-${Date.now()}.md`; a.click();
    URL.revokeObjectURL(url);
  };

  const fetchReportData = async () => {
    if (!result) return null;
    try {
      const response = await fetch("/api/report", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query, report: result.report, dissertation: result.dissertation,
          synopsis: result.synopsis, confidenceScore: result.confidenceScore,
          sources: result.sources, executionTime: result.executionTime
        }),
      });
      return await response.json();
    } catch (err) { console.error("Report error:", err); return null; }
  };

  const openFullReport = () => setReportDialogOpen(true);

  const openComparison = async () => {
    try {
      const res = await fetch("/api/research/history?limit=20");
      const data = await res.json();
      if (data.success && data.results?.length >= 2) {
        setComparisonResults(data.results);
        setComparisonOpen(true);
      }
    } catch {}
  };

  const downloadPdf = async () => {
    const data = await fetchReportData();
    if (data?.success) window.open(URL.createObjectURL(new Blob([data.pdfHtml], { type: "text/html" })), "_blank");
  };

  const viewHtmlReport = async () => {
    const data = await fetchReportData();
    if (data?.success) window.open(URL.createObjectURL(new Blob([data.html], { type: "text/html" })), "_blank");
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
          <Brain className="w-5 h-5 text-violet-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-white/5 bg-background/60 backdrop-blur-xl sticky top-0 z-50 scanline-overlay">
        <div className="container mx-auto px-3 md:px-4 lg:px-6 py-2.5 md:py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-3">
              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)} className="mr-1 md:mr-2">
                <FileSearch className="w-4 h-4" />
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
              <button
                onClick={() => setCmdPaletteOpen(true)}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-xs text-muted-foreground bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
              >
                <Command className="w-3 h-3" />
                <span>Search</span>
                <kbd className="text-[10px] bg-white/5 border border-white/10 px-1 py-0.5 rounded ml-2">⌘K</kbd>
              </button>
              <Button variant="ghost" size="icon" onClick={() => setHistoryDrawerOpen(true)} title="History" className="w-7 h-7 md:w-9 md:h-9 text-muted-foreground hover:text-cyan-400 md:hidden">
                <History className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => { setActiveSideTab("history"); loadAnalytics(); }} title="Analytics" className="w-7 h-7 md:w-9 md:h-9 text-muted-foreground hover:text-cyan-400">
                <TrendingUp className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={openComparison} title="Compare Research" className="w-7 h-7 md:w-9 md:h-9 text-muted-foreground hover:text-cyan-400">
                <ArrowRightLeft className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setTestMode(!testMode)}
                className={`text-xs h-7 md:h-9 ${testMode ? "text-emerald-400 neon-glow-green" : "text-muted-foreground"}`}>
                <Zap className={`w-3 h-3 md:w-4 md:h-4 mr-1 ${testMode ? "text-emerald-400" : ""}`} />
                <span className="hidden md:inline">Test</span>
              </Button>
              <NotificationCenter />
              {session ? (
                <div className="relative flex items-center gap-1.5 md:gap-2">
                  <button onClick={() => setMenuOpen(!menuOpen)} className="focus:outline-none">
                    {session.user?.image ? (
                      <Image src={session.user.image} alt="Profile" width={32} height={32} className="w-7 h-7 md:w-8 md:h-8 rounded-full ring-1 ring-purple-500/50 hover:ring-2 transition-all" />
                    ) : (
                      <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center ring-1 ring-purple-500/50">
                        <User className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
                      </div>
                    )}
                  </button>
                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                      <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-white/10 bg-background/95 backdrop-blur-xl shadow-xl z-50 py-1">
                        <Link href="/dashboard/profile" onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent transition-colors">
                          <User className="w-4 h-4" /> Profile
                        </Link>
                        <Link href="/dashboard/settings" onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent transition-colors">
                          <Settings className="w-4 h-4" /> Settings
                        </Link>
                        <hr className="border-white/10 my-1" />
                        <button onClick={async () => { setMenuOpen(false); await signOut({ redirect: false }); router.push("/auth/signin"); router.refresh(); }}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-accent transition-colors w-full text-left">
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <Link href="/auth/signin"><Button variant="premium" size="sm">Sign In</Button></Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative pb-16 md:pb-0">
        {/* Desktop Sidebar */}
        {sidebarOpen && (
          <>
            <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
            <aside className="fixed md:absolute inset-y-0 left-0 z-40 w-56 md:w-60 min-h-[calc(100vh-61px)] border-r border-white/5 bg-background/80 backdrop-blur-xl p-3 space-y-1 overflow-y-auto">
              <div className="absolute top-0 right-0 w-0.5 h-full bg-gradient-to-b from-transparent via-purple-500/30 to-transparent" />
              <div className="flex justify-between items-center mb-2 md:hidden">
                <span className="text-sm font-medium text-cyan-400" style={{ fontFamily: "var(--font-orbitron)" }}>Nav</span>
                <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)} className="text-muted-foreground">✕</Button>
              </div>
              {SIDEBAR_TABS.map(tab => (
                <button key={tab.id} onClick={() => { setActiveSideTab(tab.id); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-left relative ${
                    activeSideTab === tab.id
                      ? "bg-violet-500/15 text-violet-300 neon-glow-purple"
                      : "hover:bg-white/5 text-muted-foreground hover:text-foreground"
                  }`}>
                  {activeSideTab === tab.id && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-violet-500 rounded-r-full shadow-lg shadow-violet-500/50" />
                  )}
                  <tab.icon className="w-4 h-4 shrink-0" />
                  <span className="text-sm">{tab.label}</span>
                </button>
              ))}
            </aside>
          </>
        )}

        {/* Main Content */}
        <main className="flex-1 w-full min-w-0">
          <div className="container mx-auto px-3 sm:px-4 md:px-4 lg:px-6 py-3 md:py-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-6">
              {/* Left Panel - Desktop */}
              <div className="hidden lg:block lg:col-span-4 xl:col-span-3 space-y-3">
                {activeSideTab === "research" && (
                  <>
                    {/* Search Card */}
                    <div className="neon-card rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-2 text-sm" style={{ fontFamily: "var(--font-orbitron)" }}>
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                        <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent font-semibold">
                          Neural Query
                        </span>
                      </div>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Ask anything..."
                          value={query}
                          onChange={e => setQuery(e.target.value)}
                          onKeyDown={e => e.key === "Enter" && handleStartResearch()}
                          className="neon-input pl-9"
                          disabled={isLoading}
                        />
                      </div>
                      {validationError && <p className="text-xs text-red-400">{validationError}</p>}
                      <div className="flex items-center justify-between">
                        <Select value={depth} onValueChange={v => setDepth(v as ResearchDepth)}>
                          <SelectTrigger className="w-[110px] h-8 text-xs bg-white/5 border-white/10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="basic">Basic</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="deep">Deep</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button onClick={() => handleStartResearch()} disabled={isLoading || !query.trim()} size="sm"
                          className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-xs">
                          {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Research"}
                        </Button>
                      </div>
                    </div>

                    {/* Progress */}
                    {isLoading && (
                      <div className="neon-card rounded-xl p-4">
                        <div className="flex items-center gap-2 text-sm font-medium mb-3" style={{ fontFamily: "var(--font-orbitron)" }}>
                          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-glow-pulse" />
                          Neural Processing
                        </div>
                        <ResearchProgress status={currentStatus} progress={progress} sourcesCount={sourcesCount} error={error} stageMessage={stageMessage} detail={stageDetail} />
                      </div>
                    )}

                    {error && (
                      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                        <div className="flex items-center gap-2 text-red-400 text-sm">
                          <AlertCircle className="w-4 h-4" />
                          <span>{error}</span>
                        </div>
                      </div>
                    )}

                    <SavedQueriesSection onDelete={handleDeleteQuery} />
                    <HistoryList history={history} onLoad={handleLoadHistory} />
                  </>
                )}
                {activeSideTab !== "research" && !isLoading && (
                  <div className="text-center py-12 text-muted-foreground text-sm">
                    <FileSearch className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p>Switch to Research tab</p>
                  </div>
                )}
              </div>

              {/* Main Content Area */}
              <div className="lg:col-span-8 xl:col-span-9 space-y-3 md:space-y-5 min-w-0">
                {/* Mobile Research Bar */}
                {activeSideTab === "research" && (
                  <div className="lg:hidden space-y-2">
                    <div className="neon-card rounded-xl p-3 space-y-2">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Ask anything..."
                          value={query}
                          onChange={e => setQuery(e.target.value)}
                          onKeyDown={e => e.key === "Enter" && handleStartResearch()}
                          className="neon-input pl-9 h-10 text-sm"
                          disabled={isLoading}
                        />
                      </div>
                      {validationError && <p className="text-xs text-red-400">{validationError}</p>}
                      <div className="flex items-center justify-between">
                        <Select value={depth} onValueChange={v => setDepth(v as ResearchDepth)}>
                          <SelectTrigger className="w-[90px] h-8 text-xs bg-white/5 border-white/10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="basic">Basic</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="deep">Deep</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button onClick={() => handleStartResearch()} disabled={isLoading || !query.trim()} size="sm"
                          className="bg-gradient-to-r from-violet-600 to-purple-600 text-xs">
                          {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Research"}
                        </Button>
                      </div>
                    </div>
                    {isLoading && (
                      <div className="neon-card rounded-xl p-3">
                        <ResearchProgress status={currentStatus} progress={progress} sourcesCount={sourcesCount} error={error} stageMessage={stageMessage} detail={stageDetail} />
                      </div>
                    )}
                    {error && (
                      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                        <div className="flex items-center gap-2 text-red-400 text-sm">
                          <AlertCircle className="w-4 h-4" />
                          <span>{error}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {activeSideTab === "insights" ? (
                    <motion.div key="insights" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                      <InsightsTab />
                    </motion.div>
                  ) : activeSideTab === "community" ? (
                    <motion.div key="community" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                      <CommunitySection />
                    </motion.div>
                  ) : activeSideTab === "discover" ? (
                    <motion.div key="discover" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                      <DiscoverSection />
                    </motion.div>
                  ) : activeSideTab === "scraper" ? (
                    <motion.div key="scraper" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                      <WebScraper />
                    </motion.div>
                  ) : activeSideTab === "pdf-chat" ? (
                    <motion.div key="pdfchat" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                      <PdfChatSection />
                    </motion.div>
                  ) : activeSideTab === "papers" ? (
                    <motion.div key="papers" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                      <PaperFinder />
                    </motion.div>
                  ) : activeSideTab === "published" ? (
                    <motion.div key="published" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                      <PublishedContent />
                    </motion.div>
                  ) : result ? (
                    <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="space-y-3 md:space-y-5">
                    {/* Stats */}
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0, duration: 0.4 }} className="flex items-center justify-between gap-3">
                      <StatsSection result={result} />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline" size="sm"
                          onClick={() => {
                            setFollowUpParentId(result.id || "");
                            setFollowUpParentQuery(result.query || query);
                            setFollowUpParentScore(result.confidenceScore || 0);
                            setFollowUpQuery("");
                            setFollowUpDepth(depth);
                            setFollowUpOpen(true);
                          }}
                          className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 gap-1.5"
                          disabled={isLoading}
                        >
                          <ArrowRightLeft className="w-3 h-3" />
                          Follow Up
                        </Button>
                        <PublishButton result={result} />
                      </div>
                    </motion.div>

                    {/* Agent Graph */}
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4 }}>
                      <GraphSection nodes={result.graphData?.nodes || liveGraphData.nodes} edges={result.graphData?.edges || liveGraphData.edges} isLoading={isLoading} onNewResearch={handleNewResearch} />
                    </motion.div>

                    {/* Trust */}
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.4 }}>
                      <TrustSection result={result} />
                    </motion.div>

                    {/* Tabs */}
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4 }}>
                    <Tabs value={tabValue} onValueChange={setTabValue} className="space-y-1 md:space-y-4">
                      <div className="relative overflow-hidden sticky -top-3 z-10 md:static bg-background md:bg-transparent pt-1 md:pt-0">
                        {/* Mobile dropdown */}
                        <div className="md:hidden">
                          <Select value={tabValue} onValueChange={v => setTabValue(v)}>
                            <SelectTrigger className="w-full bg-white/5 border-white/10 h-9 text-sm">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="report">Report</SelectItem>
                              <SelectItem value="sources">Sources</SelectItem>
                              <SelectItem value="debate">Debate</SelectItem>
                              <SelectItem value="dissertation">Dissertation</SelectItem>
                              <SelectItem value="synopsis">Synopsis</SelectItem>
                              <SelectItem value="progress">Progress</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        {/* Desktop tabs */}
                        <div className="hidden md:block">
                          <TabsList className="bg-white/5 w-full flex flex-nowrap overflow-x-auto scrollbar-hide p-1 rounded-lg gap-1">
                            <TabsTrigger value="report" className="neon-tab">Report</TabsTrigger>
                            <TabsTrigger value="sources" className="neon-tab">Sources</TabsTrigger>
                            <TabsTrigger value="debate" className="neon-tab">Debate</TabsTrigger>
                            <TabsTrigger value="dissertation" className="neon-tab">Dissertation</TabsTrigger>
                            <TabsTrigger value="synopsis" className="neon-tab">Synopsis</TabsTrigger>
                            <TabsTrigger value="progress" className="neon-tab">Progress</TabsTrigger>
                          </TabsList>
                        </div>
                      </div>

                      <TabsContent value="report" className="mt-1 md:mt-2">
                        <ReportTab result={result} onOpenReport={openFullReport} onDownload={downloadPdf} onExportMarkdown={exportMarkdown} onViewHtml={viewHtmlReport} onSaveQuery={handleSaveQuery} />
                      </TabsContent>
                      <TabsContent value="sources" className="mt-1 md:mt-2">
                        <SourcesTab result={result} />
                      </TabsContent>
                      <TabsContent value="debate" className="mt-1 md:mt-2">
                        {result.debate ? <DebateMode debateData={result.debate} /> : <div className="text-center py-8 text-muted-foreground">No debate analysis</div>}
                      </TabsContent>
                      <TabsContent value="dissertation" className="mt-1 md:mt-2">
                        <DissertationTab result={result} />
                      </TabsContent>
                      <TabsContent value="synopsis" className="mt-1 md:mt-2">
                        <SynopsisTab result={result} />
                      </TabsContent>
                      <TabsContent value="progress" className="mt-1 md:mt-2">
                        <ProgressTab result={result} />
                      </TabsContent>
                    </Tabs>
                    </motion.div>

                  </motion.div>
                ) : isLoading ? (
                  <motion.div key="thinking" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
                    <ThinkingLog stageHistory={stageHistory} progress={progress} sourcesCount={sourcesCount} />
                  </motion.div>
                ) : (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                    {/* Hero */}
                    <div className="flex flex-col items-center justify-center py-12 md:py-16 text-center">
                      <div className="relative mb-6">
                        <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-violet-600/20 to-purple-600/20 flex items-center justify-center border border-violet-500/20">
                          <Brain className="w-8 h-8 md:w-10 md:h-10 text-violet-500" />
                        </div>
                        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-400 animate-glow-pulse" />
                      </div>
                      <h2 className="text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-orbitron)" }}>
                        <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                          {heroTitle}
                          {subtitleTyping && <span className="inline-block w-[2px] h-[0.9em] bg-primary ml-1 align-text-bottom animate-[typewriter-cursor_1s_step-end_infinite]" />}
                        </span>
                      </h2>
                      <p className="text-muted-foreground max-w-md text-sm md:text-base min-h-[1.5em]">
                        {heroSubtitle}
                        {!heroSubtitle && !subtitleTyping && "\u00A0"}
                      </p>
                    </div>

                    {/* Templates */}
                    <ResearchTemplates onSelectTemplate={handleTemplateSelect} isLoading={isLoading} />
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* History Drawer */}
      <HistoryDrawer
        open={historyDrawerOpen}
        onClose={() => setHistoryDrawerOpen(false)}
        history={history}
        onLoadHistory={handleLoadHistory}
        onDeleteQuery={handleDeleteQuery}
      />

      {/* Full Report Dialog */}
      {result && (
        <FullReportDialog
          open={reportDialogOpen}
          onClose={() => setReportDialogOpen(false)}
          result={result}
          onDownloadPdf={downloadPdf}
          onExportMarkdown={exportMarkdown}
          onViewHtml={viewHtmlReport}
        />
      )}

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-white/5 bg-background/90 backdrop-blur-xl">
        <div className="flex items-center justify-around py-1.5 px-1">
          {BOTTOM_NAV_TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSideTab(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-all duration-200 relative ${
                activeSideTab === tab.id ? "text-cyan-400" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {activeSideTab === tab.id && (
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50" />
              )}
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.shortLabel}</span>
            </button>
          ))}
        </div>
      </nav>

      <CommandPalette
        isOpen={cmdPaletteOpen}
        onClose={() => setCmdPaletteOpen(false)}
        onNavigate={(tabId: string) => {
          setActiveSideTab(tabId);
          if (tabId === "history") loadAnalytics();
        }}
        onNewResearch={handleNewResearch}
        history={history}
        onLoadHistory={handleLoadHistory}
      />

      <ResearchComparison
        results={comparisonResults}
        isOpen={comparisonOpen}
        onClose={() => setComparisonOpen(false)}
      />

      {/* Follow-Up Dialog */}
      <Dialog open={followUpOpen} onOpenChange={setFollowUpOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              <span className="flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
                Follow Up Research
              </span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Parent context */}
            <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-3 space-y-1.5">
              <p className="text-[10px] uppercase tracking-wider text-cyan-400 font-medium">Following up on</p>
              <p className="text-sm font-medium line-clamp-2">{followUpParentQuery}</p>
              <p className="text-xs text-muted-foreground">Confidence: {followUpParentScore}%</p>
            </div>

            {/* New query input */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Your follow-up question</label>
              <Input
                placeholder="What deeper question do you want to explore?"
                value={followUpQuery}
                onChange={(e) => setFollowUpQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && followUpQuery.trim().length >= 5 && !isLoading) {
                    submitFollowUp(followUpParentId, followUpQuery, followUpDepth);
                    setFollowUpOpen(false);
                  }
                }}
                className="neon-input"
                autoFocus
                disabled={isLoading}
              />
            </div>

            {/* Depth selector */}
            <div className="flex items-center gap-3">
              <label className="text-xs text-muted-foreground">Depth</label>
              <Select value={followUpDepth} onValueChange={(v) => setFollowUpDepth(v as ResearchDepth)}>
                <SelectTrigger className="w-[120px] h-8 text-xs bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="deep">Deep</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setFollowUpOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                submitFollowUp(followUpParentId, followUpQuery, followUpDepth);
                setFollowUpOpen(false);
              }}
              disabled={isLoading || followUpQuery.trim().length < 5}
              className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500"
            >
              {isLoading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <ArrowRightLeft className="w-3 h-3 mr-1" />}
              Start Follow-Up
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </ErrorBoundary>
  );
}

/* ─── PublishButton ─── */
function PublishButton({ result }: { result: any }) {
  const [isPublished, setIsPublished] = useState(result?.published || false);
  const [isLoading, setIsLoading] = useState(false);

  const handleTogglePublish = async () => {
    if (!result?.id) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/research/${result.id}/publish`, { method: "PATCH" });
      const data = await res.json();
      if (data.success) {
        setIsPublished(data.published);
        toast({ title: data.published ? "Research published!" : "Research unpublished", variant: data.published ? "success" : "warning" });
      } else {
        toast({ title: data.error || "Failed to toggle publish", variant: "error" });
      }
    } catch {
      toast({ title: "Failed to toggle publish", variant: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  if (!result?.id) return null;

  return (
    <Button onClick={handleTogglePublish} disabled={isLoading}
      variant={isPublished ? "outline" : "default"} size="sm"
      className={isPublished ? "border-emerald-500/30 text-emerald-400" : "bg-gradient-to-r from-violet-600 to-purple-600"}>
      {isLoading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : isPublished ? "Unpublish" : "Publish"}
    </Button>
  );
}

/* ─── DiscoverSection ─── */
function DiscoverSection() {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!searchTerm.trim() || searchTerm.length < 2) return;
    setIsSearching(true);
    setHasSearched(true);
    try {
      const res = await fetch(`/api/user/search?username=${encodeURIComponent(searchTerm)}`);
      const data = await res.json();
      setResults(data.success ? data.users || [] : []);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="neon-card rounded-xl p-4 space-y-4">
        <h2 className="text-lg font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
          <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Find People</span>
        </h2>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search by name or email..." value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()}
              className="neon-input pl-9" />
          </div>
          <Button onClick={handleSearch} disabled={isSearching || searchTerm.length < 2}
            className="bg-gradient-to-r from-violet-600 to-purple-600">
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
          </Button>
        </div>
        {hasSearched && !isSearching && results.length === 0 && (
          <p className="text-center text-muted-foreground py-4 text-sm">No users found.</p>
        )}
      </div>

      {results.length > 0 && (
        <div className="grid gap-3">
          {results.map(user => (
            <div key={user.id} className="neon-card rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  {user.image ? (
                    <Image src={user.image} alt="" width={40} height={40} className="w-10 h-10 rounded-full object-cover ring-1 ring-purple-500/30" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <Link href={`/user/${user.id}`} className="font-semibold text-sm hover:text-violet-400 transition-colors">{user.name}</Link>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <FollowButton targetUserId={user.id} initialFollowing={false} size="sm" />
                  <Link href={`/user/${user.id}`}>
                    <Button variant="ghost" size="sm">Profile</Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── PublishedContent ─── */
function PublishedContent() {
  const [published, setPublished] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { fetchPublished(); }, []);

  const fetchPublished = async () => {
    try {
      const res = await fetch("/api/research/published");
      const data = await res.json();
      if (data.success) setPublished(data.research);
    } catch { /* ignore */ }
    finally { setIsLoading(false); }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="relative">
          <div className="w-8 h-8 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
          <Globe className="w-3 h-3 text-violet-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
          <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Published Feed</span>
        </h2>
        <Link href="/dashboard/published">
          <Button variant="outline" size="sm" className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">View All</Button>
        </Link>
      </div>

      {published.length > 0 ? (
        published.slice(0, 10).map(item => (
          <div key={item.id} className="neon-card rounded-xl p-4 md:p-5">
            <Link href={`/research/${item.id}`}>
              <h3 className="font-semibold mb-2 hover:text-violet-400 transition-colors">{item.title || item.query}</h3>
            </Link>
            {item.summary && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{item.summary}</p>}
            {item.author && (
              <div className="flex items-center gap-2 mb-3">
                {item.author.image ? (
                  <Image src={item.author.image} alt="" width={24} height={24} className="w-6 h-6 rounded-full ring-1 ring-purple-500/30" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center text-[10px] text-white font-medium">
                    {item.author.name?.[0] || "?"}
                  </div>
                )}
                <Link href={`/user/${item.authorId || item.author.id}`} className="text-sm text-muted-foreground hover:text-violet-400 transition-colors">
                  {item.author.name}
                </Link>
                {item.authorId && <FollowButton targetUserId={item.authorId} initialFollowing={false} size="sm" />}
              </div>
            )}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4 text-violet-400" />
                {item.confidenceScore}%
              </span>
              <span className="flex items-center gap-1">
                <Globe className="w-4 h-4 text-cyan-400" />
                {new Date(item.publishedAt || item.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <Globe className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No published research yet.</p>
        </div>
      )}
    </div>
  );
}
