"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ThumbsUp, ThumbsDown, Scale, Lightbulb, CheckCircle, Loader2, Quote, Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Argument {
  claim: string;
  evidence: string;
  source?: string;
}

interface JudgeVerdict {
  verdict: string;
  reasoning: string;
  winner: "pro" | "con" | "neutral";
  score: { pro: number; con: number };
  keyInsights: string[];
}

interface DebateData {
  pro: Argument[];
  con: Argument[];
  judge: JudgeVerdict;
  balancedConclusion: string;
}

interface DebateModeProps {
  debateData?: DebateData;
  isRunning?: boolean;
}

export function DebateMode({ debateData, isRunning = false }: DebateModeProps) {
  const [animatedArgs, setAnimatedArgs] = useState({ pro: false, con: false });

  useEffect(() => {
    if (debateData) setAnimatedArgs({ pro: true, con: true });
  }, [debateData]);

  return (
    <div className="neon-card rounded-xl p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2" style={{ fontFamily: "var(--font-orbitron)" }}>
          <Sparkles className="w-5 h-5 text-violet-400" />
          <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent font-semibold">Debate Analysis</span>
        </div>
        {isRunning && (
          <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30 gap-1 animate-pulse">
            <Loader2 className="w-3 h-3" /> Analyzing...
          </Badge>
        )}
      </div>

      <AnimatePresence mode="wait">
        {isRunning && !debateData ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex items-center justify-center py-12">
            <div className="text-center space-y-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin mx-auto" />
                <Scale className="w-5 h-5 text-violet-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="text-sm text-muted-foreground">Pro and Con agents in battle...</p>
            </div>
          </motion.div>
        ) : debateData ? (
          <motion.div key="debate" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Pro */}
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
              className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <ThumbsUp className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <span className="font-semibold text-emerald-400 text-sm">Pro Position</span>
                <Badge className="ml-auto bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                  {debateData?.pro?.length || 0} arguments
                </Badge>
              </div>
              <div className="max-h-[300px] overflow-auto pr-2 space-y-2">
                {debateData?.pro?.map((arg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    className="p-3 rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors">
                    <div className="flex items-start gap-2 mb-1">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[10px] font-bold text-emerald-400 shrink-0">{i + 1}</span>
                      <p className="text-sm font-medium">{arg.claim}</p>
                    </div>
                    {arg.evidence && <div className="ml-7 p-2 rounded-lg bg-black/20"><p className="text-xs text-muted-foreground line-clamp-2">{arg.evidence}</p></div>}
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Con */}
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
              className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-red-500/20 flex items-center justify-center">
                  <ThumbsDown className="w-3.5 h-3.5 text-red-400" />
                </div>
                <span className="font-semibold text-red-400 text-sm">Con Position</span>
                <Badge className="ml-auto bg-red-500/20 text-red-400 border-red-500/30 text-xs">
                  {debateData?.con?.length || 0} arguments
                </Badge>
              </div>
              <div className="max-h-[300px] overflow-auto pr-2 space-y-2">
                {debateData?.con?.map((arg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    className="p-3 rounded-xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/20 hover:border-red-500/40 transition-colors">
                    <div className="flex items-start gap-2 mb-1">
                      <span className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center text-[10px] font-bold text-red-400 shrink-0">{i + 1}</span>
                      <p className="text-sm font-medium">{arg.claim}</p>
                    </div>
                    {arg.evidence && <div className="ml-7 p-2 rounded-lg bg-black/20"><p className="text-xs text-muted-foreground line-clamp-2">{arg.evidence}</p></div>}
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Judge */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="col-span-1 lg:col-span-2 mt-2">
              <div className={`p-5 rounded-2xl border-2 ${
                debateData?.judge?.winner === "pro" ? "border-emerald-500/40 bg-emerald-500/5" :
                debateData?.judge?.winner === "con" ? "border-red-500/40 bg-red-500/5" :
                "border-yellow-500/40 bg-yellow-500/5"
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Scale className={`w-5 h-5 ${
                      debateData?.judge?.winner === "pro" ? "text-emerald-400" :
                      debateData?.judge?.winner === "con" ? "text-red-400" : "text-yellow-400"
                    }`} />
                    <span className="font-bold text-sm" style={{ fontFamily: "var(--font-orbitron)" }}>JUDGE VERDICT</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-center"><p className="text-[10px] text-muted-foreground">Pro</p><p className="text-lg font-bold text-emerald-400">{debateData?.judge?.score.pro}</p></div>
                    <div className="text-center"><p className="text-[10px] text-muted-foreground">Con</p><p className="text-lg font-bold text-red-400">{debateData?.judge?.score.con}</p></div>
                  </div>
                </div>
                <div className="mb-3">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    debateData?.judge?.winner === "pro" ? "bg-emerald-500/20 text-emerald-400" :
                    debateData?.judge?.winner === "con" ? "bg-red-500/20 text-red-400" :
                    "bg-yellow-500/20 text-yellow-400"
                  }`}>
                    Winner: {debateData?.judge?.winner.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm mb-3">{debateData?.judge?.reasoning}</p>
                {debateData?.judge?.keyInsights.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">Key Insights:</p>
                    {debateData?.judge?.keyInsights.map((insight, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <Lightbulb className="w-3.5 h-3.5 text-yellow-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-muted-foreground">{insight}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Scale className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Run research to see debate analysis</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default DebateMode;
