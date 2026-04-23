"use client";

import { History } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/Toast";
import { ResearchResult } from "@/lib/types/dashboard";

interface HistoryItem {
  _id: string;
  query: string;
  createdAt: string;
  confidenceScore: number;
}

interface HistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  history: HistoryItem[];
  onLoadResearch: (item: HistoryItem) => void;
}

export function HistoryDialog({ open, onOpenChange, history, onLoadResearch }: HistoryDialogProps) {
  const handleItemClick = async (item: HistoryItem) => {
    try {
      const response = await fetch(`/api/research/history?id=${item._id}`);
      const data = await response.json();
      if (data.success && data.research) {
        const r = data.research;
        const researchData: ResearchResult = {
          report: r.reportResult ? {
            title: r.reportResult.title,
            executiveSummary: r.reportResult.executiveSummary,
            introduction: r.reportResult.introduction,
            keyFindings: r.reportResult.keyFindings,
            detailedAnalysis: r.reportResult.detailedAnalysis,
            implications: r.reportResult.implications,
            limitations: r.reportResult.limitations,
            conclusion: r.reportResult.conclusion,
            references: r.reportResult.references,
            markdown: r.reportResult.markdown,
          } : null,
          dissertation: r.dissertationResult || null,
          synopsis: r.synopsisResult || null,
          progressReports: r.progressReports || null,
          debate: r.debateResult ? {
            pro: r.debateResult.forPosition?.arguments?.slice(0, 5) || [],
            con: r.debateResult.againstPosition?.arguments?.slice(0, 5) || [],
            judge: {
              verdict: r.debateResult.judgeAnalysis?.reasoning || "",
              reasoning: r.debateResult.judgeAnalysis?.reasoning || "",
              winner: r.debateResult.judgeAnalysis?.winner === "tie" ? "neutral" : r.debateResult.judgeAnalysis?.winner || "neutral",
              score: r.debateResult.judgeAnalysis?.score || { pro: 50, con: 50 },
              keyInsights: r.debateResult.judgeAnalysis?.keyInsights || [],
            },
            balancedConclusion: r.debateResult.balancedConclusion || "",
          } : null,
          confidenceScore: r.confidenceScore || 0,
          trustScore: r.trustScore || 0,
          plagiarismScore: r.plagiarismScore || 0,
          sourceReliability: r.sourceReliability || 0,
          contradictionCount: r.contradictionCount || 0,
          sources: [],
          graphData: r.graphData || { nodes: [], edges: [] },
          executionTime: r.executionTime || 0,
        };
        onLoadResearch({ ...item, _id: r.query });
        onOpenChange(false);
        toast({ title: "Research loaded", description: r.query, variant: "success" });
      }
    } catch (err) {
      toast({ title: "Failed to load research", variant: "error" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Research History
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-2 max-h-96 overflow-auto">
          {history.length > 0 ? (
            history.map((item) => (
              <div
                key={item._id}
                className="p-3 bg-white/5 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
                onClick={() => handleItemClick(item)}
              >
                <p className="font-medium text-sm">{item.query}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded ${item.confidenceScore >= 70 ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                    {item.confidenceScore}% confidence
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No research history found</p>
              <p className="text-xs mt-1">Complete a research to see it here</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}