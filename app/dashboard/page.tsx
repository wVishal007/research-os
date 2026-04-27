"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Brain, Loader2, AlertCircle, Zap, History, TrendingUp, LogOut, User, FileSearch, BookOpen, BarChart3, Database, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToastContainer, toast } from "@/components/Toast";
import { ResearchDepth } from "@/lib/types/dashboard";

import { useDashboardState } from "./hooks/useDashboardState";
import { StatsSection } from "./components/StatsSection";
import { GraphSection } from "./components/GraphSection";
import { TrustSection } from "./components/TrustSection";
import { SavedQueriesSection } from "./components/SavedQueriesSection";
import { HistoryList } from "./components/HistoryList";
import ResearchProgress from "@/components/ResearchProgress";
import { PaperFinder } from "@/components/dashboard/PaperFinder";
import { DataInsightEngine } from "@/components/dashboard/DataInsight";
import DebateMode from "./components/DebateMode";
import { ReportTab } from "./sections/ReportTab";
import { SourcesTab } from "./sections/SourcesTab";
import { DissertationTab } from "./sections/DissertationTab";
import { SynopsisTab } from "./sections/SynopsisTab";
import { ProgressTab } from "./sections/ProgressTab";
import { MLAnalysisSection } from "./components/MLAnalysisSection";
import { CommunitySection } from "./components/CommunitySection";

const SIDEBAR_TABS = [
  { id: "research", icon: FileSearch, label: "Research" },
  { id: "ml", icon: Database, label: "Dataset ML" },
  { id: "community", icon: Users, label: "Community" },
  { id: "papers", icon: BookOpen, label: "Papers" },
  { id: "insights", icon: BarChart3, label: "Insights" },
  { id: "history", icon: History, label: "History" },
];

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("research");
  const [activeSideTab, setActiveSideTab] = useState("research");
  
  const {
    query, setQuery,
    depth, setDepth,
    isLoading, currentStatus, progress,
    result: activeResult, displayedResult,
    error,
    sourcesCount, stageMessage, stageDetail,
    liveGraphData,
    testMode, setTestMode,
    validationError, handleStartResearch,
    loadHistory, loadSavedQueries, loadAnalytics,
    handleLoadHistory,
    history, savedQueries
  } = useDashboardState();

  const result = displayedResult || activeResult;

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/auth/signin");
    }
  }, [session, status, router]);

  useEffect(() => {
    loadSavedQueries();
    if (session) { loadAnalytics(); loadHistory(); }
  }, [session, loadSavedQueries, loadAnalytics, loadHistory]);

  const handleDeleteQuery = async (id: string) => {
    try { await fetch(`/api/research/queries/${id}`, { method: "DELETE" }); loadSavedQueries(); }
    catch (err) { console.error("Delete error:", err); }
  };

  const exportMarkdown = () => {
    if (!result?.report) return;
    const blob = new Blob([result.report.markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `research-${Date.now()}.md`; a.click();
    URL.revokeObjectURL(url);
  };

  const openFullReport = async () => {
    if (!result) return;
    try {
      const response = await fetch("/api/report", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          query, report: result.report, dissertation: result.dissertation, 
          synopsis: result.synopsis, confidenceScore: result.confidenceScore, 
          sources: result.sources, executionTime: result.executionTime 
        }),
      });
      const data = await response.json();
      if (data.success) window.open(URL.createObjectURL(new Blob([data.html], { type: "text/html" })), "_blank");
    } catch (err) { console.error("Report error:", err); }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="fixed inset-0 bg-gradient-to-br from-violet-900/10 via-transparent to-blue-900/10 pointer-events-none" />
      
      <header className="border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-3 md:px-4 lg:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-3">
              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)} className="mr-1 md:mr-2">
                {sidebarOpen ? <History className="w-4 h-4" /> : <History className="w-4 h-4" />}
              </Button>
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                <Brain className="w-4 h-4 md:w-6 md:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-base md:text-xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">ResearchOS</h1>
                <p className="text-xs text-muted-foreground hidden md:block">Autonomous AI Research</p>
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <Button variant="ghost" size="icon" onClick={() => { setActiveSideTab("history"); loadAnalytics(); }} title="Analytics">
                <TrendingUp className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setTestMode(!testMode)} className={testMode ? "text-green-500" : ""}>
                <Zap className="w-4 h-4 mr-1" />Test
              </Button>
              {session ? (
                <div className="flex items-center gap-2">
                  {session.user?.image ? <img src={session.user.image} className="w-8 h-8 rounded-full" alt="Profile" /> : 
                    <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center"><User className="w-4 h-4 text-white" /></div>}
                  <Button variant="ghost" size="icon" onClick={async () => { await signOut({ redirect: false }); router.push("/auth/signin"); router.refresh(); }}><LogOut className="w-4 h-4" /></Button>
                </div>
              ) : <Link href="/auth/signin"><Button variant="premium" size="sm">Sign In</Button></Link>}
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {sidebarOpen && (
          <aside className="w-48 md:w-56 lg:w-64 min-h-[calc(100vh-73px)] border-r border-white/5 bg-background/50 p-2 md:p-4 space-y-2 fixed md:relative z-40">
            {SIDEBAR_TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveSideTab(tab.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeSideTab === tab.id ? "bg-violet-500/20 text-violet-400" : "hover:bg-white/5 text-muted-foreground"}`}>
                <tab.icon className="w-4 h-4" /><span className="text-sm">{tab.label}</span>
              </button>
            ))}
          </aside>
        )}

        <main className="flex-1 container mx-auto px-2 md:px-4 lg:px-6 py-4 md:py-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
            <div className="lg:col-span-4 xl:col-span-3 space-y-4 order-2 lg:order-1">
              <Card className="glass-card border-white/5">
                <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-lg">🔬 Research</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <Input placeholder="Ask anything..." value={query} onChange={e => setQuery(e.target.value)} 
                    onKeyDown={e => e.key === "Enter" && handleStartResearch()} className="bg-white/5" disabled={isLoading} />
                  {validationError && <p className="text-xs text-red-500">{validationError}</p>}
                  <div className="flex items-center justify-between">
                    <Select value={depth} onValueChange={v => setDepth(v as ResearchDepth)}>
                      <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">Basic</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="deep">Deep</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={handleStartResearch} disabled={isLoading || !query.trim()}>
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {isLoading && <Card className="glass-card border-white/5">
                <CardHeader><CardTitle className="flex items-center gap-2">🧠 Research Progress</CardTitle></CardHeader>
                <CardContent><ResearchProgress status={currentStatus} progress={progress} sourcesCount={sourcesCount} error={error} stageMessage={stageMessage} detail={stageDetail} /></CardContent>
              </Card>}

              {error && <Card className="border-red-500/20 bg-red-500/5">
                <CardContent className="pt-6"><div className="flex items-center gap-2 text-red-500"><AlertCircle className="w-5 h-5" /><span>{error}</span></div></CardContent>
              </Card>}

              <SavedQueriesSection onDelete={handleDeleteQuery} />
              <HistoryList history={history} onLoad={handleLoadHistory} />
            </div>

            <div className="lg:col-span-8 xl:col-span-9 space-y-6 order-1 lg:order-2">
              {activeSideTab === "ml" ? (
                <MLAnalysisSection />
              ) : activeSideTab === "community" ? (
                <CommunitySection />
              ) : activeSideTab === "insights" ? <DataInsightEngine /> : 
               activeSideTab === "papers" ? <PaperFinder /> : 
               result ? (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                  <StatsSection result={result} />
                  <GraphSection nodes={result.graphData?.nodes || liveGraphData.nodes} edges={result.graphData?.edges || liveGraphData.edges} isLoading={isLoading} />
                  <TrustSection result={result} />
                  
                  <Tabs defaultValue="report" className="space-y-4">
                    <TabsList className="bg-white/5 flex overflow-x-auto">
                      <TabsTrigger value="report">Report</TabsTrigger>
                      <TabsTrigger value="sources">Sources</TabsTrigger>
                      <TabsTrigger value="debate">Debate</TabsTrigger>
                      <TabsTrigger value="dissertation">Dissertation</TabsTrigger>
                      <TabsTrigger value="synopsis">Synopsis</TabsTrigger>
                      <TabsTrigger value="progress">Progress</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="report"><ReportTab result={result} onOpenReport={openFullReport} onDownload={() => {}} onExportMarkdown={exportMarkdown} /></TabsContent>
                    <TabsContent value="sources"><SourcesTab result={result} /></TabsContent>
                    <TabsContent value="debate">{result.debate ? <DebateMode debateData={result.debate} /> : <div className="text-center py-8 text-muted-foreground">No debate analysis</div>}</TabsContent>
                    <TabsContent value="dissertation"><DissertationTab result={result} /></TabsContent>
                    <TabsContent value="synopsis"><SynopsisTab result={result} /></TabsContent>
                    <TabsContent value="progress"><ProgressTab result={result} /></TabsContent>
                  </Tabs>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="text-6xl mb-4">🔬</div>
                  <h2 className="text-2xl font-bold mb-2">Ready to Research</h2>
                  <p className="text-muted-foreground max-w-md">Enter your research query to start the autonomous AI research process.</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}