"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeftRight, X, ChevronDown, TrendingUp, TrendingDown, Minus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Markdown } from "@/components/ui/markdown";
import type { ResearchOutput } from "@/lib/types/research";

interface ResearchComparisonProps {
  results: ResearchOutput[];
  isOpen: boolean;
  onClose: () => void;
}

interface MetricRow {
  label: string;
  left: number;
  right: number;
  higher: "left" | "right" | "tie";
}

function MetricBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`h-full rounded-full ${color}`}
      />
    </div>
  );
}

function ComparisonMetric({ label, left, right, higher }: { label: string; left: number; right: number; higher: "left" | "right" | "tie" }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className={`font-medium ${higher === "left" ? "text-emerald-400" : "text-muted-foreground"}`}>
          {left}%
        </span>
        <span className="text-muted-foreground text-[11px]">{label}</span>
        <span className={`font-medium ${higher === "right" ? "text-emerald-400" : "text-muted-foreground"}`}>
          {right}%
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <MetricBar value={left} color={higher === "left" ? "bg-emerald-500" : "bg-white/20"} />
        <MetricBar value={right} color={higher === "right" ? "bg-emerald-500" : "bg-white/20"} />
      </div>
    </div>
  );
}

function SectionCompare({
  leftTitle,
  rightTitle,
  leftContent,
  rightContent,
}: {
  leftTitle: string;
  rightTitle: string;
  leftContent: string;
  rightContent: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <h4 className="text-xs font-medium text-cyan-400 uppercase tracking-wider">{leftTitle}</h4>
        <div className="text-xs leading-relaxed text-muted-foreground max-h-40 overflow-y-auto scrollbar-hide">
          <Markdown content={leftContent || "No content"} />
        </div>
      </div>
      <div className="space-y-2">
        <h4 className="text-xs font-medium text-purple-400 uppercase tracking-wider">{rightTitle}</h4>
        <div className="text-xs leading-relaxed text-muted-foreground max-h-40 overflow-y-auto scrollbar-hide">
          <Markdown content={rightContent || "No content"} />
        </div>
      </div>
    </div>
  );
}

export function ResearchComparison({ results, isOpen, onClose }: ResearchComparisonProps) {
  const [leftIdx, setLeftIdx] = useState(0);
  const [rightIdx, setRightIdx] = useState(1);
  const [activeSection, setActiveSection] = useState<string>("summary");
  const [searchTerm, setSearchTerm] = useState("");

  const left = results[leftIdx];
  const right = results[rightIdx];

  const filteredResults = useMemo(() => {
    if (!searchTerm.trim()) return results;
    const q = searchTerm.toLowerCase();
    return results.filter(
      (r) => r.query?.toLowerCase().includes(q) || r.report?.title?.toLowerCase().includes(q)
    );
  }, [results, searchTerm]);

  const metrics: MetricRow[] = useMemo(() => {
    if (!left || !right) return [];
    const compare = (l: number, r: number): "left" | "right" | "tie" =>
      l > r ? "left" : r > l ? "right" : "tie";
    return [
      { label: "Confidence", left: left.confidenceScore || 0, right: right.confidenceScore || 0, higher: compare(left.confidenceScore || 0, right.confidenceScore || 0) },
      { label: "Trust Score", left: left.trustScore || 0, right: right.trustScore || 0, higher: compare(left.trustScore || 0, right.trustScore || 0) },
      { label: "Source Reliability", left: left.sourceReliability || 0, right: right.sourceReliability || 0, higher: compare(left.sourceReliability || 0, right.sourceReliability || 0) },
      { label: "Originality", left: 100 - (left.plagiarismScore || 0), right: 100 - (right.plagiarismScore || 0), higher: compare(100 - (left.plagiarismScore || 0), 100 - (right.plagiarismScore || 0)) },
    ];
  }, [left, right]);

  const sections = [
    { id: "summary", label: "Summary" },
    { id: "findings", label: "Key Findings" },
    { id: "analysis", label: "Analysis" },
    { id: "sources", label: "Sources" },
  ];

  const getSectionContent = (result: ResearchOutput, sectionId: string) => {
    if (!result?.report) return "";
    switch (sectionId) {
      case "summary": return result.report.executiveSummary || "";
      case "findings": return (result.report.keyFindings || []).join("\n\n");
      case "analysis": return result.report.detailedAnalysis || "";
      case "sources": return (result.sources || []).map((s) => `- [${s.title}](${s.url})`).join("\n");
      default: return "";
    }
  };

  if (!isOpen || results.length < 2) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-background"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 border-b border-white/5 bg-background/95 backdrop-blur-xl px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ArrowLeftRight className="w-5 h-5 text-cyan-400" />
                <h2 className="text-sm font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
                  <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    Compare Research
                  </span>
                </h2>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="w-8 h-8">
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Selector Row */}
            <div className="flex items-center gap-3 mt-3">
              <div className="flex-1 relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                <Input
                  placeholder="Filter results..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="neon-input pl-8 text-xs h-8"
                />
              </div>
              <select
                value={leftIdx}
                onChange={(e) => setLeftIdx(Number(e.target.value))}
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-foreground outline-none"
              >
                {filteredResults.map((r, i) => (
                  <option key={i} value={results.indexOf(r)}>
                    {r.query?.slice(0, 40) || `Result ${i + 1}`}
                  </option>
                ))}
              </select>
              <ArrowLeftRight className="w-4 h-4 text-muted-foreground shrink-0" />
              <select
                value={rightIdx}
                onChange={(e) => setRightIdx(Number(e.target.value))}
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-foreground outline-none"
              >
                {filteredResults.map((r, i) => (
                  <option key={i} value={results.indexOf(r)}>
                    {r.query?.slice(0, 40) || `Result ${i + 1}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Content */}
          <div className="overflow-y-auto h-[calc(100vh-120px)] p-4 space-y-6">
            {left && right && (
              <>
                {/* Metrics Comparison */}
                <div className="neon-card rounded-xl p-4 space-y-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Metrics Comparison</h3>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    {metrics.map((m) => (
                      <ComparisonMetric key={m.label} {...m} />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/5">
                    <div className="text-center">
                      <p className="text-[10px] text-cyan-400 uppercase tracking-wider">Sources</p>
                      <p className="text-lg font-bold text-cyan-400">{left.sources?.length || 0}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-purple-400 uppercase tracking-wider">Sources</p>
                      <p className="text-lg font-bold text-purple-400">{right.sources?.length || 0}</p>
                    </div>
                  </div>
                </div>

                {/* Section Tabs */}
                <div className="flex gap-1 bg-white/5 p-1 rounded-lg">
                  {sections.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setActiveSection(s.id)}
                      className={`flex-1 py-1.5 px-3 text-xs rounded-md transition-all ${
                        activeSection === s.id
                          ? "bg-violet-500/20 text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {/* Section Content */}
                <div className="neon-card rounded-xl p-4">
                  <SectionCompare
                    leftTitle={left.query || "Left"}
                    rightTitle={right.query || "Right"}
                    leftContent={getSectionContent(left, activeSection)}
                    rightContent={getSectionContent(right, activeSection)}
                  />
                </div>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
