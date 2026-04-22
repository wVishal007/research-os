"use client";

import { motion } from "framer-motion";
import { Shield, Database, Clock, Brain, FileText, ChevronRight, CheckCircle2, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ResearchResultCardProps {
  result: {
    confidenceScore: number;
    sources?: string[];
    sourceReliability?: number;
    executionTime: number;
  } | null;
  isLoading?: boolean;
  onNewResearch?: () => void;
}

interface MetricCardProps {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  sublabel?: React.ReactNode;
  gradient: string;
  delay?: number;
}

function MetricCard({ icon: Icon, label, value, sublabel, gradient, delay = 0 }: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="relative group"
    >
      <Card className="bg-gradient-to-br from-[var(--card)] to-[var(--muted)] border-[var(--border)] overflow-hidden">
        {/* Glow effect on hover */}
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
        
        <CardContent className="p-5 relative">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                {label}
              </p>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-3xl font-bold tracking-tight"
              >
                {value}
              </motion.div>
              {sublabel && (
                <p className="text-xs text-[var(--muted-foreground)]">{sublabel}</p>
              )}
            </div>
            
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function getConfidenceColor(score: number) {
  if (score >= 80) return "text-green-400";
  if (score >= 60) return "text-yellow-400";
  return "text-red-400";
}

function getConfidenceBg(score: number) {
  if (score >= 80) return "from-green-500/20 to-green-600/10 border-green-500/20";
  if (score >= 60) return "from-yellow-500/20 to-yellow-600/10 border-yellow-500/20";
  return "from-red-500/20 to-red-600/10 border-red-500/20";
}

function getCredibilityLabel(score: number) {
  if (score >= 80) return { label: "High", color: "text-green-400" };
  if (score >= 50) return { label: "Medium", color: "text-yellow-400" };
  return { label: "Low", color: "text-red-400" };
}

export function ResearchResultCard({ result, isLoading, onNewResearch }: ResearchResultCardProps) {
  if (!result && !isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-md mx-auto text-center py-12"
      >
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
          <Brain className="w-10 h-10 text-violet-500/50" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No research yet</h3>
        <p className="text-sm text-[var(--muted-foreground)] mb-6">
          Start your first research to see results here
        </p>
        <Button onClick={onNewResearch} variant="outline">
          Start Research
          <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
      </motion.div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="bg-[var(--muted)]/50 animate-pulse">
              <CardContent className="p-5">
                <div className="h-4 w-20 bg-[var(--muted)] rounded mb-4" />
                <div className="h-8 w-16 bg-[var(--muted)] rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="bg-[var(--muted)]/50 animate-pulse">
          <CardContent className="p-6">
            <div className="h-6 w-48 bg-[var(--muted)] rounded mb-4" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-[var(--muted)] rounded" />
              <div className="h-4 w-3/4 bg-[var(--muted)] rounded" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const credibility = result?.sourceReliability !== undefined ? getCredibilityLabel(result.sourceReliability) : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          icon={Shield}
          label="Confidence Score"
          value={<span className={getConfidenceColor((result?.confidenceScore) || 0)}>{(result?.confidenceScore) || 0}%</span>}
          sublabel={result && result.confidenceScore >= 70 ? "High reliability" : "Review recommended"}
          gradient="from-violet-500 to-purple-500"
          delay={0}
        />
        <MetricCard
          icon={Database}
          label="Sources Found"
          value={result?.sources?.length || 0}
          sublabel={credibility ? <span className={credibility.color}>{credibility.label} Credibility</span> : "Loading"}
          gradient="from-blue-500 to-cyan-500"
          delay={0.1}
        />
        <MetricCard
          icon={Clock}
          label="Execution Time"
          value={`${((result?.executionTime || 0) / 1000).toFixed(1)}s`}
          sublabel="Total processing time"
          gradient="from-cyan-500 to-teal-500"
          delay={0.2}
        />
      </div>

      {/* Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="bg-gradient-to-br from-[var(--card)] to-[var(--muted)]/50 border-[var(--border)]">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <FileText className="w-5 h-5 text-violet-500" />
              <h3 className="font-semibold tracking-tight">Research Summary</h3>
            </div>
            <div className="space-y-4">
              {/* Status Indicators */}
              <div className="flex flex-wrap gap-4">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${getConfidenceBg(result?.confidenceScore || 0)}`}>
                  {result?.confidenceScore && result.confidenceScore >= 70 ? (
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  )}
                  <span className={`text-xs font-medium ${getConfidenceColor(result?.confidenceScore || 0)}`}>
                    {result?.confidenceScore || 0}% Confidence
                  </span>
                </div>
                {result?.sources?.length && result.sources.length > 0 && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/10">
                    <Database className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-medium text-blue-400">
                      {result.sources.length} Sources
                    </span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}