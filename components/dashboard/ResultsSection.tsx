/**
 * ResultsSection - Main research results display
 * Shows title, summary, and key findings
 */

import { FileText, Lightbulb, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ResultsSectionProps {
  result: {
    report: {
      title: string;
      executiveSummary: string;
      keyFindings: string[];
    } | null;
    confidenceScore: number;
    trustScore: number;
    plagiarismScore: number;
    executionTime: number;
  } | null;
  isLoading: boolean;
}

export function ResultsSection({ result, isLoading }: ResultsSectionProps) {
  if (!result?.report && !isLoading) {
    return null;
  }

  if (isLoading) {
    return (
      <Card className="glass-card border-white/5">
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-white/10 rounded w-3/4" />
            <div className="h-4 bg-white/10 rounded w-1/2" />
            <div className="h-4 bg-white/10 rounded w-2/3" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const report = result?.report;
  const execTime = result?.executionTime || 0;

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-500" />
          {report?.title || "Research Report"}
        </CardTitle>
        <CardDescription>
          Research completed in {(execTime / 1000).toFixed(1)}s
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Scores */}
        <div className="flex flex-wrap gap-3">
          <Badge variant="outline" className="gap-1">
            <TrendingUp className="w-3 h-3 text-green-500" />
            Confidence: {Math.round(result?.confidenceScore || 0)}%
          </Badge>
          <Badge variant="outline" className="gap-1">
            <TrendingUp className="w-3 h-3 text-blue-500" />
            Trust: {Math.round(result?.trustScore || 0)}%
          </Badge>
          <Badge variant="outline" className="gap-1">
            <TrendingUp className="w-3 h-3 text-yellow-500" />
            Originality: {Math.round(100 - (result?.plagiarismScore || 0))}%
          </Badge>
        </div>

        {/* Summary */}
        {report?.executiveSummary && (
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Executive Summary</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {report.executiveSummary}
            </p>
          </div>
        )}

        {/* Key Findings */}
        {report?.keyFindings && report.keyFindings.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-sm flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-yellow-500" />
              Key Findings
            </h4>
            <div className="max-h-[200px] overflow-y-auto space-y-2">
              {report.keyFindings.map((finding, i) => (
                <div key={i} className="text-sm text-muted-foreground flex gap-2">
                  <span className="text-blue-500 font-medium">{i + 1}.</span>
                  {finding}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}