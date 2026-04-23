"use client";

import { Shield, Database, Clock } from "lucide-react";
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
  iconBgClass: string;
  iconColorClass: string;
}

function StatCard({ title, value, subtitle, badge, icon, iconBgClass, iconColorClass }: StatCardProps) {
  return (
    <div className="glass-card border-white/5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className={`text-3xl font-bold ${value.includes('text-') ? value : ''}`}>
            {value}
          </p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          {badge && (
            <span className={`text-xs px-2 py-0.5 rounded ${badge.color}`}>
              {badge.label}
            </span>
          )}
        </div>
        <div className={`p-3 rounded-full ${iconBgClass}`}>
          <div className={iconColorClass}>{icon}</div>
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
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <StatCard
        title="Confidence Score"
        value={`${confidenceScore}%`}
        subtitle={
          result
            ? getConfidenceExplanation(confidenceScore, sourcesCount)
            : undefined
        }
        icon={<Shield className="w-6 h-6 text-violet-500" />}
        iconBgClass="bg-violet-500/10"
        iconColorClass="text-violet-500"
      />

      <StatCard
        title="Sources Found"
        value={`${sourcesCount}`}
        badge={result?.sourceReliability !== undefined ? getCredibilityBadge(sourceCredibility) : undefined}
        icon={<Database className="w-6 h-6 text-blue-500" />}
        iconBgClass="bg-blue-500/10"
        iconColorClass="text-blue-500"
      />

      <StatCard
        title="Execution Time"
        value={`${(executionTime / 1000).toFixed(1)}s`}
        icon={<Clock className="w-6 h-6 text-cyan-500" />}
        iconBgClass="bg-cyan-500/10"
        iconColorClass="text-cyan-500"
      />
    </div>
  );
}