"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  FileCheck,
  GitBranch,
  Lightbulb,
  Layers,
  CheckCircle,
  Loader2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Brain,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

const stepConfig: Record<string, { icon: React.ElementType; color: string; glow: string }> = {
  Collect: { icon: Search, color: "text-blue-500", glow: "group-hover:shadow-blue-500/50" },
  Analyze: { icon: FileCheck, color: "text-green-500", glow: "group-hover:shadow-green-500/50" },
  Validate: { icon: GitBranch, color: "text-purple-500", glow: "group-hover:shadow-purple-500/50" },
  Synthesize: { icon: Layers, color: "text-orange-500", glow: "group-hover:shadow-orange-500/50" },
  Generate: { icon: Sparkles, color: "text-violet-500", glow: "group-hover:shadow-violet-500/50" },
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
      case "complete":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "running":
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case "failed":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <div className="w-4 h-4 rounded-full border-2 border-white/20" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "complete":
        return "border-green-500/30 bg-green-500/10";
      case "running":
        return "border-blue-500/30 bg-blue-500/10";
      case "failed":
        return "border-red-500/30 bg-red-500/10";
      default:
        return "border-white/10";
    }
  };

  const completedCount = steps.filter((s) => s.status === "complete").length;
  const runningCount = steps.filter((s) => s.status === "running").length;
  const progress = Math.round((completedCount / steps.length) * 100);

  return (
    <Card className="border-0 bg-transparent">
      <CardHeader className="pb-2">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center justify-between w-full text-left"
        >
          <CardTitle className="flex items-center gap-2 text-lg">
            <Brain className="w-5 h-5 text-cyan-500" />
            AI Reasoning
          </CardTitle>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </button>
      </CardHeader>
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <CardContent>
              <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
                <span>Progress: {progress}%</span>
                <span className="text-white/20">•</span>
                <span>{completedCount} of {steps.length} steps</span>
                {runningCount > 0 && (
                  <>
                    <span className="text-white/20">•</span>
                    <span className="text-blue-500">Running...</span>
                  </>
                )}
              </div>

              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-white/10" />

                <div className="space-y-4">
                  {steps.map((step, index) => {
                    const config = stepConfig[step.name] || { icon: Brain, color: "text-gray-500", glow: "" };
                    const Icon = config.icon;
                    const isActive = step.status === "running";
                    const isComplete = step.status === "complete";

                    return (
                      <motion.div
                        key={step.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`relative flex items-start gap-4 ${getStatusColor(step.status)} rounded-xl p-3 border`}
                      >
                        <div className="relative z-10">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                              isComplete
                                ? "bg-green-500/20 border-green-500"
                                : isActive
                                ? "bg-blue-500/20 border-blue-500 animate-pulse"
                                : "bg-white/5 border-white/20"
                            }`}
                          >
                            {getStatusIcon(step.status)}
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`font-medium ${
                                isComplete
                                  ? "text-green-500"
                                  : isActive
                                  ? "text-blue-500"
                                  : ""
                              }`}
                            >
                              {step.label}
                            </span>
                            {isActive && (
                              <Badge variant="outline" className="text-[10px] py-0">
                                Active
                              </Badge>
                            )}
                          </div>

                          {step.message && (
                            <p className="text-xs text-muted-foreground truncate">
                              {step.message}
                            </p>
                          )}

                          {step.duration && isComplete && (
                            <p className="text-[10px] text-muted-foreground mt-1">
                              {(step.duration / 1000).toFixed(2)}s
                            </p>
                          )}
                        </div>

                        <Icon
                          className={`w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 ${config.color} opacity-30`}
                        />
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {completedCount === steps.length && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-500">
                      Reasoning complete
                    </span>
                  </div>
                </motion.div>
              )}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

export default ReasoningPanel;