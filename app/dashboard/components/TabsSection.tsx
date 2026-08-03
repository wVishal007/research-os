"use client";

import { FileText, Download, Eye, RefreshCw, Database, Scale, Lightbulb, Clock, BookOpen, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import AgentGraph from "@/components/AgentGraph";
import AnalyticsCharts from "@/components/AnalyticsCharts";
import DebateMode from "./DebateMode";
import TrustBreakdown from "./TrustBreakdown";
import { ReportTab, SourcesTab, DissertationTab, SynopsisTab, ProgressTab } from "../sections";
import { ResearchResult } from "@/lib/types/dashboard";

interface TabsSectionProps {
  result: ResearchResult;
  query: string;
  onRefresh: () => void;
  onOpenReport: () => void;
  onDownload: () => void;
  onExportMarkdown: () => void;
  onViewHtml: () => void;
  graphNodes: any[];
  graphEdges: any[];
  onDissertationUpdate: (result: ResearchResult) => void;
  onProgressGenerate: () => void;
}

export function TabsSection({
  result,
  query,
  onRefresh,
  onOpenReport,
  onDownload,
  onExportMarkdown,
  onViewHtml,
  graphNodes,
  graphEdges,
  onDissertationUpdate,
  onProgressGenerate,
}: TabsSectionProps) {
  const getConfidenceColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getCredibilityBadge = (score: number) => {
    if (score >= 75) return { label: "HIGH", color: "bg-green-500/20 text-green-400" };
    if (score >= 50) return { label: "MEDIUM", color: "bg-yellow-500/20 text-yellow-400" };
    return { label: "LOW", color: "bg-red-500/20 text-red-400" };
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-white/5 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Confidence Score</p>
              <p className={`text-3xl font-bold ${getConfidenceColor(result.confidenceScore)}`}>
                {result.confidenceScore}%
              </p>
            </div>
            <div className="p-3 rounded-full bg-violet-500/10">
              <Lightbulb className="w-6 h-6 text-violet-500" />
            </div>
          </div>
        </div>

        <div className="bg-card border border-white/5 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Sources Found</p>
              <p className="text-3xl font-bold text-blue-500">
                {result.sources?.length ?? 0}
              </p>
              {result.sourceReliability !== undefined && (
                <Badge className={`text-xs ${getCredibilityBadge(result.sourceReliability).color}`}>
                  {getCredibilityBadge(result.sourceReliability).label} CREDIBILITY
                </Badge>
              )}
            </div>
            <div className="p-3 rounded-full bg-blue-500/10">
              <Database className="w-6 h-6 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="bg-card border border-white/5 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Execution Time</p>
              <p className="text-3xl font-bold text-cyan-500">
                {result.executionTime ? (result.executionTime / 1000).toFixed(1) : "--"}s
              </p>
            </div>
            <div className="p-3 rounded-full bg-cyan-500/10">
              <Clock className="w-6 h-6 text-cyan-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card border border-white/5 rounded-lg">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4">
          <div>
            <div className="flex items-center gap-2 text-sm md:text-base">
              <Eye className="w-4 h-4 md:w-5 md:h-5 text-violet-500" />
              Agent Flow
            </div>
            <p className="text-xs text-muted-foreground">Real-time multi-agent orchestration</p>
          </div>
          <Button variant="outline" size="sm" onClick={onRefresh}>
            <RefreshCw className="w-3 h-3 mr-1" />
            New Research
          </Button>
        </div>
        <div className="h-[200px] md:h-[300px] bg-white/5 rounded-lg overflow-hidden">
          <AgentGraph nodes={graphNodes} edges={graphEdges} />
        </div>
      </div>

      <div className="bg-card border border-white/5 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-4">
          <Scale className="w-5 h-5 text-violet-500" />
          <span className="font-medium">Analytics Dashboard</span>
        </div>
        <AnalyticsCharts result={result} />
      </div>

      <TrustBreakdown
        trustScore={Math.round((result.confidenceScore || 0) * 0.6 + (result.sourceReliability || 0) * 0.4)}
        factors={[
          { name: "Confidence Score", score: Math.round(result.confidenceScore || 0), weight: 0.4, description: "Overall research confidence" },
          { name: "Source Reliability", score: Math.round(result.sourceReliability || 0), weight: 0.35, description: "Fact-checker reliability rating" },
          { name: "Source Count", score: Math.min(100, ((result.sources?.length || 0) / 20) * 100), weight: 0.25, description: `${result.sources?.length || 0} unique sources analyzed` },
        ]}
        reliability={(result.confidenceScore || 0) >= 75 ? "high" : (result.confidenceScore || 0) >= 50 ? "medium" : "low"}
      />

      <Tabs defaultValue="report" className="space-y-4">
        <TabsList className="bg-white/5 flex overflow-x-auto">
          <TabsTrigger value="report" className="text-xs md:text-sm">Report</TabsTrigger>
          <TabsTrigger value="sources" className="text-xs md:text-sm">Sources</TabsTrigger>
          <TabsTrigger value="debate" className="text-xs md:text-sm">Debate</TabsTrigger>
          <TabsTrigger value="dissertation" className="text-xs md:text-sm">Dissertation</TabsTrigger>
          <TabsTrigger value="synopsis" className="text-xs md:text-sm">Synopsis</TabsTrigger>
          <TabsTrigger value="progress" className="text-xs md:text-sm">Progress</TabsTrigger>
        </TabsList>

        <TabsContent value="report">
          <ReportTab result={result} onOpenReport={onOpenReport} onDownload={onDownload} onExportMarkdown={onExportMarkdown} onViewHtml={onViewHtml} />
        </TabsContent>

        <TabsContent value="sources">
          <SourcesTab result={result} />
        </TabsContent>

        <TabsContent value="debate">
          <div className="bg-card border border-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-4">
              <Scale className="w-5 h-5 text-violet-500" />
              <span className="font-medium">Debate Analysis</span>
            </div>
            {result.debate ? (
              <DebateMode debateData={result.debate} />
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Scale className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No debate analysis available</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="dissertation">
          <DissertationTab result={result} query={query} onResultUpdate={onDissertationUpdate} />
        </TabsContent>

        <TabsContent value="synopsis">
          <SynopsisTab result={result} />
        </TabsContent>

        <TabsContent value="progress">
          <ProgressTab result={result} onGenerate={onProgressGenerate} />
        </TabsContent>
      </Tabs>
    </div>
  );
}