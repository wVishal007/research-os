"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ThumbsUp,
  ThumbsDown,
  Scale,
  Lightbulb,
  Quote,
  AlertTriangle,
  ChevronRight,
  Loader2,
  CheckCircle2,
  XCircle,
  User,
  Bot,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

interface Argument {
  claim: string;
  evidence: string;
  sources: string[];
}

interface AgentPosition {
  arguments: Argument[];
  evidence: string;
  strongestPoint: string;
}

interface DebateResult {
  forPosition: AgentPosition;
  againstPosition: AgentPosition;
  balancedConclusion: string;
  judgeAnalysis?: {
    winner: "pro" | "con" | "tie";
    score: { pro: number; con: number };
    reasoning: string;
    keyInsights: string[];
  };
}

interface DebateState {
  status: "idle" | "analyzing" | "complete";
  progress: number;
  activeAgent: "pro" | "con" | "judge" | null;
  result: DebateResult | null;
  error: string | null;
}

const debateStatusLabels = {
  idle: "Ready to analyze",
  analyzing: "Analyzing...",
  complete: "Analysis complete",
};

const agentLabels = {
  pro: { label: "Pro", icon: ThumbsUp as React.ElementType, color: "text-green-500", bg: "bg-green-500/10" },
  con: { label: "Con", icon: ThumbsDown as React.ElementType, color: "text-red-500", bg: "bg-red-500/10" },
  judge: { label: "Judge", icon: Scale as React.ElementType, color: "text-violet-500", bg: "bg-violet-500/10" },
};

function ArgumentCard({
  argument,
  index,
  type,
  isHighlighted,
}: {
  argument: Argument;
  index: number;
  type: "pro" | "con";
  isHighlighted?: boolean;
}) {
  const colors = type === "pro" 
    ? { border: "border-green-500/30", bg: "bg-green-500/5", accent: "text-green-400" }
    : { border: "border-red-500/30", bg: "bg-red-500/5", accent: "text-red-400" };

  return (
    <motion.div
      initial={{ opacity: 0, x: type === "pro" ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`p-4 rounded-xl border ${colors.border} ${colors.bg} transition-all ${
        isHighlighted ? "ring-2 ring-yellow-500/50" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-6 h-6 rounded-full ${colors.bg} flex items-center justify-center shrink-0`}>
          <span className={`text-xs font-bold ${colors.accent}`}>{index + 1}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium mb-2">{argument.claim}</p>
          {argument.evidence && (
            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
              {argument.evidence}
            </p>
          )}
          {argument.sources.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {argument.sources.slice(0, 3).map((source, i) => (
                <Badge key={i} variant="outline" className="text-[10px] py-0 px-1.5">
                  {source}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function AgentColumn({
  title,
  agent,
  position,
  arguments_,
  isActive,
  isComplete,
}: {
  title: string;
  agent: "pro" | "con";
  position: AgentPosition;
  arguments_: Argument[];
  isActive: boolean;
  isComplete: boolean;
}) {
  const IconComponent = agentLabels[agent].icon;
  const color = agentLabels[agent].color;
  const bg = agentLabels[agent].bg;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4">
        <div className={`p-2 rounded-lg ${bg}`}>
          <IconComponent className={`w-5 h-5 ${color}`} />
        </div>
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="text-xs text-muted-foreground">
            {arguments_.length} arguments
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto max-h-[400px] pr-2">
        {arguments_.length > 0 ? (
          arguments_.map((arg, i) => (
            <ArgumentCard
              key={i}
              argument={arg}
              index={i}
              type={agent}
            />
          ))
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            {isActive ? (
              <div className="space-y-2">
                <Loader2 className="w-8 h-8 mx-auto animate-spin" />
                <p className="text-sm">Analyzing arguments...</p>
              </div>
            ) : (
              <p className="text-sm">Waiting for analysis...</p>
            )}
          </div>
        )}
      </div>

      {position.strongestPoint && (
        <div className="mt-4 p-3 rounded-lg bg-white/5 border border-white/10">
          <p className="text-xs text-muted-foreground mb-1">Strongest Point</p>
          <p className="text-sm font-medium">{position.strongestPoint}</p>
        </div>
      )}
    </div>
  );
}

function JudgePanel({
  judgeAnalysis,
  isActive,
}: {
  judgeAnalysis?: DebateResult["judgeAnalysis"];
  isActive: boolean;
}) {
  if (!judgeAnalysis && !isActive) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Scale className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Waiting for judge analysis...</p>
      </div>
    );
  }

  if (isActive) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-12 h-12 mx-auto mb-3 animate-spin text-violet-500" />
        <p className="text-sm text-muted-foreground">Evaluating arguments...</p>
      </div>
    );
  }

  if (!judgeAnalysis) return null;

  const winnerColors =
    judgeAnalysis.winner === "pro"
      ? { text: "text-green-500", bg: "bg-green-500/10" }
      : judgeAnalysis.winner === "con"
        ? { text: "text-red-500", bg: "bg-red-500/10" }
        : { text: "text-yellow-500", bg: "bg-yellow-500/10" };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-4">
        <div className="text-center">
          <p className="text-xs text-muted-foreground mb-1">Pro Score</p>
          <p className="text-2xl font-bold text-green-500">
            {judgeAnalysis.score.pro}
          </p>
        </div>
        <div className="p-2 rounded-full bg-white/5">
          <Scale className="w-6 h-6" />
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground mb-1">Con Score</p>
          <p className="text-2xl font-bold text-red-500">
            {judgeAnalysis.score.con}
          </p>
        </div>
      </div>

      <div className={`p-4 rounded-xl ${winnerColors.bg} border-2 ${winnerColors.text.replace("text-", "border-")}/30`}>
        <div className="flex items-center gap-2 mb-2">
          {judgeAnalysis.winner === "pro" ? (
            <ThumbsUp className={`w-5 h-5 ${winnerColors.text}`} />
          ) : judgeAnalysis.winner === "con" ? (
            <ThumbsDown className={`w-5 h-5 ${winnerColors.text}`} />
          ) : (
            <Scale className={`w-5 h-5 ${winnerColors.text}`} />
          )}
          <span className={`font-bold ${winnerColors.text}`}>
            {judgeAnalysis.winner === "tie"
              ? "Inconclusive"
              : `${judgeAnalysis.winner === "pro" ? "Pro" : "Con"} Wins`}
          </span>
        </div>
        <p className="text-sm">{judgeAnalysis.reasoning}</p>
      </div>

      {judgeAnalysis.keyInsights.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">Key Insights</p>
          {judgeAnalysis.keyInsights.map((insight, i) => (
            <div
              key={i}
              className="flex items-start gap-2 p-2 rounded-lg bg-white/5"
            >
              <Lightbulb className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
              <p className="text-xs">{insight}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InsightsPanel({ conclusion }: { conclusion: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <MessageSquare className="w-4 h-4 text-violet-500" />
        <span className="text-sm font-medium">Balanced Conclusion</span>
      </div>
      <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/30">
        <p className="text-sm leading-relaxed">{conclusion}</p>
      </div>
    </div>
  );
}

interface DebateModeUIProps {
  query: string;
  researchContent: string;
  onRunDebate?: () => void;
  testMode?: boolean;
}

export default function DebateModeUI({
  query,
  researchContent,
  onRunDebate,
  testMode = false,
}: DebateModeUIProps) {
  const [state, setState] = useState<DebateState>({
    status: "idle",
    progress: 0,
    activeAgent: null,
    result: null,
    error: null,
  });
  const [debateResult, setDebateResult] = useState<DebateResult | null>(null);

  const fetchDebate = useCallback(async () => {
    if (!query || !researchContent) return;

    setState({
      status: "analyzing",
      progress: 10,
      activeAgent: "pro",
      result: null,
      error: null,
    });

    try {
      const response = await fetch("/api/research/debate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          researchContent: researchContent.slice(0, 5000),
          forLabel: "Benefits",
          againstLabel: "Concerns",
          testMode,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to run debate analysis");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Analysis failed");
      }

      setDebateResult(data.debate);
      setState({
        status: "complete",
        progress: 100,
        activeAgent: null,
        result: data.debate,
        error: null,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        status: "idle",
        error: err instanceof Error ? err.message : "Analysis failed",
      }));
    }
  }, [query, researchContent, testMode]);

  const hasContent = useMemo(
    () => Boolean(query && researchContent),
    [query, researchContent]
  );

  const handleRunDebate = useCallback(() => {
    if (onRunDebate) {
      onRunDebate();
    } else {
      fetchDebate();
    }
  }, [fetchDebate, onRunDebate]);

  const proArgs = debateResult?.forPosition.arguments.map((a) => ({
    claim: a.claim,
    evidence: a.evidence,
    sources: a.sources,
  })) || [];

  const conArgs = debateResult?.againstPosition.arguments.map((a) => ({
    claim: a.claim,
    evidence: a.evidence,
    sources: a.sources,
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-violet-500" />
          <h2 className="text-lg font-semibold">Debate Analysis</h2>
          <Badge variant="outline" className="ml-2">
            {debateResult ? "Complete" : "Ready"}
          </Badge>
        </div>
        <Button
          onClick={handleRunDebate}
          disabled={!hasContent || state.status === "analyzing"}
          size="sm"
        >
          {state.status === "analyzing" ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Scale className="w-4 h-4 mr-2" />
              Run Debate
            </>
          )}
        </Button>
      </div>

      {state.error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 text-sm">
          {state.error}
        </div>
      )}

      {state.status === "analyzing" && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Running parallel analysis...</span>
            <span className="text-xs">({state.progress}%)</span>
          </div>
          <Progress value={state.progress} className="h-1" />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card border-white/5">
          <CardContent className="pt-4">
            <AgentColumn
              title="Pro Position"
              agent="pro"
              position={
                debateResult?.forPosition || {
                  arguments: [],
                  evidence: "",
                  strongestPoint: "",
                }
              }
              arguments_={proArgs}
              isActive={state.activeAgent === "pro"}
              isComplete={state.status === "complete"}
            />
          </CardContent>
        </Card>

        <Card className="glass-card border-white/5">
          <CardContent className="pt-4">
            <AgentColumn
              title="Con Position"
              agent="con"
              position={
                debateResult?.againstPosition || {
                  arguments: [],
                  evidence: "",
                  strongestPoint: "",
                }
              }
              arguments_={conArgs}
              isActive={state.activeAgent === "con"}
              isComplete={state.status === "complete"}
            />
          </CardContent>
        </Card>

        <Card className="glass-card border-white/5">
          <CardContent className="pt-4">
            <JudgePanel
              judgeAnalysis={debateResult?.judgeAnalysis}
              isActive={state.activeAgent === "judge"}
            />
          </CardContent>
        </Card>
      </div>

      <AnimatePresence>
        {debateResult?.balancedConclusion && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="glass-card border-white/5">
              <CardContent className="pt-4">
                <InsightsPanel conclusion={debateResult.balancedConclusion} />
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}