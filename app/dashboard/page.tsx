"use client";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Brain, Loader2, AlertCircle, Zap, History, TrendingUp, LogOut, User, FileSearch, BookOpen, BarChart3, Database, Users, Globe, UserPlus, MessageSquare, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToastContainer, toast } from "@/components/Toast";
import { FollowButton } from "@/components/FollowButton";
import { ResearchDepth } from "@/lib/types/dashboard";

import { useDashboardState } from "./hooks/useDashboardState";
import { StatsSection } from "./components/StatsSection";
import { GraphSection } from "./components/GraphSection";
import { TrustSection } from "./components/TrustSection";
import { SavedQueriesSection } from "./components/SavedQueriesSection";
import { HistoryList } from "./components/HistoryList";
import ResearchProgress from "@/components/ResearchProgress";
import { PaperFinder } from "@/components/dashboard/PaperFinder";
import DebateMode from "./components/DebateMode";
import { ReportTab } from "./sections/ReportTab";
import { SourcesTab } from "./sections/SourcesTab";
import { DissertationTab } from "./sections/DissertationTab";
import { SynopsisTab } from "./sections/SynopsisTab";
import { ProgressTab } from "./sections/ProgressTab";
import { InsightsTab } from "./components/InsightsTab";
import { CommunitySection } from "./components/CommunitySection";
import { PdfChatSection } from "@/components/PdfChatSection";
import { WebScraper } from "@/components/WebScraper";

const SIDEBAR_TABS = [
  { id: "research", icon: FileSearch, label: "Research" },
  { id: "insights", icon: BarChart3, label: "Insights" },
  { id: "community", icon: Users, label: "Community" },
  { id: "discover", icon: UserPlus, label: "Discover" },
  { id: "papers", icon: BookOpen, label: "Papers" },
  { id: "history", icon: History, label: "History" },
  { id: "published", icon: Globe, label: "Published" },
  { id: "pdf-chat", icon: MessageSquare, label: "PDF Chat" },
  { id: "scraper", icon: Globe, label: "Web Scraper" },
];

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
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
      return;
    }
    const sUser = session.user as any;
    if (sUser?.faceIdEnabled && !sUser?.faceVerified) {
      router.push("/auth/face-verify");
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

      <header className="border-b border-border bg-background/50 backdrop-blur-xl sticky top-0 z-50">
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
                <h1 className="text-base md:text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-white/80 bg-clip-text text-transparent">ResearchOS</h1>
                <p className="text-xs text-muted-foreground hidden md:block">Autonomous AI Research</p>
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <Button variant="ghost" size="icon" onClick={() => { setActiveSideTab("history"); loadAnalytics(); }} title="Analytics">
                <TrendingUp className="w-4 h-4" />
              </Button>
               <Button variant="ghost" size="sm" onClick={() => setTestMode(!testMode)} className={testMode ? "text-green-600 dark:text-green-500" : ""}>
                <Zap className="w-4 h-4 mr-1" />Test
              </Button>
              {session ? (
                <div className="relative flex items-center gap-2">
                  <button onClick={() => setMenuOpen(!menuOpen)} className="focus:outline-none">
                    {session.user?.image ? <img src={session.user.image} className="w-8 h-8 rounded-full hover:opacity-80 transition-opacity" alt="Profile" /> :
                      <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center hover:opacity-80 transition-opacity"><User className="w-4 h-4 text-white" /></div>}
                  </button>
                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                      <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-white/10 bg-background/95 backdrop-blur-xl shadow-xl z-50 py-1">
                        <Link href="/dashboard/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent transition-colors">
                          <User className="w-4 h-4" /> Profile
                        </Link>
                        <Link href="/dashboard/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent transition-colors">
                          <Settings className="w-4 h-4" /> Settings
                        </Link>
                        <hr className="border-white/10 my-1" />
                        <button onClick={async () => { setMenuOpen(false); await signOut({ redirect: false }); router.push("/auth/signin"); router.refresh(); }} className="flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-accent transition-colors w-full text-left">
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : <Link href="/auth/signin"><Button variant="premium" size="sm">Sign In</Button></Link>}
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative">
        {sidebarOpen && (
          <>
            <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
             <aside className="fixed md:relative inset-y-0 left-0 z-40 w-56 sm:w-64 min-h-[calc(100vh-73px)] border-r border-border bg-background/95 backdrop-blur-xl p-3 space-y-2 overflow-y-auto">
              <div className="flex justify-between items-center mb-2 md:hidden">
                <span className="text-sm font-medium">Menu</span>
                <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)}>✕</Button>
              </div>
              {SIDEBAR_TABS.map(tab => (
                <button key={tab.id} onClick={() => setActiveSideTab(tab.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-left ${activeSideTab === tab.id ? "bg-violet-500/20 text-violet-600 dark:text-violet-400" : "hover:bg-accent text-muted-foreground"}`}>
                  <tab.icon className="w-4 h-4 shrink-0" /><span className="text-sm">{tab.label}</span>
                </button>
              ))}
            </aside>
          </>
        )}

        <main className="flex-1 w-full min-w-0">
          <div className="container mx-auto px-2 sm:px-3 md:px-4 lg:px-6 py-4 md:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4 lg:gap-6">
              {/* Left Panel */}
              <div className="lg:col-span-4 xl:col-span-3 space-y-3 md:space-y-4 order-2 lg:order-1">
                <Card className="glass-card border-white/5">
                  <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-lg">🔬 Research</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <Input placeholder="Ask anything..." value={query} onChange={e => setQuery(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleStartResearch()} className="bg-white/5" disabled={isLoading} />
                    {validationError && <p className="text-xs text-red-500">{validationError}</p>}
                    <div className="flex items-center justify-between">
                      <Select value={depth} onValueChange={v => setDepth(v as ResearchDepth)}>
                        <SelectTrigger className="w-full sm:w-[120px]"><SelectValue /></SelectTrigger>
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

              {/* Main Content */}
              <div className="lg:col-span-8 xl:col-span-9 space-y-4 md:space-y-6 order-1 lg:order-2 min-w-0">
                {activeSideTab === "insights" ? (
                  <InsightsTab />
                ) : activeSideTab === "community" ? (
                  <CommunitySection />
                  ) : activeSideTab === "discover" ? (
                  <DiscoverSection />
                  ) : activeSideTab === "scraper" ? <WebScraper /> : activeSideTab === "pdf-chat" ? <PdfChatSection /> : activeSideTab === "papers" ? <PaperFinder /> : activeSideTab === "published" ? (
                    <PublishedContent />
                  ) :
                  result ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                      <div className="flex items-center justify-between">
                        <StatsSection result={result} />
                        <PublishButton result={result} />
                      </div>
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
                    <div className="flex flex-col items-center justify-center py-12 md:py-24 text-center">
                      <div className="text-4xl md:text-6xl mb-4">🔬</div>
                      <h2 className="text-xl md:text-2xl font-bold mb-2">Ready to Research</h2>
                      <p className="text-muted-foreground max-w-md text-sm md:text-base">Enter your research query to start the autonomous AI research process.</p>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}

function PublishButton({ result }: { result: any }) {
  const [isPublished, setIsPublished] = useState(result?.published || false);
  const [isLoading, setIsLoading] = useState(false);

  const handleTogglePublish = async () => {
    if (!result?.id) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/research/${result.id}/publish`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (data.success) {
        setIsPublished(data.published);
        toast({
          title: data.published ? "Research published!" : "Research unpublished",
          variant: data.published ? "success" : "warning",
        });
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
    <Button
      onClick={handleTogglePublish}
      disabled={isLoading}
      variant={isPublished ? "outline" : "default"}
      size="sm"
      className={isPublished ? "" : "bg-violet-600 hover:bg-violet-500"}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
      ) : isPublished ? (
        "Unpublish"
      ) : (
        "Publish Research"
      )}
    </Button>
  );
}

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
      if (data.success) {
        setResults(data.users || []);
      } else {
        setResults([]);
      }
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="glass-card border-white/5">
        <CardContent className="pt-6">
          <h2 className="text-xl font-bold mb-4">Find People</h2>
          <div className="flex gap-2">
            <Input
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="bg-white/5"
            />
            <Button onClick={handleSearch} disabled={isSearching || searchTerm.length < 2}>
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
            </Button>
          </div>
          {hasSearched && !isSearching && results.length === 0 && (
            <p className="text-center text-muted-foreground py-4">No users found.</p>
          )}
        </CardContent>
      </Card>

      {results.length > 0 && (
        <div className="grid gap-3">
          {results.map((user) => (
            <Card key={user.id} className="glass-card border-white/5">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    {user.image ? (
                      <img src={user.image} className="w-10 h-10 rounded-full object-cover" alt="" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <Link href={`/user/${user.id}`} className="font-semibold text-sm hover:text-violet-500 transition-colors">
                        {user.name}
                      </Link>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <FollowButton targetUserId={user.id} initialFollowing={false} size="sm" />
                    <Link href={`/user/${user.id}`}>
                      <Button variant="ghost" size="sm">Profile</Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function PublishedContent() {
  const [published, setPublished] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPublished();
  }, []);

  const fetchPublished = async () => {
    try {
      const res = await fetch("/api/research/published");
      const data = await res.json();
      if (data.success) {
        setPublished(data.research);
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Published Research Feed</h2>
        <Link href="/dashboard/published">
          <Button variant="outline" size="sm">View All</Button>
        </Link>
      </div>

      {published.length > 0 ? (
        published.slice(0, 10).map((item) => (
          <Card key={item.id} className="glass-card border-white/5">
            <CardContent className="p-5">
              <Link href={`/research/${item.id}`}>
                <h3 className="font-semibold mb-2 hover:text-violet-400 transition-colors">{item.title || item.query}</h3>
              </Link>
              {item.summary && (
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{item.summary}</p>
              )}
              {item.author && (
                <div className="flex items-center gap-2 mb-3">
                  {item.author.image ? (
                    <img src={item.author.image} className="w-6 h-6 rounded-full object-cover" alt="" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center text-[10px] text-white font-medium">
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
                  <TrendingUp className="w-4 h-4" />
                  {item.confidenceScore}%
                </span>
                <span className="flex items-center gap-1">
                  <Globe className="w-4 h-4" />
                  {new Date(item.publishedAt || item.createdAt).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <p className="text-center text-muted-foreground py-8">No published research yet.</p>
      )}
    </div>
  );
}
