"use client";

import { useState, useCallback, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Brain,
  Sparkles,
  FileText,
  BarChart3,
  Clock,
  ChevronRight,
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import AgentGraph from "@/components/AgentGraph";
import AnalyticsCharts from "@/components/AnalyticsCharts";
import ResearchProgress from "@/components/ResearchProgress";
import { ToastContainer, toast } from "@/components/Toast";
import DebateMode from "./components/DebateMode";
import TrustBreakdown from "./components/TrustBreakdown";
import { PaperFinder } from "@/components/dashboard/PaperFinder";
import { DataInsightEngine } from "@/components/dashboard/DataInsight";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import { 
  ResearchDepth, 
  AgentStatus, 
  GraphNode, 
  GraphEdge, 
  ResearchResult 
} from "@/lib/types/dashboard";
import { getCredibilityBadge, getConfidenceExplanation, safeRender, formatAnyToString } from "@/lib/utils/formatting";

const statusSteps: {
  key: AgentStatus;
  label: string;
  icon: React.ReactNode;
}[] = [
  { key: "planning", label: "Planning", icon: <Target className="w-4 h-4" /> },
  {
    key: "researching",
    label: "Researching",
    icon: <Database className="w-4 h-4" />,
  },
  {
    key: "fact_checking",
    label: "Validating",
    icon: <Shield className="w-4 h-4" />,
  },
  {
    key: "analyzing_contradictions",
    label: "Analyzing",
    icon: <GitBranch className="w-4 h-4" />,
  },
  {
    key: "reflecting",
    label: "Reflecting",
    icon: <Lightbulb className="w-4 h-4" />,
  },
  {
    key: "synthesizing",
    label: "Synthesizing",
    icon: <Layers className="w-4 h-4" />,
  },
  {
    key: "generating_report",
    label: "Generating",
    icon: <FileText className="w-4 h-4" />,
  },
];

const statusLabels: Record<AgentStatus, string> = {
  idle: "Ready",
  planning: "Planning...",
  researching: "Researching...",
  fact_checking: "Validating...",
  analyzing_contradictions: "Analyzing contradictions...",
  reflecting: "Reflecting...",
  synthesizing: "Synthesizing...",
  generating_report: "Generating report...",
  complete: "Complete",
  error: "Error",
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [depth, setDepth] = useState<ResearchDepth>("medium");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<AgentStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [displayedResult, setDisplayedResult] = useState<ResearchResult | null>(
    null,
  );
  const [isTyping, setIsTyping] = useState(false);
  const [typingProgress, setTypingProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showSaved, setShowSaved] = useState(false);
  const [savedQueries, setSavedQueries] = useState<
    Array<{ id: string; query: string; title: string; createdAt: string }>
  >([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [sourcesCount, setSourcesCount] = useState(0);
  const [stageMessage, setStageMessage] = useState<string>("");
  const [stageDetail, setStageDetail] = useState<string>("");
  const [liveGraphData, setLiveGraphData] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({ nodes: [], edges: [] });
  const [testMode, setTestMode] = useState(false);
  const [history, setHistory] = useState<Array<{ _id: string; query: string; createdAt: string; confidenceScore: number }>>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [analytics, setAnalytics] = useState<{
    totalResearch: number;
    avgConfidence: number;
    avgExecutionTime: number;
    depthCounts: { basic: number; medium: number; deep: number };
    recent7Days: number;
    recent30Days: number;
    last12Months: { month: string; count: number }[];
    topQueries: { query: string; confidenceScore: number; createdAt: string }[];
  } | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("research");
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();

  const activeResult: ResearchResult | null = displayedResult || result;

  const handleResearch = useCallback(async () => {
    if (!query.trim()) {
      setValidationError("Please enter a research query");
      return;
    }
    if (query.length < 5) {
      setValidationError("Query must be at least 5 characters");
      return;
    }
    if (!session) {
      toast({ title: "Please sign in", description: "You need to be signed in to run research", variant: "warning" });
      return;
    }
    setValidationError(null);

    setIsLoading(true);
    setError(null);
    setResult(null);
    setDisplayedResult(null);
    setCurrentStatus('planning');
    setProgress(5);
    setSourcesCount(0);
    setStageMessage("");
    setStageDetail("");
    setLiveGraphData({ nodes: [], edges: [] });

    try {
      const response = await fetch('/api/research/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, depth, useCache: !testMode }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Request failed: ${response.status} - ${errorText}`);
      }

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("text/event-stream")) {
        const text = await response.text();
        throw new Error("Invalid response type - expected streaming");
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("No response body");
      }

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const event = JSON.parse(line.slice(6));

              switch (event.type) {
                case "stage":
                  const stageData = event.data as { status: string; message: string; detail?: string };
                  setCurrentStatus(stageData.status as AgentStatus);
                  setStageMessage(stageData.message || "");
                  setStageDetail(stageData.detail || "");
                  break;
                case "progress":
                  const progressData = event.data as { progress: number };
                  setProgress(progressData.progress);
                  break;
                case "sources":
                  const sourcesData = event.data as { count: number; detail?: string };
                  setSourcesCount(sourcesData.count);
                  if (sourcesData.detail) setStageDetail(sourcesData.detail);
                  break;
                case "graph":
                  setLiveGraphData(event.data as { nodes: GraphNode[]; edges: GraphEdge[] });
                  break;
case "complete":
      case "flow_complete": {
        const completeData = event.data as any;
        const isSuccess = completeData.success === true;

        if (isSuccess) {
          setResult(completeData);
          setDisplayedResult(completeData);
          setCurrentStatus("complete");
          setProgress(100);
          setActiveTab("research");
          loadHistory();
          loadSavedQueries();
        } else {
          setError(completeData.error || "Research failed");
          setCurrentStatus("error");
        }
        setIsLoading(false);
        break;
      }
                case "error":
                  setError(event.data.message);
                  setCurrentStatus("error");
                  setIsLoading(false);
                  break;
              }
            } catch (e) {
              console.error("Failed to parse event:", e);
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setCurrentStatus("error");
    } finally {
      setIsLoading(false);
    }
  }, [query, depth, testMode]);

  const loadSavedQueries = useCallback(async () => {
    try {
      const response = await fetch("/api/research/queries");
      const data = await response.json();
      if (data.success) {
        setSavedQueries(data.queries || []);
      } else {
        console.error("Failed to load saved queries:", data.error);
      }
    } catch (err) {
      console.error("Failed to load saved queries:", err);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const response = await fetch("/api/research/history");
      const data = await response.json();
      if (data.success) {
        setHistory(data.results || []);
      } else {
        toast({ title: "Failed to load history", description: data.error, variant: "error" });
      }
    } catch (err) {
      console.error("Failed to load history:", err);
      toast({ title: "Failed to load history", variant: "error" });
    }
  }, []);

  const loadAnalytics = useCallback(async () => {
    try {
      const response = await fetch("/api/research/analytics");
      const data = await response.json();
      if (data.success) {
        setAnalytics(data.stats);
      }
    } catch (err) {
      console.error("Failed to load analytics:", err);
    }
  }, []);

  useEffect(() => {
    loadSavedQueries();
    if (session) {
      loadAnalytics();
      loadHistory();
    }
  }, [loadSavedQueries, loadAnalytics, loadHistory, session]);

  const handleSaveQuery = useCallback(async () => {
    if (!activeResult) return;

    try {
      await fetch("/api/research/queries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          title: activeResult.report?.title || query,
          preview:
            activeResult.report?.executiveSummary?.slice(0, 100) || query,
          confidenceScore: activeResult.confidenceScore,
        }),
      });
      setShowSaved(true);
      loadSavedQueries();
    } catch (err) {
      console.error("Failed to save query:", err);
    }
  }, [activeResult, query, loadSavedQueries]);

  const handleDeleteQuery = useCallback(
    async (id: string) => {
      try {
        await fetch(`/api/research/queries/${id}`, { method: "DELETE" });
        loadSavedQueries();
      } catch (err) {
        console.error("Failed to delete query:", err);
      }
    },
    [loadSavedQueries],
  );

  const handleStartResearch = useCallback(() => {
    handleResearch();
  }, [handleResearch]);

  const exportMarkdown = useCallback(() => {
    if (!activeResult?.report) return;

    const content = activeResult.report.markdown;
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `research-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [activeResult]);

  const openFullReport = useCallback(async () => {
    if (!activeResult) return;

    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          report: activeResult.report,
          dissertation: activeResult.dissertation,
          synopsis: activeResult.synopsis,
          confidenceScore: activeResult.confidenceScore,
          sources: activeResult.sources,
          executionTime: activeResult.executionTime,
        }),
      });

      const data = await response.json();
      if (data.success) {
        const blob = new Blob([data.html], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        window.open(url, "_blank");
        toast({ title: "Report opened", description: "Full report in new tab", variant: "success" });
      } else {
        toast({ title: "Failed to generate report", description: data.error, variant: "error" });
      }
    } catch (err) {
      console.error("Failed to generate report:", err);
      toast({ title: "Failed to generate report", variant: "error" });
    }
  }, [activeResult, query]);

  const downloadPDF = useCallback(async () => {
    if (!activeResult) return;

    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          report: activeResult.report,
          dissertation: activeResult.dissertation,
          synopsis: activeResult.synopsis,
          confidenceScore: activeResult.confidenceScore,
          sources: activeResult.sources,
          executionTime: activeResult.executionTime,
        }),
      });

      const data = await response.json();
      if (data.success) {
        const blob = new Blob([data.html], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `research-report-${Date.now()}.html`;
        a.click();
        URL.revokeObjectURL(url);
        toast({ title: "Report downloaded", description: "Check your downloads folder", variant: "success" });
      } else {
        toast({ title: "Failed to download report", description: data.error, variant: "error" });
      }
    } catch (err) {
      console.error("Failed to download report:", err);
      toast({ title: "Failed to download report", variant: "error" });
    }
  }, [activeResult, query]);

  const getConfidenceColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="fixed inset-0 bg-gradient-to-br from-violet-900/10 via-transparent to-blue-900/10 pointer-events-none" />

      <div className="relative z-10">
        <header className="border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="container mx-auto px-3 md:px-4 lg:px-6 py-3 md:py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 md:gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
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
                  onClick={() => { setShowAnalytics(true); loadAnalytics(); }}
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
                  onClick={() => { setTestMode(!testMode); toast({ title: testMode ? "Test mode disabled" : "Test mode enabled", description: testMode ? "Using real API calls" : "Using mock responses", variant: testMode ? "default" : "success" }); }}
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
                    <Button variant="ghost" size="icon" onClick={() => signOut({ callbackUrl: "/" })}>
                      <LogOut className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <Link href="/auth/signin">
                    <Button variant="premium" size="sm">Sign In</Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="flex flex-1">
          {sidebarOpen && (
            <aside className={`w-48 md:w-56 lg:w-64 min-h-[calc(100vh-57px)] md:min-h-[calc(100vh-73px)] border-r border-[var(--border)] bg-[var(--card)] backdrop-blur-sm p-2 md:p-4 space-y-1 md:space-y-2 fixed md:relative z-40 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} transition-transform`}>
              <button
                onClick={() => setActiveTab("research")}
                className={`w-full flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg transition-colors ${
                  activeTab === "research" 
                    ? "bg-violet-500/20 text-violet-400" 
                    : "hover:bg-white/5 text-muted-foreground"
                }`}
              >
                <FileSearch className="w-4 h-4 md:w-5 md:h-5" />
                <span className="text-sm">Research</span>
              </button>
              <button
                onClick={() => setActiveTab("history")}
                className={`w-full flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg transition-colors ${
                  activeTab === "history" 
                    ? "bg-violet-500/20 text-violet-400" 
                    : "hover:bg-white/5 text-muted-foreground"
                }`}
              >
                <History className="w-4 h-4 md:w-5 md:h-5" />
                <span className="text-sm">History</span>
              </button>
              <button
                onClick={() => { setShowAnalytics(true); loadAnalytics(); }}
                className={`w-full flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg transition-colors ${
                  activeTab === "analytics" 
                    ? "bg-violet-500/20 text-violet-400" 
                    : "hover:bg-white/5 text-muted-foreground"
                }`}
              >
                <TrendingUp className="w-4 h-4 md:w-5 md:h-5" />
                <span className="text-sm">Analytics</span>
              </button>
              <button
                onClick={() => setActiveTab("papers")}
                className={`w-full flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg transition-colors ${
                  activeTab === "papers" 
                    ? "bg-violet-500/20 text-violet-400" 
                    : "hover:bg-white/5 text-muted-foreground"
                }`}
              >
                <BookOpen className="w-4 h-4 md:w-5 md:h-5" />
                <span className="text-sm">Papers</span>
              </button>
              <button
                onClick={() => setActiveTab("insights")}
                className={`w-full flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg transition-colors ${
                  activeTab === "insights" 
                    ? "bg-violet-500/20 text-violet-400" 
                    : "hover:bg-white/5 text-muted-foreground"
                }`}
              >
                <BarChart3 className="w-4 h-4 md:w-5 md:h-5" />
                <span className="text-sm">Insights</span>
              </button>
              <div className="pt-2 md:pt-4 border-t border-white/5">
                <Link 
                  href="/"
                  className="w-full flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg hover:bg-white/5 text-muted-foreground transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="text-sm">Home</span>
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="w-full flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg hover:bg-white/5 text-muted-foreground transition-colors"
                >
                  <LogOut className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="text-sm">Logout</span>
                </button>
              </div>
            </aside>
          )}

          <main className="flex-1 container mx-auto px-2 md:px-4 lg:px-6 py-4 md:py-8 w-full overflow-x-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
            <div className="md:col-span-4 lg:col-span-3 xl:col-span-3 space-y-4 md:space-y-6">
              <Card className="glass-card border-white/5 bg-gradient-to-b from-white/5 to-transparent">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Sparkles className="w-5 h-5 text-violet-500" />
                    What do you want to research today?
                  </CardTitle>
                  <CardDescription>
                    Ask anything about AI, finance, health, science...
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative">
                    {validationError && (
                      <p className="text-xs text-red-500 mb-2">
                        {validationError}
                      </p>
                    )}
                    <Input
                      placeholder="Ask anything about AI, finance, health..."
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setValidationError(null);
                      }}
                      className="pr-20 bg-white/5 border-white/10 focus:border-violet-500/50 text-base py-6"
                      disabled={isLoading}
                    />
                    <Button
                      size="sm"
                      className="absolute right-1 top-1 h-8"
                      onClick={handleStartResearch}
                      disabled={isLoading || !query.trim()}
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          Start
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </>
                      )}
                    </Button>
                  </div>

                  <motion.div 
                    className="flex flex-wrap gap-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    {["AI in healthcare", "Future of jobs", "Climate change solutions"].map((suggestion, idx) => (
                      <motion.button
                        key={idx}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setQuery(suggestion)}
                        className="px-3 py-1.5 text-xs bg-white/5 hover:bg-violet-500/20 hover:border-violet-500/30 border border-white/10 rounded-full transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
                      >
                        {suggestion}
                      </motion.button>
                    ))}
                  </motion.div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
                    <Select
                      value={depth}
                      onValueChange={(v) => setDepth(v as ResearchDepth)}
                      disabled={isLoading}
                    >
                      <SelectTrigger className="w-[140px] bg-white/5 border-white/10">
                        <SelectValue placeholder="Depth" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">Basic</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="deep">Deep</SelectItem>
                      </SelectContent>
                    </Select>

                    <Badge variant="outline" className="gap-1">
                      <Clock className="w-3 h-3" />~
                      {depth === "deep"
                        ? "3-5"
                        : depth === "medium"
                          ? "2-3"
                          : "1-2"}{" "}
                      min
                    </Badge>
                    <Button variant='outline' size='sm' onClick={() => { if (confirm('Enable test mode? Uses mock responses')) window.location.href = '/?test=true'; }}>Test</Button>
                  </div>
                </CardContent>
              </Card>

              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <Card className="glass-card border-white/5">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Brain className="w-5 h-5 text-violet-500 animate-pulse" />
                          Research Progress
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ResearchProgress
                          status={currentStatus as any}
                          progress={progress}
                          sourcesCount={sourcesCount}
                          error={error}
                          stageMessage={stageMessage}
                          detail={stageDetail}
                        />
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <Card className="border-red-500/20 bg-red-500/5">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 text-red-500">
                      <AlertCircle className="w-5 h-5" />
                      <span>{error}</span>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="glass-card border-white/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-violet-500" />
                    Saved Queries
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {savedQueries.length > 0 ? (
                    <div className="space-y-2">
                      {savedQueries.slice(0, 5).map((sq) => (
                        <div
                          key={sq.id}
                          className="flex items-center justify-between p-2 bg-white/5 rounded-lg"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-sm truncate">{sq.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(sq.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteQuery(sq.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">
                        Your saved queries will appear here
                      </p>
                      <p className="text-xs mt-1">
                        Complete a research to save it
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-8 lg:col-span-9 xl:col-span-9 space-y-6 w-full">
              {activeTab === "insights" ? (
                <DataInsightEngine />
              ) : activeTab === "papers" ? (
                <PaperFinder />
              ) : activeTab === "history" ? (
                <Card className="glass-card border-white/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <History className="w-5 h-5 text-violet-500" />
                      Research History
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {history.length > 0 ? (
                      <div className="space-y-2">
                        {history.map((item) => (
                          <div
                            key={item._id}
                            className="p-3 bg-white/5 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
                            onClick={async () => {
                              try {
                                const response = await fetch(`/api/research/history?id=${item._id}`);
                                const data = await response.json();
                                if (data.success && data.research) {
                                  const r = data.research;
                                  const researchData = {
                                    report: r.reportResult ? {
                                      title: r.reportResult.title,
                                      executiveSummary: r.reportResult.executiveSummary,
                                      introduction: r.reportResult.introduction,
                                      keyFindings: r.reportResult.keyFindings,
                                      detailedAnalysis: r.reportResult.detailedAnalysis,
                                      implications: r.reportResult.implications,
                                      limitations: r.reportResult.limitations,
                                      conclusion: r.reportResult.conclusion,
                                      references: r.reportResult.references,
                                      markdown: r.reportResult.markdown,
                                    } : null,
                                    dissertation: r.dissertationResult || null,
                                    synopsis: r.synopsisResult || null,
                                    progressReports: r.progressReports || null,
                                    debate: r.debateResult ? {
                                      pro: r.debateResult.forPosition?.arguments?.slice(0, 5) || [],
                                      con: r.debateResult.againstPosition?.arguments?.slice(0, 5) || [],
                                      judge: {
                                        verdict: r.debateResult.judgeAnalysis?.reasoning || "",
                                        reasoning: r.debateResult.judgeAnalysis?.reasoning || "",
                                        winner: (r.debateResult.judgeAnalysis?.winner === "tie" ? "neutral" : r.debateResult.judgeAnalysis?.winner) || "neutral",
                                        score: r.debateResult.judgeAnalysis?.score || { pro: 50, con: 50 },
                                        keyInsights: r.debateResult.judgeAnalysis?.keyInsights || [],
                                      },
                                      balancedConclusion: r.debateResult.balancedConclusion || "",
                                    } : null,
                                    confidenceScore: r.confidenceScore || 0,
                                    trustScore: r.trustScore || 0,
                                    plagiarismScore: r.plagiarismScore || 0,
                                    sourceReliability: r.sourceReliability || 0,
                                    contradictionCount: r.contradictionCount || 0,
                                    sources: [],
                                    graphData: r.graphData || { nodes: [], edges: [] },
                                    executionTime: r.executionTime || 0,
                                  };
                                  setResult(researchData as any);
                                  setQuery(r.query);
                                  setActiveTab("research");
                                  toast({ title: "Research loaded", description: r.query, variant: "success" });
                                }
                              } catch (err) {
                                toast({ title: "Failed to load research", variant: "error" });
                              }
                            }}
                          >
                            <p className="font-medium text-sm">{item.query}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-muted-foreground">
                                {new Date(item.createdAt).toLocaleDateString()}
                              </span>
                              <span className={`text-xs px-2 py-0.5 rounded ${item.confidenceScore >= 70 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                {item.confidenceScore}% confidence
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No research history found</p>
                        <p className="text-xs mt-1">Complete a research to see it here</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
              <AnimatePresence mode="wait">
                {activeResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-6"
                  >
                    {isTyping && (
                      <Card className="border-yellow-500/20 bg-yellow-500/5">
                        <CardContent className="pt-6">
                          <div className="flex items-center gap-3">
                            <Loader2 className="w-5 h-5 text-yellow-500 animate-spin" />
                            <span className="text-yellow-500">
                              Generating report... {typingProgress}%
                            </span>
                          </div>
                          <Progress
                            value={typingProgress}
                            className="mt-3 h-1"
                          />
                        </CardContent>
                      </Card>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="glass-card border-white/5">
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Confidence Score
                              </p>
                              <p className="text-3xl font-bold">
                                {activeResult ? (
                                  <span
                                    className={getConfidenceColor(
                                      activeResult.confidenceScore,
                                    )}
                                  >
                                    {activeResult.confidenceScore}%
                                  </span>
                                ) : (
                                  <span>--</span>
                                )}
                              </p>
                              {activeResult && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  {getConfidenceExplanation(
                                    activeResult.confidenceScore,
                                    activeResult.sources?.length || 0,
                                  )}
                                </p>
                              )}
                            </div>
                            <div className="p-3 rounded-full bg-violet-500/10">
                              <Shield className="w-6 h-6 text-violet-500" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="glass-card border-white/5">
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Sources Found
                              </p>
                              <p className="text-3xl font-bold text-blue-500">
                                {activeResult?.sources?.length ?? 0}
                              </p>
                              {activeResult?.sourceCredibility !== undefined && (
                                <span className={`text-xs px-2 py-0.5 rounded ${getCredibilityBadge(activeResult.sourceCredibility).color}`}>
                                  {getCredibilityBadge(activeResult.sourceCredibility).label} CREDIBILITY
                                </span>
                              )}
                            </div>
                            <div className="p-3 rounded-full bg-blue-500/10">
                              <Database className="w-6 h-6 text-blue-500" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="glass-card border-white/5">
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Execution Time
                              </p>
                              <p className="text-3xl font-bold text-cyan-500">
                                {activeResult
                                  ? (activeResult.executionTime / 1000).toFixed(
                                      1,
                                    )
                                  : "--"}
                                s
                              </p>
                            </div>
                            <div className="p-3 rounded-full bg-cyan-500/10">
                              <Clock className="w-6 h-6 text-cyan-500" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    <Card className="glass-card border-white/5">
                      <CardHeader>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div>
                            <CardTitle className="flex items-center gap-2 text-sm md:text-base">
                              <Eye className="w-4 h-4 md:w-5 md:h-5 text-violet-500" />
                              Agent Flow
                            </CardTitle>
                            <CardDescription className="text-xs">
                              Real-time multi-agent orchestration
                            </CardDescription>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.location.reload()}
                          >
                            <RefreshCw className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                            <span className="hidden sm:inline">New Research</span>
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[200px] md:h-[300px] bg-white/5 rounded-lg overflow-hidden">
                          <AgentGraph
                            nodes={isLoading ? liveGraphData.nodes : activeResult?.graphData?.nodes ?? []}
                            edges={isLoading ? liveGraphData.edges : activeResult?.graphData?.edges ?? []}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="glass-card border-white/5">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BarChart3 className="w-5 h-5 text-violet-500" />
                          Analytics Dashboard
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <AnalyticsCharts result={activeResult} />
                      </CardContent>
                    </Card>

                    {activeResult && (
                      <TrustBreakdown
                        trustScore={Math.round((activeResult.confidenceScore || 0) * 0.6 + (activeResult.sourceCredibility || 0) * 0.4)}
                        factors={[
                          {
                            name: "Confidence Score",
                            score: Math.round(activeResult.confidenceScore || 0),
                            weight: 0.4,
                            description: "Overall research confidence"
                          },
                          {
                            name: "Source Reliability",
                            score: Math.round(activeResult.sourceCredibility || 0),
                            weight: 0.35,
                            description: "Fact-checker reliability rating"
                          },
                          {
                            name: "Source Count",
                            score: Math.min(100, ((activeResult.sources?.length || 0) / 20) * 100),
                            weight: 0.25,
                            description: `${activeResult.sources?.length || 0} unique sources analyzed`
                          }
                        ]}
                        reliability={(activeResult.confidenceScore || 0) >= 75 ? "high" : (activeResult.confidenceScore || 0) >= 50 ? "medium" : "low"}
                      />
                    )}

                    <Tabs defaultValue="report" className="space-y-4">
                      <TabsList className="bg-white/5 flex overflow-x-auto">
                        <TabsTrigger value="report" className="text-xs md:text-sm">Report</TabsTrigger>
                        <TabsTrigger value="sources" className="text-xs md:text-sm">Sources</TabsTrigger>
                        <TabsTrigger value="debate" className="text-xs md:text-sm">Debate</TabsTrigger>
                        <TabsTrigger value="dissertation" className="text-xs md:text-sm">
                          Dissertation
                        </TabsTrigger>
                        <TabsTrigger value="synopsis" className="text-xs md:text-sm">Synopsis</TabsTrigger>
                        <TabsTrigger value="progress" className="text-xs md:text-sm">Progress</TabsTrigger>
                      </TabsList>

                      <TabsContent value="report">
                        <Card className="glass-card border-white/5">
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <div>
                                <CardTitle>
                                  {activeResult.report?.title ||
                                    "Research Report"}
                                </CardTitle>
                                <CardDescription>
                                  Comprehensive research findings
                                </CardDescription>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={openFullReport}
                                >
                                  <FileText className="w-4 h-4 mr-2" />
                                  View Full Report
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={downloadPDF}
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  Download PDF
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={exportMarkdown}
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  Markdown
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <Accordion
                              type="single"
                              collapsible
                              className="w-full"
                            >
                              <AccordionItem value="summary">
                                <AccordionTrigger>
                                  Executive Summary
                                </AccordionTrigger>
                                <AccordionContent>
                                  <p className="text-muted-foreground leading-relaxed">
                                    {activeResult.report?.executiveSummary ||
                                      "No summary available"}
                                  </p>
                                </AccordionContent>
                              </AccordionItem>

                              <AccordionItem value="findings">
                                <AccordionTrigger>
                                  Key Findings (
                                  {(activeResult.report?.keyFindings || []).length || 0}
                                  )
                                </AccordionTrigger>
                                <AccordionContent>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {(activeResult?.report?.keyFindings || []).slice(0, 6).map(
                                      (finding, i) => (
                                        <div
                                          key={i}
                                          className="p-4 bg-gradient-to-br from-white/5 to-white/10 rounded-lg border border-white/10 hover:border-violet-500/30 transition-all"
                                        >
                                          <div className="flex items-start gap-2">
                                            <div className="p-1.5 rounded-full bg-green-500/20 text-green-500 shrink-0">
                                              <CheckCircle2 className="w-3 h-3" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                              <p className="text-sm text-muted-foreground" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                {safeRender(finding)}
                                              </p>
                                            </div>
                                          </div>
                                        </div>
                                      ),
                                    )}
                                  </div>
                                </AccordionContent>
                              </AccordionItem>

                              <AccordionItem value="analysis">
                                <AccordionTrigger>
                                  Detailed Analysis
                                </AccordionTrigger>
                                <AccordionContent>
                                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                    {activeResult.report?.detailedAnalysis ||
                                      "No analysis available"}
                                  </p>
                                </AccordionContent>
                              </AccordionItem>

                              <AccordionItem value="conclusion">
                                <AccordionTrigger>Conclusion</AccordionTrigger>
                                <AccordionContent>
                                  <p className="text-muted-foreground leading-relaxed">
                                    {activeResult.report?.conclusion ||
                                      "No conclusion available"}
                                  </p>
                                </AccordionContent>
                              </AccordionItem>

                              <AccordionItem value="references">
                                <AccordionTrigger>
                                  References (
                                  {(activeResult.report?.references || []).length || 0}
                                  )
                                </AccordionTrigger>
                                <AccordionContent>
                                  <ul className="space-y-1">
                                    {(activeResult?.report?.references || []).map(
                                      (ref, i) => (
                                        <li
                                          key={i}
                                          className="text-sm text-muted-foreground"
                                        >
                                          {safeRender(ref)}
                                        </li>
                                      ),
                                    )}
                                  </ul>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="debate">
                        <Card className="glass-card border-white/5">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Scale className="w-5 h-5 text-violet-500" />
                              Debate Analysis
                            </CardTitle>
                            <CardDescription>
                              Pro vs Con analysis with judge verdict
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            {activeResult?.debate ? (
                              <DebateMode debateData={activeResult.debate} />
                            ) : (
                              <div className="text-center py-8 text-muted-foreground">
                                <Scale className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p>No debate analysis available</p>
                                <p className="text-xs mt-1">Debate will appear after research completes</p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="sources">
                        <Card className="glass-card border-white/5">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Database className="w-5 h-5 text-blue-500" />
                              Sources & References
                            </CardTitle>
                            <CardDescription>
                              {activeResult?.sources?.length || 0} sources analyzed
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            {(activeResult?.sources && activeResult.sources.length > 0) ? (
                              <div className="space-y-3">
                                {activeResult.sources.map((source, i) => {
                                  const urlMatch = String(source).match(/(https?:\/\/[^\s]+)/);
                                  const url = urlMatch?.[1];
                                  return (
                                    <div 
                                      key={i} 
                                      className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-center gap-2">
                                            <span className="text-xs text-muted-foreground">[{i + 1}]</span>
                                            <span className="text-sm text-blue-400 font-medium">
                                              {safeRender(source)}
                                            </span>
                                          </div>
                                          {url && (
                                            <a 
                                              href={url} 
                                              target="_blank" 
                                              rel="noopener noreferrer"
                                              className="text-xs text-muted-foreground hover:text-blue-400 transition-colors block mt-1 truncate"
                                            >
                                              {url}
                                            </a>
                                          )}
                                        </div>
                                        <Badge variant="outline" className="text-xs shrink-0">
                                          {getCredibilityBadge(activeResult.sourceCredibility || 50).label}
                                        </Badge>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="text-center py-8 text-muted-foreground">
                                <Database className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p>No sources available</p>
                                <p className="text-xs mt-1">Sources will appear after research completes</p>
                              </div>
                            )}
                            
                            {activeResult?.report?.references && activeResult.report.references.length > 0 && (
                              <div className="pt-4 border-t border-white/10">
                                <h4 className="font-medium mb-3 flex items-center gap-2">
                                  <BookOpen className="w-4 h-4" />
                                  References
                                </h4>
                                <ul className="space-y-2">
                                  {activeResult.report.references.map((ref, i) => (
                                    <li key={i} className="text-sm text-muted-foreground">
                                      {safeRender(ref)}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="dissertation">
                        <Card className="glass-card border-white/5">
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <div>
                                <CardTitle>
                                  {activeResult.dissertation?.title ||
                                    "Academic Dissertation"}
                                </CardTitle>
                                <CardDescription>
                                  {activeResult.dissertation?.totalChapters || 6}{" "}
                                  Chapters | ~
                                  {activeResult.dissertation?.wordCount || 0} words
                                </CardDescription>
                              </div>
                              {!activeResult.dissertation ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={async () => {
                                    const synthesisData = JSON.stringify({
                                      title: activeResult.report?.title || query,
                                      executiveSummary: activeResult.report?.executiveSummary || "",
                                      keyInsights: activeResult.report?.keyFindings || [],
                                      sections: activeResult.report?.detailedAnalysis ? [{ heading: "Analysis", content: activeResult.report.detailedAnalysis }] : [],
                                    });
                                    try {
                                      const response = await fetch("/api/dissertation", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({
                                          synthesisData,
                                          query,
                                        }),
                                      });
                                      const data = await response.json();
                                      if (data.success && data.dissertation) {
                                        setResult({
                                          ...activeResult,
                                          dissertation: data.dissertation,
                                        } as ResearchResult);
                                      }
                                    } catch (err) {
                                      console.error("Failed to generate dissertation:", err);
                                    }
                                  }}
                                >
                                  <FileText className="w-4 h-4 mr-2" />
                                  Generate
                                </Button>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={async () => {
                                    const synthesisData = JSON.stringify({
                                      title: activeResult.report?.title || query,
                                      executiveSummary: activeResult.report?.executiveSummary || "",
                                      keyInsights: activeResult.report?.keyFindings || [],
                                      sections: activeResult.report?.detailedAnalysis ? [{ heading: "Analysis", content: activeResult.report.detailedAnalysis }] : [],
                                    });
                                    try {
                                      const response = await fetch("/api/dissertation", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({
                                          synthesisData,
                                          query,
                                        }),
                                      });
                                      const data = await response.json();
                                      if (data.success && data.dissertation) {
                                        setResult({
                                          ...activeResult,
                                          dissertation: data.dissertation,
                                        } as ResearchResult);
                                      }
                                    } catch (err) {
                                      console.error("Failed to regenerate dissertation:", err);
                                    }
                                  }}
                                >
                                  <RefreshCw className="w-4 h-4 mr-2" />
                                  Regenerate
                                </Button>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent>
<Accordion
                              type='single'
                              collapsible
                              className='w-full'
                            >
                              {activeResult?.dissertation?.chapters && activeResult.dissertation.chapters.length > 0 ? (
                                activeResult.dissertation.chapters.map(
                                  (chapter) => (
                                    <AccordionItem
                                      key={chapter.number}
                                      value={`chapter-${chapter.number}`}
                                    >
                                      <AccordionTrigger>
                                        Chapter {chapter.number}: {chapter.title || 'Untitled'}
                                      </AccordionTrigger>
                                      <AccordionContent>
                                        <p className='text-muted-foreground leading-relaxed whitespace-pre-wrap'>
                                          {safeRender(chapter.content) || 'No content available'}
                                        </p>
                                      </AccordionContent>
                                    </AccordionItem>
                                  ),
                                )
                              ) : (
                                <div className='text-center py-8 text-muted-foreground'>
                                  <FileText className='w-12 h-12 mx-auto mb-3 opacity-50' />
                                  <p>No dissertation available</p>
                                  <p className='text-xs mt-1'>Click Generate to create one</p>
                                </div>
                              )}
                            </Accordion>
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="synopsis">
                        <Card className="glass-card border-white/5">
                          <CardHeader>
                            <CardTitle>
                              {activeResult.synopsis?.title ||
                                "Research Synopsis"}
                            </CardTitle>
                            <CardDescription>
                              Concise overview of the dissertation
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <h4 className="font-medium mb-2">Introduction</h4>
                              <p className="text-muted-foreground text-sm">
                                {activeResult.synopsis?.introduction || 'No introduction available'}
                              </p>
                            </div>

                            <div>
                              <h4 className="font-medium mb-2">Objectives</h4>
                              <ul className="space-y-1">
                                {(activeResult?.synopsis?.objectives || []).map(
                                  (obj, i) => (
                                    <li
                                      key={i}
                                      className="text-sm text-muted-foreground flex items-start gap-2"
                                    >
                                      <Target className="w-4 h-4 text-violet-500 mt-0.5" />
                                      {safeRender(obj)}
                                    </li>
                                  ),
                                )}
                              </ul>
                            </div>

                            <div>
                              <h4 className="font-medium mb-2">Chapter Plan</h4>
                              <div className="space-y-2">
                                {(activeResult?.synopsis?.chapterPlan || []).map(
                                  (ch, idx) => (
                                    <div
                                      key={ch?.chapter || idx}
                                      className="p-3 bg-white/5 rounded-lg"
                                    >
                                      <span className="text-violet-500 font-medium">
                                        Chapter {ch?.chapter || idx + 1}:{" "}
                                      </span>
                                      <span className="text-sm">
                                        {ch?.title || 'Untitled'}
                                      </span>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        {ch?.description || ''}
                                      </p>
                                    </div>
                                  ),
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="progress">
                        <Card className="glass-card border-white/5">
                          <CardHeader>
                            <CardTitle>Progress Reports</CardTitle>
                            <CardDescription>
                              Project timeline:{" "}
                              {activeResult.progressReports?.totalProgress || 0}
                              % complete
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="mb-4">
                              <Progress
                                value={
                                  activeResult.progressReports?.totalProgress ||
                                  0
                                }
                                className="h-2"
                              />
                            </div>
                            <Accordion
                              type="single"
                              collapsible
                              className="w-full"
                            >
                              {activeResult?.progressReports?.reports && activeResult.progressReports.reports.length > 0 ? (
                                activeResult.progressReports.reports.map(
                                  (report) => (
                                    <AccordionItem
                                      key={report.reportNumber}
                                      value={`report-${report.reportNumber}`}
                                    >
                                      <AccordionTrigger className="hover:no-underline">
                                        <div className="flex items-center gap-3">
                                          <Badge
                                            variant={
                                              report.status === "COMPLETED"
                                                ? "success"
                                                : report.status === "IN PROGRESS"
                                                  ? "warning"
                                                  : "secondary"
                                            }
                                          >
                                            {report.status}
                                          </Badge>
                                          <span>
                                            Report {report.reportNumber}:{" "}
                                            {report.title}
                                          </span>
                                        </div>
                                      </AccordionTrigger>
                                      <AccordionContent>
                                        <div className="space-y-3">
                                          <p className="text-sm text-muted-foreground">
                                            <strong>Period:</strong>{" "}
                                            {report.period}
                                          </p>
                                          {(report.sections || []).map((section, i) => (
                                            <div key={i}>
                                              <h5 className="text-sm font-medium">
                                                {section?.heading || ''}
                                              </h5>
                                              <p className="text-sm text-muted-foreground mt-1">
                                                {safeRender(section?.content)}
                                              </p>
                                            </div>
                                          ))}
                                          {(report.completedTasks?.length || 0) > 0 && (
                                            <div>
                                              <h5 className="text-sm font-medium text-green-500">
                                                Completed Tasks
                                              </h5>
                                              <ul className="mt-1 space-y-1">
                                                {(report.completedTasks || []).map(
                                                  (task, i) => (
                                                    <li
                                                      key={i}
                                                      className="text-sm text-muted-foreground flex items-center gap-2"
                                                    >
                                                      <CheckCircle2 className="w-3 h-3 text-green-500" />
                                                      {safeRender(task)}
                                                    </li>
                                                  ),
                                                )}
                                              </ul>
                                            </div>
                                          )}
                                        </div>
                                      </AccordionContent>
                                    </AccordionItem>
                                  ),
                                )
                              ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                  <p>No progress reports available</p>
                                  <p className="text-xs mt-1">Click Generate to create one</p>
                                </div>
                              )}
                            </Accordion>
                          </CardContent>
                        </Card>
                      </TabsContent>
                    </Tabs>
                  </motion.div>
                )}
                {!isLoading && !activeResult && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-24"
                  >
                    <div className="relative mb-8">
                      <div className="w-32 h-32 rounded-full bg-gradient-to-br from-violet-600/20 to-purple-600/20 flex items-center justify-center">
                        <Brain className="w-16 h-16 text-violet-500" />
                      </div>
                      <div className="absolute inset-0 rounded-full border-2 border-dashed border-violet-500/30 animate-pulse" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">
                      Ready to Research
                    </h2>
                    <p className="text-muted-foreground text-center max-w-md">
                      Enter your research query on the left panel to start the
                      autonomous AI research process. Our multi-agent system
                      will analyze, validate, and synthesize information for
                      you.
                    </p>
                    <div className="flex items-center gap-4 mt-8">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        Planner Agent
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                        Research Agent
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="w-2 h-2 rounded-full bg-violet-500" />
                        Synthesis Agent
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              )}
            </div>
          </div>
        </main>
        </div>
        <Dialog open={showHistory} onOpenChange={setShowHistory}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Research History
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-2 max-h-96 overflow-auto">
              {history.length > 0 ? (
                history.map((item) => (
                  <div
                    key={item._id}
                    className="p-3 bg-white/5 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
                    onClick={async () => {
                      try {
                        const response = await fetch(`/api/research/history?id=${item._id}`);
                        const data = await response.json();
                        if (data.success && data.research) {
                          const r = data.research;
                          const researchData = {
                            report: r.reportResult ? {
                              title: r.reportResult.title,
                              executiveSummary: r.reportResult.executiveSummary,
                              introduction: r.reportResult.introduction,
                              keyFindings: r.reportResult.keyFindings,
                              detailedAnalysis: r.reportResult.detailedAnalysis,
                              implications: r.reportResult.implications,
                              limitations: r.reportResult.limitations,
                              conclusion: r.reportResult.conclusion,
                              references: r.reportResult.references,
                              markdown: r.reportResult.markdown,
                            } : null,
                            dissertation: r.dissertationResult || null,
                            synopsis: r.synopsisResult || null,
                            progressReports: r.progressReports || null,
                            debate: r.debateResult ? {
                              pro: r.debateResult.forPosition?.arguments?.slice(0, 5) || [],
                              con: r.debateResult.againstPosition?.arguments?.slice(0, 5) || [],
                              judge: {
                                verdict: r.debateResult.judgeAnalysis?.reasoning || "",
                                reasoning: r.debateResult.judgeAnalysis?.reasoning || "",
                                winner: (r.debateResult.judgeAnalysis?.winner === "tie" ? "neutral" : r.debateResult.judgeAnalysis?.winner) || "neutral",
                                score: r.debateResult.judgeAnalysis?.score || { pro: 50, con: 50 },
                                keyInsights: r.debateResult.judgeAnalysis?.keyInsights || [],
                              },
                              balancedConclusion: r.debateResult.balancedConclusion || "",
                            } : null,
                            confidenceScore: r.confidenceScore || 0,
                            trustScore: r.trustScore || 0,
                            plagiarismScore: r.plagiarismScore || 0,
                            sourceReliability: r.sourceReliability || 0,
                            contradictionCount: r.contradictionCount || 0,
                            sources: [],
                            graphData: r.graphData || { nodes: [], edges: [] },
                            executionTime: r.executionTime || 0,
                          };
                          setResult(researchData as any);
                          setQuery(r.query);
                          setShowHistory(false);
                          toast({ title: "Research loaded", description: r.query, variant: "success" });
                        }
                      } catch (err) {
                        toast({ title: "Failed to load research", variant: "error" });
                      }
                    }}
                  >
                    <p className="font-medium text-sm">{item.query}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded ${item.confidenceScore >= 70 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {item.confidenceScore}% confidence
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No research history found</p>
                  <p className="text-xs mt-1">Complete a research to see it here</p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
        <Dialog open={showAnalytics} onOpenChange={setShowAnalytics}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Analytics Dashboard
              </DialogTitle>
            </DialogHeader>
            {analytics ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="bg-gradient-to-br from-violet-500/20 to-violet-600/10 border-violet-500/20">
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 text-violet-400 mb-1">
                        <FileText className="w-4 h-4" />
                        <span className="text-xs">Total Research</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{analytics.totalResearch}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border-blue-500/20">
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 text-blue-400 mb-1">
                        <Shield className="w-4 h-4" />
                        <span className="text-xs">Avg Confidence</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{analytics.avgConfidence}%</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/10 border-cyan-500/20">
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 text-cyan-400 mb-1">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs">Avg Time</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{(analytics.avgExecutionTime / 1000).toFixed(1)}s</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-green-500/20 to-green-600/10 border-green-500/20">
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 text-green-400 mb-1">
                        <Calendar className="w-4 h-4" />
                        <span className="text-xs">Last 7 Days</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{analytics.recent7Days}</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-white/5 border-white/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Research Depth Distribution</CardTitle>
                    </CardHeader>
                    <CardContent className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: "Basic", value: analytics.depthCounts.basic },
                              { name: "Medium", value: analytics.depthCounts.medium },
                              { name: "Deep", value: analytics.depthCounts.deep },
                            ]}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            paddingAngle={4}
                            dataKey="value"
                            label={({ name, value }) => `${name}: ${value}`}
                          >
                            <Cell fill="#3b82f6" />
                            <Cell fill="#8b5cf6" />
                            <Cell fill="#a855f7" />
                          </Pie>
                          <Tooltip
                            contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }}
                            itemStyle={{ color: "#f3f4f6" }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card className="bg-white/5 border-white/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Confidence Score Trend</CardTitle>
                    </CardHeader>
                    <CardContent className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={analytics.topQueries.slice(0, 8).map((q, i) => ({ name: `R${i + 1}`, confidence: q.confidenceScore }))}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                          <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                          <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
                          <Tooltip
                            contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }}
                            itemStyle={{ color: "#f3f4f6" }}
                          />
                          <Line type="monotone" dataKey="confidence" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: "#8b5cf6", r: 4 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>

                <Card className="bg-white/5 border-white/10">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Research Activity (Last 12 Months)</CardTitle>
                  </CardHeader>
                  <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.last12Months}>
                        <defs>
                          <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} />
                        <YAxis stroke="#9ca3af" fontSize={11} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }}
                          itemStyle={{ color: "#f3f4f6" }}
                        />
                        <Area type="monotone" dataKey="count" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorActivity)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-white/5 border-white/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Research by Depth (Bar Chart)</CardTitle>
                    </CardHeader>
                    <CardContent className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                          { name: "Basic", count: analytics.depthCounts.basic },
                          { name: "Medium", count: analytics.depthCounts.medium },
                          { name: "Deep", count: analytics.depthCounts.deep },
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                          <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                          <YAxis stroke="#9ca3af" fontSize={12} />
                          <Tooltip
                            contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }}
                            itemStyle={{ color: "#f3f4f6" }}
                          />
                          <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card className="bg-white/5 border-white/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Recent Research Queries</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 max-h-48 overflow-auto">
                        {analytics.topQueries.slice(0, 6).map((q, i) => (
                          <div key={i} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm truncate font-medium">{q.query}</p>
                              <p className="text-xs text-muted-foreground">{new Date(q.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className={`text-lg font-bold ${q.confidenceScore >= 70 ? 'text-green-400' : q.confidenceScore >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                              {q.confidenceScore}%
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Loading analytics...</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
        <ToastContainer />
        
        <footer className="border-t border-white/5 py-4 md:py-6 mt-auto">
          <div className="container mx-auto px-3 md:px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-2 md:gap-4 text-xs md:text-sm text-muted-foreground">
              <p>© 2026 ResearchOS. Built by Vishal Singh.</p>
              <div className="flex items-center gap-3 md:gap-4">
                <a href="https://github.com/wVishal007" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">GitHub</a>
                <a href="https://linkedin.com/in/vishal-singh-188013324" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">LinkedIn</a>
                <a href="https://vishal4u.vercel.app" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">Portfolio</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
