"use client";

import { Shield, Database, Clock, Brain } from "lucide-react";
import { ResearchResult } from "@/lib/types/dashboard";
import { getCredibilityBadge, getConfidenceExplanation } from "@/lib/utils/formatting";

export interface StatsSectionProps {
  result: ResearchResult | null;
}

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  badge?: { label: string; color: string };
  icon: React.ReactNode;
  neonColor: string;
}

function StatCard({ title, value, subtitle, badge, icon, neonColor }: StatCardProps) {
  const glowClass = neonColor === "cyan" ? "animate-neon-glow" :
    neonColor === "purple" ? "neon-glow-purple" :
    neonColor === "pink" ? "animate-neon-pink" : "";

  return (
    <div className={`rounded-xl ${glowClass}`}>
      <div className="neon-card rounded-xl p-3 md:p-4">
        <div className="flex items-center justify-between gap-2 md:gap-4">
          <div className="min-w-0">
            <p className="text-xs md:text-sm text-muted-foreground truncate" style={{ fontFamily: "var(--font-orbitron)" }}>{title}</p>
            <p className={`text-xl md:text-3xl font-bold truncate text-${neonColor}-400`}>
              {value}
            </p>
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5 md:mt-1 truncate">{subtitle}</p>}
            {badge && (
              <span className={`text-xs px-2 py-0.5 rounded ${badge.color}`}>
                {badge.label}
              </span>
            )}
          </div>
          <div className="p-2 md:p-3 rounded-full shrink-0" style={{
            background: neonColor === "cyan" ? "rgba(0,245,255,0.1)" :
              neonColor === "purple" ? "rgba(139,92,246,0.1)" :
                "rgba(255,0,255,0.1)",
            boxShadow: neonColor === "cyan" ? "0 0 15px rgba(0,245,255,0.15)" :
              neonColor === "purple" ? "0 0 15px rgba(139,92,246,0.15)" :
                "0 0 15px rgba(255,0,255,0.15)",
          }}>
            {icon}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatsSection({ result }: StatsSectionProps) {
  const getConfidenceColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const confidenceScore = result?.confidenceScore || 0;
  const sourcesCount = result?.sources?.length || 0;
  const sourceCredibility = result?.sourceReliability || 0;
  const executionTime = result?.executionTime || 0;

  return (
    <>
      {/* Mobile compact neon stat cards */}
      <div className="flex md:hidden gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1 pb-1">
        <div className="flex-shrink-0 w-[120px] rounded-lg bg-white/[0.04] border border-white/5 p-2.5">
          <div className="flex items-center gap-1.5 mb-1">
            <Shield className="w-3 h-3 text-violet-400" />
            <span className="text-[10px] text-muted-foreground">Confidence</span>
          </div>
          <p className={`text-base font-bold ${getConfidenceColor(confidenceScore)}`}>{confidenceScore}%</p>
        </div>
        <div className="flex-shrink-0 w-[120px] rounded-lg bg-white/[0.04] border border-white/5 p-2.5">
          <div className="flex items-center gap-1.5 mb-1">
            <Database className="w-3 h-3 text-cyan-400" />
            <span className="text-[10px] text-muted-foreground">Sources</span>
          </div>
          <p className="text-base font-bold text-cyan-400">{sourcesCount}</p>
        </div>
        <div className="flex-shrink-0 w-[120px] rounded-lg bg-white/[0.04] border border-white/5 p-2.5">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock className="w-3 h-3 text-pink-400" />
            <span className="text-[10px] text-muted-foreground">Duration</span>
          </div>
          <p className="text-base font-bold text-pink-400">{(executionTime / 1000).toFixed(1)}s</p>
        </div>
      </div>

      {/* Desktop 3-card grid */}
      <div className="hidden md:grid md:grid-cols-3 gap-4">
        <StatCard
          title="Confidence Score"
          value={`${confidenceScore}%`}
          subtitle={result ? getConfidenceExplanation(confidenceScore, sourcesCount) : undefined}
          icon={<Shield className="w-5 h-5 text-violet-400" />}
          neonColor="purple"
        />
        <StatCard
          title="Sources Found"
          value={`${sourcesCount}`}
          badge={result?.sourceReliability !== undefined ? getCredibilityBadge(sourceCredibility) : undefined}
          icon={<Database className="w-5 h-5 text-cyan-400" />}
          neonColor="cyan"
        />
        <StatCard
          title="Execution Time"
          value={`${(executionTime / 1000).toFixed(1)}s`}
          icon={<Clock className="w-5 h-5 text-pink-400" />}
          neonColor="pink"
        />
      </div>
    </>
  );
}
