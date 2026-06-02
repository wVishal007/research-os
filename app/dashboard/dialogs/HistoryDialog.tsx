"use client";

import { History, Sparkles, Clock } from "lucide-react";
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

function extractReport(r: any) {
  const src = r.report || r.reportResult;
  if (!src) return {
    title: "", executiveSummary: "", introduction: "", keyFindings: [],
    detailedAnalysis: "", implications: "", limitations: "", conclusion: "",
    references: [], markdown: "", sections: [],
  };
  return {
    title: src.title || "",
    executiveSummary: src.executiveSummary || "",
    introduction: src.introduction || "",
    keyFindings: Array.isArray(src.keyFindings) ? src.keyFindings : [],
    detailedAnalysis: src.detailedAnalysis || "",
    implications: src.implications || "",
    limitations: src.limitations || "",
    conclusion: src.conclusion || "",
    references: Array.isArray(src.references) ? src.references : [],
    markdown: src.markdown || "",
    sections: Array.isArray(src.sections) ? src.sections : [],
  };
}

function extractDebate(r: any) {
  const src = r.debate || r.debateResult;
  if (!src) return {
    pro: [], con: [],
    judge: { verdict: "", reasoning: "", winner: "neutral", score: { pro: 0, con: 0 }, keyInsights: [], confidence: 0 },
    balancedConclusion: "",
  };
  if (src.pro && src.con && src.judge) {
    return {
      pro: src.pro.slice(0, 5),
      con: src.con.slice(0, 5),
      judge: {
        verdict: src.judge.reasoning || src.judge.verdict || "",
        reasoning: src.judge.reasoning || "",
        winner: src.judge.winner === "tie" ? "neutral" : src.judge.winner || "neutral",
        score: src.judge.score || { pro: 50, con: 50 },
        keyInsights: src.judge.keyInsights || [],
        confidence: src.judge.confidence ?? Math.round(((src.judge.score?.pro || 0) + (src.judge.score?.con || 0)) / 2),
      },
      balancedConclusion: src.balancedConclusion || "",
    };
  }
  return {
    pro: src.forPosition?.arguments?.slice(0, 5) || [],
    con: src.againstPosition?.arguments?.slice(0, 5) || [],
    judge: {
      verdict: src.judgeAnalysis?.reasoning || "",
      reasoning: src.judgeAnalysis?.reasoning || "",
      winner: src.judgeAnalysis?.winner === "tie" ? "neutral" : src.judgeAnalysis?.winner || "neutral",
      score: src.judgeAnalysis?.score || { pro: 50, con: 50 },
      keyInsights: src.judgeAnalysis?.keyInsights || [],
      confidence: src.judgeAnalysis?.confidence ?? Math.round(((src.judgeAnalysis?.score?.pro || 0) + (src.judgeAnalysis?.score?.con || 0)) / 2),
    },
    balancedConclusion: src.balancedConclusion || "",
  };
}

export function HistoryDialog({ open, onOpenChange, history, onLoadResearch }: HistoryDialogProps) {
  const handleItemClick = async (item: HistoryItem) => {
    try {
      const response = await fetch(`/api/research/history?id=${item._id}`);
      const data = await response.json();
      if (data.success && data.research) {
        const r = data.research;
        const researchData: ResearchResult = {
          report: extractReport(r),
          dissertation: r.dissertation || r.dissertationResult || null,
          synopsis: r.synopsis || r.synopsisResult || null,
          progressReports: r.progressReports || null,
          debate: extractDebate(r),
          confidenceScore: r.confidenceScore || 0,
          trustScore: r.trustScore || 0,
          plagiarismScore: r.plagiarismScore || 0,
          sourceReliability: r.sourceReliability || 0,
          contradictionCount: r.contradictionCount || 0,
          sources: Array.isArray(r.sources) ? r.sources : [],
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
      <DialogContent className="max-w-2xl bg-[rgba(5,5,20,0.98)] border-white/10">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent" style={{ fontFamily: "var(--font-orbitron)" }}>Research History</span>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-2 max-h-96 overflow-auto pr-1">
          {history.length > 0 ? (
            history.map((item) => (
              <div
                key={item._id}
                className="p-3 rounded-xl bg-white/[0.03] border border-white/5 hover:border-cyan-500/30 hover:bg-white/[0.06] cursor-pointer transition-all"
                onClick={() => handleItemClick(item)}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-sm">{item.query}</p>
                  <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    item.confidenceScore >= 70 ? "bg-emerald-500/20 text-emerald-400" : "bg-yellow-500/20 text-yellow-400"
                  }`}>
                    {item.confidenceScore}% confidence
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No research history found</p>
              <p className="text-xs mt-1">Complete a research to see it here</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
