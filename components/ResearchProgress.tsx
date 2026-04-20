"use client";

import { motion } from "framer-motion";
import { Loader2, CheckCircle2, Circle, AlertCircle } from "lucide-react";

export type ProgressStatus =
  | "idle"
  | "planning"
  | "researching"
  | "fact_checking"
  | "analyzing_contradictions"
  | "reflecting"
  | "synthesizing"
  | "generating_report"
  | "generating_extras"
  | "complete"
  | "error";

interface StageInfo {
  key: ProgressStatus;
  label: string;
  emoji: string;
  range: [number, number];
}

const STAGES: StageInfo[] = [
  { key: "planning", label: "Planning research strategy", emoji: "🧠", range: [5, 15] },
  { key: "researching", label: "Searching and gathering information", emoji: "🔍", range: [15, 50] },
  { key: "fact_checking", label: "Validating facts and claims", emoji: "✅", range: [50, 60] },
  { key: "analyzing_contradictions", label: "Analyzing contradictions", emoji: "🔀", range: [60, 70] },
  { key: "reflecting", label: "Reflecting on findings", emoji: "💡", range: [70, 80] },
  { key: "synthesizing", label: "Synthesizing insights", emoji: "✨", range: [80, 92] },
  { key: "generating_report", label: "Writing comprehensive report", emoji: "✍️", range: [92, 98] },
  { key: "generating_extras", label: "Generating additional content", emoji: "📝", range: [98, 100] },
];

interface ResearchProgressProps {
  status: ProgressStatus;
  progress: number;
  sourcesCount?: number;
  error?: string | null;
}

export default function ResearchProgress({
  status,
  progress,
  sourcesCount = 0,
  error,
}: ResearchProgressProps) {
  const getCurrentStage = (): StageInfo | undefined => {
    if (status === "complete") return undefined;
    if (status === "error") return undefined;
    return STAGES.find((s) => s.key === status) || STAGES[0];
  };

  const getStageIndex = (): number => {
    const idx = STAGES.findIndex((s) => s.key === status);
    return idx >= 0 ? idx : 0;
  };

  const currentStage = getCurrentStage();
  const stageIndex = getStageIndex();

  const getStatusIcon = (stageKey: ProgressStatus, idx: number) => {
    if (status === "error") {
      return <AlertCircle className="w-4 h-4 text-red-500" />;
    }
    if (status === "complete") {
      return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    }
    if (idx < stageIndex) {
      return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    }
    if (idx === stageIndex) {
      return <Loader2 className="w-4 h-4 text-violet-500 animate-spin" />;
    }
    return <Circle className="w-4 h-4 text-slate-500" />;
  };

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
        <div className="flex items-center gap-2 text-red-500">
          <AlertCircle className="w-5 h-5" />
          <span className="font-medium">Error</span>
        </div>
        <p className="text-sm text-red-400 mt-2">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium text-violet-400">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-600 to-purple-600"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="space-y-2">
        {STAGES.slice(0, -1).map((stage, idx) => (
          <motion.div
            key={stage.key}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`flex items-center gap-3 p-2 rounded-lg transition-all ${
              idx === stageIndex
                ? "bg-violet-500/10 border border-violet-500/30"
                : idx < stageIndex
                  ? "bg-green-500/5"
                  : "bg-transparent"
            }`}
          >
            <div
              className={`p-1.5 rounded-md transition-all ${
                idx === stageIndex
                  ? "bg-violet-500 text-white shadow-lg shadow-violet-500/30"
                  : idx < stageIndex
                    ? "bg-green-500 text-white"
                    : "bg-slate-700 text-slate-500"
              }`}
            >
              {getStatusIcon(stage.key, idx)}
            </div>
            <span
              className={`text-sm ${
                idx === stageIndex
                  ? "text-white font-medium"
                  : idx < stageIndex
                    ? "text-green-400"
                    : "text-slate-500"
              }`}
            >
              {stage.emoji} {stage.label}
            </span>
            {idx === stageIndex && currentStage && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="ml-auto text-xs text-violet-400"
              >
                {Math.round(progress)}%
              </motion.span>
            )}
          </motion.div>
        ))}
      </div>

      {sourcesCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-blue-400 flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          Found {sourcesCount} source{sourcesCount !== 1 ? "s" : ""}...
        </motion.div>
      )}

      {status === "complete" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-2 text-green-400 p-3 rounded-lg bg-green-500/10 border border-green-500/20"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-medium">Research complete!</span>
        </motion.div>
      )}
    </div>
  );
}