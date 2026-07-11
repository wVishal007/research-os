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
  colorClass: string;
}

function StatCard({ title, value, subtitle, badge, icon, colorClass }: StatCardProps) {
  return (
    <div className="rounded-xl neon-card">
      <div className="rounded-xl p-3 md:p-4">
        <div className="flex items-center justify-between gap-2 md:gap-4">
          <div className="min-w-0">
            <p className="text-xs md:text-sm text-muted-foreground truncate" style={{ fontFamily: "var(--font-orbitron)" }}>{title}</p>
            <p className={`text-xl md:text-3xl font-bold truncate ${colorClass}`}>
              {value}
            </p>
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5 md:mt-1 truncate">{subtitle}</p>}
            {badge && (
              <span className={`text-xs px-2 py-0.5 rounded ${badge.color}`}>
                {badge.label}
              </span>
            )}
          </div>
          <div className="p-2 md:p-3 rounded-full shrink-0 bg-muted">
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
      {/* Mobile compact stat cards */}
      <div className="flex md:hidden gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1 pb-1">
        <div className="flex-shrink-0 w-[120px] rounded-lg bg-card border border-border p-2.5">
          <div className="flex items-center gap-1.5 mb-1">
            <Shield className="w-3 h-3 text-primary" />
            <span className="text-[10px] text-muted-foreground">Confidence</span>
          </div>
          <p className={`text-base font-bold ${getConfidenceColor(confidenceScore)}`}>{confidenceScore}%</p>
        </div>
        <div className="flex-shrink-0 w-[120px] rounded-lg bg-card border border-border p-2.5">
          <div className="flex items-center gap-1.5 mb-1">
            <Database className="w-3 h-3 text-blue-500" />
            <span className="text-[10px] text-muted-foreground">Sources</span>
          </div>
          <p className="text-base font-bold text-blue-500">{sourcesCount}</p>
        </div>
        <div className="flex-shrink-0 w-[120px] rounded-lg bg-card border border-border p-2.5">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock className="w-3 h-3 text-violet-500" />
            <span className="text-[10px] text-muted-foreground">Duration</span>
          </div>
          <p className="text-base font-bold text-violet-500">{(executionTime / 1000).toFixed(1)}s</p>
        </div>
      </div>

      {/* Desktop 3-card grid */}
      <div className="hidden md:grid md:grid-cols-3 gap-4">
        <StatCard
          title="Confidence Score"
          value={`${confidenceScore}%`}
          subtitle={result ? getConfidenceExplanation(confidenceScore, sourcesCount) : undefined}
          icon={<Shield className="w-5 h-5 text-primary" />}
          colorClass="text-primary"
        />
        <StatCard
          title="Sources Found"
          value={`${sourcesCount}`}
          badge={result?.sourceReliability !== undefined ? getCredibilityBadge(sourceCredibility) : undefined}
          icon={<Database className="w-5 h-5 text-blue-500" />}
          colorClass="text-blue-500"
        />
        <StatCard
          title="Execution Time"
          value={`${(executionTime / 1000).toFixed(1)}s`}
          icon={<Clock className="w-5 h-5 text-violet-500" />}
          colorClass="text-violet-500"
        />
      </div>
    </>
  );
}
