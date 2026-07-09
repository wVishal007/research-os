"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Loader2, CheckCircle2, Circle, AlertCircle, Brain, Database, Shield, GitBranch, Lightbulb, Layers, FileText, BookOpen } from "lucide-react";

export type ProgressStatus =
  | "idle"
  | "planning"
  | "researching"
  | "fact_checking"
  | "analyzing_contradictions"
  | "reflecting"
  | "synthesizing"
  | "generating_report"
  | "generating_diagrams"
  | "generating_extras"
  | "validating"
  | "checking_plagiarism"
  | "rewriting"
  | "computing_trust_score"
  | "formatting_output"
  | "debate_mode"
  | "complete"
  | "error";

interface StageInfo {
  key: ProgressStatus;
  label: string;
  emoji: string;
  icon: React.ReactNode;
  range: [number, number];
  description: string;
}

const STAGES: StageInfo[] = [
  { key: "planning", label: "Planning", emoji: "🧠", icon: <Brain className="w-4 h-4" />, range: [5, 15], description: "Analyzing query and creating research strategy" },
  { key: "researching", label: "Researching", emoji: "🔍", icon: <Database className="w-4 h-4" />, range: [15, 50], description: "Gathering information from multiple sources" },
  { key: "fact_checking", label: "Validating", emoji: "✅", icon: <Shield className="w-4 h-4" />, range: [50, 60], description: "Verifying facts and checking reliability" },
  { key: "analyzing_contradictions", label: "Analyzing", emoji: "🔀", icon: <GitBranch className="w-4 h-4" />, range: [60, 70], description: "Detecting conflicts and inconsistencies" },
  { key: "reflecting", label: "Reflecting", emoji: "💡", icon: <Lightbulb className="w-4 h-4" />, range: [70, 80], description: "Improving content and addressing weaknesses" },
  { key: "synthesizing", label: "Synthesizing", emoji: "✨", icon: <Layers className="w-4 h-4" />, range: [80, 92], description: "Combining all findings into coherent insights" },
  { key: "generating_report", label: "Writing", emoji: "✍️", icon: <FileText className="w-4 h-4" />, range: [92, 93], description: "Generating comprehensive report" },
  { key: "generating_diagrams", label: "Visualizing", emoji: "📊", icon: <FileText className="w-4 h-4" />, range: [93, 94], description: "Creating research diagrams and charts" },
  { key: "generating_extras", label: "Creating", emoji: "📝", icon: <BookOpen className="w-4 h-4" />, range: [98, 100], description: "Creating dissertation and synopsis" },
];

interface ResearchProgressProps {
  status: ProgressStatus;
  progress: number;
  sourcesCount?: number;
  error?: string | null;
  stageMessage?: string;
  detail?: string;
}

export default function ResearchProgress({
  status,
  progress,
  sourcesCount = 0,
  error,
  stageMessage,
  detail,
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

  const getStatusIcon = (stage: StageInfo, idx: number) => {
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
        <div className="h-2 dark:bg-slate-800 bg-slate-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-600 to-purple-600"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {currentStage && status !== "complete" && status !== "error" && (
          <motion.div
            key={status}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex items-center gap-3 p-3 bg-violet-500/10 border border-violet-500/30 rounded-lg"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="p-2 bg-violet-500 rounded-lg text-white"
            >
              {currentStage.icon}
            </motion.div>
            <div className="flex-1">
              <p className="text-sm font-medium text-white">
                {currentStage.emoji} {stageMessage || currentStage.label}
              </p>
              <p className="text-xs text-violet-300">{detail || currentStage.description}</p>
            </div>
            <motion.span
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="text-xs text-violet-400"
            >
              {Math.round(progress)}%
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-1">
        {STAGES.map((stage, idx) => (
          <motion.div
            key={stage.key}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.03 }}
            className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-all ${
              idx === stageIndex && status !== "complete"
                ? "bg-violet-500/10 border-l-2 border-violet-500"
                : idx < stageIndex
                  ? "bg-green-500/5 border-l-2 border-green-500/50"
                  : "bg-transparent border-l-2 border-transparent"
            }`}
          >
             <div
               className={`p-1.5 rounded-md transition-all ${
                 idx === stageIndex && status !== "complete"
                   ? "dark:bg-violet-500 bg-violet-400 text-white shadow-lg dark:shadow-violet-500/30 shadow-violet-400/30"
                   : idx < stageIndex
                     ? "dark:bg-green-500 bg-green-400 text-white"
                     : "dark:bg-slate-700 bg-slate-300 dark:text-slate-500 text-slate-400"
               }`}
            >
              {getStatusIcon(stage, idx)}
            </div>
            <span
               className={`text-sm ${
                 idx === stageIndex && status !== "complete"
                   ? "dark:text-white text-violet-600 font-medium"
                   : idx < stageIndex
                     ? "dark:text-green-400 text-green-600"
                     : "dark:text-slate-500 text-slate-400"
               }`}
            >
              {stage.emoji} {stage.label}
            </span>
          </motion.div>
        ))}
      </div>

      {sourcesCount > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-sm text-blue-400 flex items-center gap-2 p-2 bg-blue-500/10 rounded-lg"
        >
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="w-2 h-2 rounded-full bg-blue-500"
          />
          Found {sourcesCount} unique source{sourcesCount !== 1 ? "s" : ""}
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