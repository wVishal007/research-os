"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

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
  startTime?: number;
}

const STAGE_PREFIXES: Record<string, string> = {
  planning: "PLANNER",
  researching: "RESEARCH",
  fact_checking: "FACT-CHECK",
  analyzing_contradictions: "CONTRADICTION",
  reflecting: "REFLECTION",
  synthesizing: "SYNTHESIS",
  generating_report: "REPORT",
  validating: "VALIDATOR",
  checking_plagiarism: "PLAGIARISM",
  rewriting: "REWRITE",
  computing_trust_score: "TRUST",
  formatting_output: "FORMAT",
  debate_mode: "DEBATE",
};

const STAGE_COLORS: Record<string, string> = {
  planning: "text-cyan-400",
  researching: "text-blue-400",
  fact_checking: "text-emerald-400",
  analyzing_contradictions: "text-amber-400",
  reflecting: "text-yellow-400",
  synthesizing: "text-purple-400",
  generating_report: "text-violet-400",
  validating: "text-green-400",
  checking_plagiarism: "text-orange-400",
  rewriting: "text-pink-400",
  computing_trust_score: "text-teal-400",
  formatting_output: "text-sky-400",
  debate_mode: "text-rose-400",
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function LogLine({
  entry,
  index,
  elapsed,
  isLast,
}: {
  entry: StageEntry;
  index: number;
  elapsed: number;
  isLast: boolean;
}) {
  const prefix = STAGE_PREFIXES[entry.status] || entry.status.toUpperCase();
  const colorClass = STAGE_COLORS[entry.status] || "text-muted-foreground";
  const ts = formatTime(elapsed);

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex gap-0 leading-relaxed"
    >
      <span className="text-zinc-600 shrink-0 select-none">[{ts}]</span>
      <span className="text-zinc-700 mx-1.5 shrink-0">&gt;</span>
      <span className={`shrink-0 font-bold ${colorClass}`}>
        [{prefix}]
      </span>
      <span className="text-zinc-300 ml-1.5 flex-1 min-w-0">
        {entry.message}
        {isLast && (
          <span className="inline-block w-[7px] h-[14px] bg-emerald-400 ml-1 align-middle animate-[terminal-blink_1s_step-end_infinite]" />
        )}
      </span>
    </motion.div>
  );
}

function DetailLine({
  text,
  elapsed,
}: {
  text: string;
  elapsed: number;
}) {
  const ts = formatTime(elapsed);
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="flex gap-0 leading-relaxed"
    >
      <span className="text-zinc-700 shrink-0 select-none">[{ts}]</span>
      <span className="text-zinc-800 mx-1.5 shrink-0">&nbsp;</span>
      <span className="text-zinc-600 ml-1.5 flex-1 min-w-0 pl-[1px]">
        {text}
      </span>
    </motion.div>
  );
}

export function ThinkingLog({ stageHistory, progress, sourcesCount }: ThinkingLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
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

  return (
    <div className="w-full max-w-3xl mx-auto px-3 md:px-0">
      {/* Terminal container */}
      <div className="rounded-lg border border-emerald-500/20 bg-black/[0.03] dark:bg-black/60 overflow-hidden">
        {/* Terminal title bar */}
        <div className="flex items-center gap-2 px-4 py-2 border-b border-emerald-500/10 bg-emerald-500/[0.03]">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
          </div>
          <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-500/70 ml-2 tracking-widest uppercase">
            ResearchOS Neural Pipeline
          </span>
          <span className="text-[10px] font-mono text-zinc-500 ml-auto">
            {formatTime(elapsed)}
          </span>
        </div>

        {/* Terminal body */}
        <div
          ref={scrollRef}
          className="p-4 font-mono text-[13px] leading-6 max-h-[55vh] overflow-y-auto scrollbar-hide"
        >
          {/* Init line */}
          <div className="text-emerald-600/70 dark:text-emerald-500/60 mb-1">
            ResearchOS v1.0 — Autonomous Research Pipeline
          </div>
          <div className="text-zinc-500 mb-3">
            ─────────────────────────────────────────────────
          </div>

          {/* Log lines */}
          <AnimatePresence mode="popLayout">
            {stageHistory.map((entry, i) => {
              const entryElapsed = Math.round(
                (entry.timestamp - startTime.current) / 1000
              );
              const isLast = i === stageHistory.length - 1;
              return (
                <div key={`${entry.status}-${i}-${entry.timestamp}`}>
                  <LogLine
                    entry={entry}
                    index={i}
                    elapsed={entryElapsed}
                    isLast={isLast}
                  />
                  {entry.detail && (
                    <DetailLine text={entry.detail} elapsed={entryElapsed} />
                  )}
                </div>
              );
            })}
          </AnimatePresence>

          {/* Sources line (when first detected) */}
          {sourcesCount > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-0 leading-relaxed"
            >
              <span className="text-zinc-600 shrink-0 select-none">
                [{formatTime(elapsed)}]
              </span>
              <span className="text-zinc-700 mx-1.5 shrink-0">&gt;</span>
              <span className="text-blue-400 shrink-0 font-bold">[SOURCES]</span>
              <span className="text-zinc-300 ml-1.5">
                {sourcesCount} unique source{sourcesCount !== 1 ? "s" : ""} discovered
              </span>
            </motion.div>
          )}

          {/* Active cursor when not complete */}
          {progress < 100 && (
            <div className="flex gap-0 leading-relaxed mt-0.5">
              <span className="text-zinc-600 shrink-0 select-none">
                [{formatTime(elapsed)}]
              </span>
              <span className="text-zinc-700 mx-1.5 shrink-0">&gt;</span>
              <span className="text-emerald-400 animate-[terminal-blink_1s_step-end_infinite]">
                █
              </span>
            </div>
          )}

          {/* Complete banner */}
          {progress >= 100 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="text-zinc-500 mt-2 mb-1">
                ─────────────────────────────────────────────────
              </div>
              <div className="text-emerald-400 font-bold">
                ✓ RESEARCH COMPLETE — {formatTime(elapsed)} | {sourcesCount} sources | {Math.round(progress)}% done
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
