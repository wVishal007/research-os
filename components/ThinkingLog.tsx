"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Search, Shield, GitBranch, Lightbulb, Layers, FileText, BookOpen, Loader2, CheckCircle2, Pencil, TrendingUp, Zap, Clock } from "lucide-react";
import { useTypewriter } from "@/app/dashboard/hooks/useTypewriter";

interface StageEntry {
  status: string;
  message: string;
  detail?: string;
  timestamp: number;
}

interface ThinkingLogProps {
  stageHistory: StageEntry[];
  progress: number;
  sourcesCount: number;
}

const STAGE_ICONS: Record<string, React.ReactNode> = {
  planning: <Brain className="w-3.5 h-3.5" />,
  researching: <Search className="w-3.5 h-3.5" />,
  fact_checking: <Shield className="w-3.5 h-3.5" />,
  analyzing_contradictions: <GitBranch className="w-3.5 h-3.5" />,
  reflecting: <Lightbulb className="w-3.5 h-3.5" />,
  synthesizing: <Layers className="w-3.5 h-3.5" />,
  generating_report: <Pencil className="w-3.5 h-3.5" />,
  validating: <CheckCircle2 className="w-3.5 h-3.5" />,
  checking_plagiarism: <Shield className="w-3.5 h-3.5" />,
  rewriting: <FileText className="w-3.5 h-3.5" />,
  computing_trust_score: <TrendingUp className="w-3.5 h-3.5" />,
  formatting_output: <BookOpen className="w-3.5 h-3.5" />,
  debate_mode: <Zap className="w-3.5 h-3.5" />,
};

function TypewriterLine({
  text,
  detail,
  speed = 20,
  onComplete,
}: {
  text: string;
  detail?: string;
  speed?: number;
  onComplete?: () => void;
}) {
  const { displayed, isTyping } = useTypewriter(text, { speed, enabled: true, onComplete });

  return (
    <span>
      {displayed}
      {isTyping && (
        <span className="inline-block w-[2px] h-[1em] bg-primary ml-0.5 align-text-bottom animate-[typewriter-cursor_1s_step-end_infinite]" />
      )}
    </span>
  );
}

function LogEntry({
  entry,
  isActive,
  isLast,
  onComplete,
}: {
  entry: StageEntry;
  isActive: boolean;
  isLast: boolean;
  onComplete?: () => void;
}) {
  const icon = STAGE_ICONS[entry.status] || <Brain className="w-3.5 h-3.5" />;
  const elapsed = Math.round((Date.now() - entry.timestamp) / 1000);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="flex items-start gap-2.5 group"
    >
      <div className="mt-0.5 shrink-0">
        {isActive ? (
          <div className="p-1 rounded-md bg-primary/15 text-primary animate-pulse">
            {icon}
          </div>
        ) : (
          <div className="p-1 rounded-md bg-primary/10 text-primary/60">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm leading-relaxed">
          {isActive && isLast ? (
            <TypewriterLine
              text={entry.message}
              speed={20}
              onComplete={onComplete}
            />
          ) : (
            <span>{entry.message}</span>
          )}
        </div>
        {entry.detail && isActive && (
          <div className="text-xs text-muted-foreground mt-0.5 truncate">
            {entry.detail}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function ThinkingLog({ stageHistory, progress, sourcesCount }: ThinkingLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeTyping, setActiveTyping] = useState(true);
  const startTime = useRef(Date.now());
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime.current) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [stageHistory]);

  useEffect(() => {
    setActiveTyping(true);
  }, [stageHistory.length]);

  return (
    <div className="flex flex-col items-center justify-center py-8 md:py-16 px-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 mb-6"
      >
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
            <Brain className="w-5 h-5 text-primary" />
          </div>
          <div className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-primary animate-ping opacity-75" />
        </div>
        <div>
          <h2 className="text-sm font-semibold">Researching</h2>
          <p className="text-xs text-muted-foreground">
            {Math.round(progress)}% complete &middot; {elapsed}s elapsed
          </p>
        </div>
      </motion.div>

      {/* Progress bar */}
      <div className="w-full max-w-md mb-6">
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary/60 to-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Log entries */}
      <div
        ref={scrollRef}
        className="w-full max-w-md space-y-3 max-h-[50vh] overflow-y-auto pr-1 scrollbar-hide"
      >
        <AnimatePresence mode="popLayout">
          {stageHistory.map((entry, i) => (
            <LogEntry
              key={`${entry.status}-${i}`}
              entry={entry}
              isActive={i === stageHistory.length - 1}
              isLast={i === stageHistory.length - 1}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Sources counter */}
      {sourcesCount > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 text-xs text-muted-foreground flex items-center gap-1.5"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          Found {sourcesCount} source{sourcesCount !== 1 ? "s" : ""}
        </motion.div>
      )}
    </div>
  );
}
