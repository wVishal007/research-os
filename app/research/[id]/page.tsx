"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Loader2,
  TrendingUp,
  Globe,
  BookOpen,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  FileText,
  ExternalLink,
  User,
  Zap,
  Layers,
  Lightbulb,
  Scale,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: "easeOut" } },
};

function ScoreRing({ value, label, color }: { value: number; label: string; color: string }) {
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20 sm:w-24 sm:h-24">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="4" className="text-white/5" />
          <circle
            cx="40" cy="40" r="36" fill="none" strokeWidth="4"
            stroke={color}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg sm:text-xl font-bold">{value}%</span>
        </div>
      </div>
      <span className="text-xs sm:text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

function MetricPill({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="glass-card rounded-xl p-3 sm:p-4 flex items-center gap-3 border-white/5 hover:neon-glow-cyan hover:scale-[1.03] transition-all duration-300">
      <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm sm:text-base font-semibold truncate">{value}</p>
      </div>
    </div>
  );
}

function SourceCard({ source, index }: { source: { title: string; url?: string; snippet?: string }; index: number }) {
  return (
    <motion.div variants={fadeUp} className="glass-card rounded-xl p-4 border-white/5 hover:border-cyan-500/20 hover:scale-[1.02] transition-all duration-300">
      <div className="flex items-start gap-3">
        <span className="text-sm font-mono text-cyan-400 mt-0.5 shrink-0">#{index + 1}</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium mb-1 truncate">{source.title || "Untitled Source"}</p>
          {source.snippet && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{source.snippet}</p>
          )}
          {source.url && (
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              {new URL(source.url).hostname}
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function ResearchDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [research, setResearch] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchResearch();
  }, [id]);

  const fetchResearch = async () => {
    try {
      const res = await fetch(`/api/research/${id}`);
      const data = await res.json();
      if (data.success) {
        setResearch(data.research);
      } else {
        setError(data.error || "Failed to load research");
      }
    } catch {
      setError("Failed to load research");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
          <p className="text-muted-foreground text-sm">Loading research...</p>
        </div>
      </div>
    );
  }

  if (error || !research) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md px-4">
          <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-amber-500" />
          <h2 className="text-2xl font-bold mb-2">Research Not Found</h2>
          <p className="text-muted-foreground mb-6">{error || "This research doesn't exist or has been removed."}</p>
          <Link href="/dashboard/published">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Published Research
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const { report, debate, sources } = research;
  const reportSections = report?.sections || [];

  return (
    <ErrorBoundary>
    <div className="min-h-screen particle-field">
      <div className="fixed inset-0 bg-[#050510] pointer-events-none" />
      <div className="fixed inset-0 neon-grid-overlay pointer-events-none" />
      <div className="fixed inset-0 matrix-rain pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/5 via-transparent to-transparent pointer-events-none" />

      <header className="border-b border-border bg-background/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/published">
              <Button variant="ghost" size="icon" className="shrink-0">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-bold truncate">{report?.title || research.query}</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 sm:py-8 lg:py-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="max-w-5xl mx-auto space-y-6 sm:space-y-8"
        >

          {/* Hero Section */}
          <motion.div variants={fadeUp}>
            <div className="gradient-border glass-card rounded-2xl p-6 sm:p-8 lg:p-10 scanline-overlay holographic-shimmer">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <Badge variant="secondary" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
                      <Zap className="w-3 h-3 mr-1" />
                      {research.depth || "Standard"} Research
                    </Badge>
                    {research.status && (
                      <Badge variant="outline" className="border-emerald-500/20 text-emerald-400">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        {research.status}
                      </Badge>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-400 bg-clip-text text-transparent mb-4 drop-shadow-lg glitch-text">
                    {report?.title || research.query}
                  </h1>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm text-muted-foreground">
                    {research.author ? (
                      <div className="flex items-center gap-2">
                        {research.author.image ? (
                          <Image src={research.author.image} alt={research.author.name} width={24} height={24} className="w-6 h-6 rounded-full object-cover" />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-cyan-600 flex items-center justify-center">
                            <User className="w-3 h-3 text-white" />
                          </div>
                        )}
                        <Link href={`/user/${research.author.id}`} className="hover:text-cyan-400 transition-colors">
                          {research.author.name || "Anonymous"}
                        </Link>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>Anonymous</span>
                      </div>
                    )}

                    <span className="hidden sm:inline text-white/10">|</span>

                    <span className="flex items-center gap-1">
                      <Globe className="w-4 h-4" />
                      {new Date(research.publishedAt || research.createdAt).toLocaleDateString("en-US", {
                        year: "numeric", month: "long", day: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 self-center sm:self-start">
                  <div className={`p-1 rounded-full ${research.confidenceScore >= 80 ? "bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 neon-glow-emerald" : research.confidenceScore >= 60 ? "bg-gradient-to-br from-amber-500/20 to-amber-500/5 neon-glow-amber" : "bg-gradient-to-br from-red-500/20 to-red-500/5 neon-glow-red"}`}>
                    <ScoreRing
                      value={research.confidenceScore}
                      label="Confidence"
                      color={research.confidenceScore >= 80 ? "#10b981" : research.confidenceScore >= 60 ? "#f59e0b" : "#ef4444"}
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Metrics Strip */}
          <motion.div variants={fadeUp}>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <MetricPill icon={<TrendingUp className="w-4 h-4" />} label="Trust Score" value={`${research.trustScore}%`} />
              <MetricPill icon={<BookOpen className="w-4 h-4" />} label="Sources" value={sources?.length || 0} />
              <MetricPill icon={<AlertTriangle className="w-4 h-4" />} label="Contradictions" value={research.contradictionCount ?? 0} />
              <MetricPill icon={<Clock className="w-4 h-4" />} label="Execution Time" value={research.executionTime ? `${research.executionTime.toFixed(1)}s` : "N/A"} />
            </div>
          </motion.div>

          {/* Executive Summary */}
          {report?.executiveSummary && (
            <motion.div variants={fadeUp}>
              <div className="glass-card rounded-2xl p-6 sm:p-8 border-white/5 relative overflow-hidden">
                <div className="absolute -top-6 -left-6 text-6xl sm:text-8xl font-serif text-violet-500/10 leading-none pointer-events-none select-none">
                  &ldquo;
                </div>
                <div className="relative z-10">
                  <h2 className="text-lg sm:text-xl font-bold mb-4 flex items-center gap-2 neon-divider pb-2">
                    <FileText className="w-5 h-5 text-cyan-400 drop-shadow-lg" />
                    Executive Summary
                  </h2>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed typewriter-cursor">
                    {report.executiveSummary}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Key Findings */}
          {report?.keyFindings && report.keyFindings.length > 0 && (
            <motion.div variants={fadeUp}>
              <h2 className="text-lg sm:text-xl font-bold mb-4 flex items-center gap-2 neon-divider pb-2">
                <Lightbulb className="w-5 h-5 text-amber-400 drop-shadow-lg" />
                Key Findings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {report.keyFindings.map((finding: string, idx: number) => (
                  <motion.div
                    key={idx}
                    variants={scaleIn}
                    className="glass-card rounded-xl p-4 sm:p-5 border-white/5 hover:border-cyan-400/30 hover:scale-[1.02] transition-all duration-300 group"
                    style={{ perspective: "800px" }}
                  >
                    <div className="flex items-start gap-3 hover:[transform:rotateX(2deg)_rotateY(4deg)] transition-transform duration-300">
                      <span className="w-6 h-6 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 group-hover:bg-cyan-500/20 transition-colors">
                        {idx + 1}
                      </span>
                      <p className="text-sm sm:text-base text-foreground/90">{finding}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Detailed Analysis - Tabs */}
          {(report?.introduction || report?.detailedAnalysis || report?.implications || reportSections.length > 0) && (
            <motion.div variants={fadeUp}>
              <h2 className="text-lg sm:text-xl font-bold mb-4 flex items-center gap-2 neon-divider pb-2">
                <Layers className="w-5 h-5 text-cyan-400 drop-shadow-lg" />
                Detailed Analysis
              </h2>
              <Tabs defaultValue={reportSections.length > 0 ? reportSections[0]?.heading || "overview" : "overview"} className="w-full">
                <TabsList className="w-full overflow-x-auto flex-nowrap scrollbar-hide bg-white/5 border border-white/10 p-1 mb-4">
                  {reportSections.length > 0 ? (
                    reportSections.map((s: { heading: string; content: string }, i: number) => (
                      <TabsTrigger key={i} value={s.heading} className="text-xs sm:text-sm whitespace-nowrap data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300">
                        {s.heading}
                      </TabsTrigger>
                    ))
                  ) : (
                    <>
                      {report?.introduction && <TabsTrigger value="overview" className="text-xs sm:text-sm">Overview</TabsTrigger>}
                      {report?.detailedAnalysis && <TabsTrigger value="analysis" className="text-xs sm:text-sm">Analysis</TabsTrigger>}
                      {report?.implications && <TabsTrigger value="implications" className="text-xs sm:text-sm">Implications</TabsTrigger>}
                    </>
                  )}
                </TabsList>

                {reportSections.length > 0 ? (
                  reportSections.map((s: { heading: string; content: string }, i: number) => (
                    <TabsContent key={i} value={s.heading}>
                      <div className="glass-card rounded-xl p-5 sm:p-6 border-white/5">
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-wrap">{s.content}</p>
                      </div>
                    </TabsContent>
                  ))
                ) : (
                  <>
                    {report?.introduction && (
                      <TabsContent value="overview">
                        <div className="glass-card rounded-xl p-5 sm:p-6 border-white/5">
                          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{report.introduction}</p>
                        </div>
                      </TabsContent>
                    )}
                    {report?.detailedAnalysis && (
                      <TabsContent value="analysis">
                        <div className="glass-card rounded-xl p-5 sm:p-6 border-white/5">
                          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{report.detailedAnalysis}</p>
                        </div>
                      </TabsContent>
                    )}
                    {report?.implications && (
                      <TabsContent value="implications">
                        <div className="glass-card rounded-xl p-5 sm:p-6 border-white/5">
                          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{report.implications}</p>
                        </div>
                      </TabsContent>
                    )}
                  </>
                )}
              </Tabs>
            </motion.div>
          )}

          {/* Debate Section */}
          {debate && (
            <motion.div variants={fadeUp}>
              <h2 className="text-lg sm:text-xl font-bold mb-4 flex items-center gap-2 neon-divider pb-2">
                <Scale className="w-5 h-5 text-cyan-400 drop-shadow-lg" />
                Debate Analysis
              </h2>

              {(debate.pro?.length > 0 || debate.con?.length > 0) && (
                <div className="mb-6 p-4 glass-card rounded-xl border-white/5">
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart3 className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm font-semibold text-muted-foreground">Argument Distribution</span>
                  </div>
                  <ResponsiveContainer width="100%" height={100}>
                    <BarChart data={[
                      { name: "Pro", value: debate.pro?.length || 0, fill: "#10b981" },
                      { name: "Con", value: debate.con?.length || 0, fill: "#ef4444" },
                    ]} layout="vertical">
                      <XAxis type="number" hide />
                      <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 12 }} width={40} />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                        {[
                          <Cell key="pro" fill="#10b981" />,
                          <Cell key="con" fill="#ef4444" />,
                        ]}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-4">
                {(debate.pro?.length > 0) && (
                  <div>
                    <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Pro Arguments
                      <span className="flex items-end gap-[2px] h-4 ml-auto">
                        {debate.pro.map((_arg: unknown, i: number) => (
                          <span key={i} className="visualizer-bar w-[3px] bg-emerald-400/60 rounded-t-sm" style={{ transform: `scaleY(${0.2 + Math.sin(i * 1.5) * 0.4 + 0.2})` }} />
                        ))}
                      </span>
                    </h3>
                    <div className="space-y-3">
                      {debate.pro.map((arg: { claim: string; evidence: string; source?: string }, i: number) => (
                        <div key={i} className="glass-card rounded-xl p-4 border-emerald-500/10 hover:neon-glow-emerald transition-all duration-300">
                          <p className="text-sm font-medium mb-1">{arg.claim}</p>
                          {arg.evidence && (
                            <p className="text-xs text-muted-foreground">{arg.evidence}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(debate.con?.length > 0) && (
                  <div>
                    <h3 className="text-sm font-semibold text-red-400 mb-3 flex items-center gap-2">
                      <XCircle className="w-4 h-4" />
                      Con Arguments
                      <span className="flex items-end gap-[2px] h-4 ml-auto">
                        {debate.con.map((_arg: unknown, i: number) => (
                          <span key={i} className="visualizer-bar w-[3px] bg-red-400/60 rounded-t-sm" style={{ transform: `scaleY(${0.2 + Math.sin(i * 1.5) * 0.4 + 0.2})` }} />
                        ))}
                      </span>
                    </h3>
                    <div className="space-y-3">
                      {debate.con.map((arg: { claim: string; evidence: string; source?: string }, i: number) => (
                        <div key={i} className="glass-card rounded-xl p-4 border-red-500/10 hover:neon-glow-red transition-all duration-300">
                          <p className="text-sm font-medium mb-1">{arg.claim}</p>
                          {arg.evidence && (
                            <p className="text-xs text-muted-foreground">{arg.evidence}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {debate.judge && (
                <div className="glass-card rounded-xl p-5 sm:p-6 border-amber-500/10 bg-amber-500/5 neon-glow-amber">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="shrink-0">
                      <div className={`p-3 rounded-full ${debate.judge.winner === "pro" ? "bg-emerald-500/10 text-emerald-400" : debate.judge.winner === "con" ? "bg-red-500/10 text-red-400" : "bg-amber-500/10 text-amber-400"}`}>
                        <Scale className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-base font-bold">Judge&apos;s Verdict</h3>
                        <Badge className={debate.judge.winner === "pro" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : debate.judge.winner === "con" ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"}>
                          {debate.judge.winner ? `${debate.judge.winner.charAt(0).toUpperCase() + debate.judge.winner.slice(1)} wins` : "Draw"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{debate.judge.verdict || debate.judge.reasoning}</p>
                      {debate.judge.keyInsights && debate.judge.keyInsights.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {debate.judge.keyInsights.map((insight: string, i: number) => (
                            <span key={i} className="text-xs px-2 py-1 rounded-md bg-white/5 text-muted-foreground border border-white/5">
                              {insight}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {debate.balancedConclusion && !debate.judge && (
                <div className="glass-card rounded-xl p-5 sm:p-6 border-white/5">
                  <p className="text-sm text-muted-foreground">{debate.balancedConclusion}</p>
                </div>
              )}
            </motion.div>
          )}

          {/* Sources */}
          {sources && sources.length > 0 && (
            <motion.div variants={fadeUp}>
              <h2 className="text-lg sm:text-xl font-bold mb-4 flex items-center gap-2 neon-divider pb-2">
                <BookOpen className="w-5 h-5 text-cyan-400 drop-shadow-lg" />
                Sources ({sources.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {sources.map((source: any, idx: number) => (
                  <SourceCard key={idx} source={source} index={idx} />
                ))}
              </div>
            </motion.div>
          )}

          {/* Conclusion */}
          {report?.conclusion && (
            <motion.div variants={fadeUp}>
              <div className="gradient-border rounded-2xl p-6 sm:p-8 neon-glow-cyan">
                <h2 className="text-lg sm:text-xl font-bold mb-4 flex items-center gap-2 neon-divider pb-2">
                  <Zap className="w-5 h-5 text-cyan-400 drop-shadow-lg" />
                  Conclusion
                </h2>
                <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
                  {report.conclusion}
                </p>
              </div>
            </motion.div>
          )}

          {/* Limitations */}
          {report?.limitations && (
            <motion.div variants={fadeUp}>
              <div className="glass-card rounded-xl p-5 sm:p-6 border-white/5">
                <h3 className="text-sm font-semibold text-amber-400 mb-3 flex items-center gap-2 neon-divider pb-2">
                  <AlertTriangle className="w-4 h-4 drop-shadow-lg" />
                  Limitations
                </h3>
                <p className="text-sm text-muted-foreground">{report.limitations}</p>
              </div>
            </motion.div>
          )}

          {/* References */}
          {report?.references && report.references.length > 0 && (
            <motion.div variants={fadeUp}>
              <h2 className="text-lg sm:text-xl font-bold mb-4 neon-divider pb-2">References</h2>
              <div className="glass-card rounded-xl p-5 sm:p-6 border-white/5">
                <ol className="space-y-2">
                  {report.references.map((ref: string, i: number) => (
                    <li key={i} className="text-xs sm:text-sm text-muted-foreground flex gap-2">
                      <span className="text-cyan-400 font-mono shrink-0">[{i + 1}]</span>
                      <span>{ref}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </motion.div>
          )}

        </motion.div>
      </main>
    </div>
    </ErrorBoundary>
  );
}
