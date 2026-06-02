"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, FileCheck, GitBranch, Lightbulb, Layers,
  CheckCircle, Loader2, XCircle, ChevronDown, ChevronUp,
  Sparkles, Brain,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ReasoningStep {
  name: string;
  label: string;
  status: "pending" | "running" | "complete" | "failed";
  message?: string;
  duration?: number;
}

interface ReasoningPanelProps {
  steps?: ReasoningStep[];
}

const stepConfig: Record<string, { icon: React.ElementType; color: string }> = {
  Collect: { icon: Search, color: "text-cyan-400" },
  Analyze: { icon: FileCheck, color: "text-green-400" },
  Validate: { icon: GitBranch, color: "text-purple-400" },
  Synthesize: { icon: Layers, color: "text-pink-400" },
  Generate: { icon: Sparkles, color: "text-violet-400" },
};

const defaultSteps: ReasoningStep[] = [
  { name: "Collect", label: "Collecting Sources", status: "pending" },
  { name: "Analyze", label: "Analyzing Evidence", status: "pending" },
  { name: "Validate", label: "Validating Claims", status: "pending" },
  { name: "Synthesize", label: "Synthesizing Findings", status: "pending" },
  { name: "Generate", label: "Generating Summary", status: "pending" },
];

export function ReasoningPanel({ steps = defaultSteps }: ReasoningPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "complete": return <CheckCircle className="w-4 h-4 text-green-400" />;
      case "running": return <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />;
      case "failed": return <XCircle className="w-4 h-4 text-red-400" />;
      default: return <div className="w-4 h-4 rounded-full border-2 border-white/20" />;
    }
  };

  const getStatusBorder = (status: string) => {
    switch (status) {
      case "complete": return "border-green-500/30 bg-green-500/10";
      case "running": return "border-cyan-500/30 bg-cyan-500/10";
      case "failed": return "border-red-500/30 bg-red-500/10";
      default: return "border-white/5 bg-white/5";
    }
  };

  const completedCount = steps.filter((s) => s.status === "complete").length;
  const runningCount = steps.filter((s) => s.status === "running").length;
  const progress = Math.round((completedCount / steps.length) * 100);

  return (
    <div className="neon-card rounded-xl p-4">
      <button onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full text-left">
        <div className="flex items-center gap-2 text-sm" style={{ fontFamily: "var(--font-orbitron)" }}>
          <Brain className="w-4 h-4 text-cyan-400" />
          <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent font-semibold">
            AI Reasoning
          </span>
        </div>
        {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Progress: {progress}%</span>
                <span className="text-white/10">•</span>
                <span>{completedCount} of {steps.length}</span>
                {runningCount > 0 && (
                  <>
                    <span className="text-white/10">•</span>
                    <span className="text-cyan-400">Running...</span>
                  </>
                )}
              </div>

              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyan-500/30 via-purple-500/30 to-transparent" />
                <div className="space-y-3">
                  {steps.map((step, index) => {
                    const config = stepConfig[step.name] || { icon: Brain, color: "text-gray-500" };
                    const Icon = config.icon;
                    const isActive = step.status === "running";

                    return (
                      <motion.div
                        key={step.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`relative flex items-start gap-3 ${getStatusBorder(step.status)} rounded-xl p-3 border`}
                      >
                        <div className="relative z-10">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                            step.status === "complete" ? "bg-green-500/20 border-green-500" :
                            isActive ? "bg-cyan-500/20 border-cyan-500 animate-pulse" :
                            "bg-white/5 border-white/10"
                          }`}>
                            {getStatusIcon(step.status)}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`font-medium text-sm ${
                              step.status === "complete" ? "text-green-400" :
                              isActive ? "text-cyan-400" : ""
                            }`}>{step.label}</span>
                            {isActive && <Badge className="text-[10px] py-0 bg-cyan-500/20 text-cyan-400 border-cyan-500/30">Active</Badge>}
                          </div>
                          {step.message && <p className="text-xs text-muted-foreground truncate">{step.message}</p>}
                          {step.duration && step.status === "complete" && (
                            <p className="text-[10px] text-muted-foreground mt-1">{(step.duration / 1000).toFixed(2)}s</p>
                          )}
                        </div>
                        <Icon className={`w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 ${config.color} opacity-30`} />
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {completedCount === steps.length && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-green-400">Reasoning complete</span>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ReasoningPanel;
