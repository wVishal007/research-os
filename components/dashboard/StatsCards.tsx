"use client";

import { Brain, Database, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCredibilityBadge, getConfidenceExplanation, formatTime } from "@/lib/utils/formatting";
import type { ResearchResult } from "@/lib/types/dashboard";

interface StatsCardsProps {
  result: ResearchResult | null;
}

export function StatsCards({ result }: StatsCardsProps) {
  if (!result) return null;

  const credibility = getCredibilityBadge(result.confidenceScore);
  const confidenceExplanation = getConfidenceExplanation(
    result.confidenceScore,
    result.sources.length
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="glass-card border-white/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Brain className="w-4 h-4" />
            Confidence Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-white">{result.confidenceScore}%</div>
          <p className="text-xs text-muted-foreground mt-1">{confidenceExplanation}</p>
          <div className={`inline-block mt-2 px-2 py-1 rounded text-xs font-medium ${credibility.color}`}>
            {credibility.label}
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border-white/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Database className="w-4 h-4" />
            Sources Found
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-white">{result.sources.length}</div>
          <p className="text-xs text-muted-foreground mt-1">Unique sources analyzed</p>
        </CardContent>
      </Card>

      <Card className="glass-card border-white/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Execution Time
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-white">{formatTime(result.executionTime)}</div>
          <p className="text-xs text-muted-foreground mt-1">Total processing time</p>
        </CardContent>
      </Card>
    </div>
  );
}
