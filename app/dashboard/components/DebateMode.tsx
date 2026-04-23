"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ThumbsUp,
  ThumbsDown,
  Scale,
  Lightbulb,
  CheckCircle,
  Loader2,
  Quote,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    if (debateData) {
      setAnimatedArgs({ pro: true, con: true });
    }
  }, [debateData]);

  const getWinnerColor = (winner: string) => {
    switch (winner) {
      case "pro": return "text-green-500";
      case "con": return "text-red-500";
      default: return "text-yellow-500";
    }
  };

  const getWinnerBg = (winner: string) => {
    switch (winner) {
      case "pro": return "bg-green-500/20 border-green-500/50";
      case "con": return "bg-red-500/20 border-red-500/50";
      default: return "bg-yellow-500/20 border-yellow-500/50";
    }
  };

  return (
    <Card className="border-0 bg-transparent">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-violet-500" />
            Debate Analysis
          </CardTitle>
          {isRunning && (
            <Badge variant="outline" className="gap-1 animate-pulse">
              <Loader2 className="w-3 h-3" />
              Analyzing...
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          {isRunning && !debateData ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center py-16"
            >
              <div className="text-center space-y-4">
                <div className="relative">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="w-16 h-16 rounded-full border-2 border-violet-500/30 border-t-violet-500 mx-auto"
                  />
                  <Scale className="w-6 h-6 text-violet-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Pro and Con agents in battle...
                </p>
              </div>
            </motion.div>
          ) : debateData ? (
            <motion.div
              key="debate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-4"
            >
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ staggerChildren: 0.1 }}
                className="space-y-3"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                    <ThumbsUp className="w-4 h-4 text-green-500" />
                  </div>
                  <span className="font-semibold text-green-500">Pro Position</span>
                  <Badge variant="success" className="ml-auto">
                    {debateData?.pro?.length || 0} arguments
                  </Badge>
                </div>
                <div className="h-[300px] overflow-auto pr-2 space-y-3">
                  {debateData?.pro?.map((arg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20"
                    >
                      <div className="flex items-start gap-2 mb-2">
                        <span className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-xs font-bold text-green-500">
                          {i + 1}
                        </span>
                        <p className="text-sm font-medium flex-1">{arg.claim}</p>
                      </div>
                      {arg.evidence && (
                        <div className="ml-8 p-2 rounded-lg bg-black/20">
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {arg.evidence}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ staggerChildren: 0.1 }}
                className="space-y-3"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
                    <ThumbsDown className="w-4 h-4 text-red-500" />
                  </div>
                  <span className="font-semibold text-red-500">Con Position</span>
                  <Badge variant="destructive" className="ml-auto">
                    {debateData?.con?.length || 0} arguments
                  </Badge>
                </div>
                <div className="h-[300px] overflow-auto pr-2 space-y-3">
                  {debateData?.con?.map((arg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-4 rounded-xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/20"
                    >
                      <div className="flex items-start gap-2 mb-2">
                        <span className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center text-xs font-bold text-red-500">
                          {i + 1}
                        </span>
                        <p className="text-sm font-medium flex-1">{arg.claim}</p>
                      </div>
                      {arg.evidence && (
                        <div className="ml-8 p-2 rounded-lg bg-black/20">
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {arg.evidence}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="col-span-1 lg:col-span-2 mt-4"
              >
                <div className={`p-6 rounded-2xl border-2 ${getWinnerBg(debateData?.judge?.winner)}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Scale className={`w-6 h-6 ${getWinnerColor(debateData?.judge?.winner)}`} />
                      <span className="font-bold text-lg">JUDGE VERDICT</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">Pro</p>
                        <p className="text-2xl font-bold text-green-500">
                          {debateData?.judge?.score.pro}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">Con</p>
                        <p className="text-2xl font-bold text-red-500">
                          {debateData?.judge?.score.con}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <Badge className={`${getWinnerColor(debateData?.judge?.winner)} bg-transparent`}>
                      Winner: {debateData?.judge?.winner.toUpperCase()}
                    </Badge>
                  </div>

                  <p className="text-sm mb-4">{debateData?.judge?.reasoning}</p>

                  {debateData?.judge?.keyInsights.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        Key Insights:
                      </p>
                      {debateData?.judge?.keyInsights.map((insight, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <Lightbulb className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                          <p className="text-xs">{insight}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <Scale className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>Run research to see debate analysis</p>
            </div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

export default DebateMode;