"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Brain } from "lucide-react";
import ResearchProgress from "@/components/ResearchProgress";
import { AgentStatus } from "@/lib/types/dashboard";

export interface ProgressSectionProps {
  isLoading: boolean;
  status: AgentStatus;
  progress: number;
  sourcesCount: number;
  error: string | null;
  stageMessage: string;
  stageDetail: string;
}

export function ProgressSection({
  isLoading,
  status,
  progress,
  sourcesCount,
  error,
  stageMessage,
  stageDetail,
}: ProgressSectionProps) {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <div className="neon-card rounded-xl p-4">
            <div className="flex items-center gap-2 text-sm mb-3" style={{ fontFamily: "var(--font-orbitron)" }}>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-glow-pulse" />
              <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent font-semibold">
                Neural Processing
              </span>
            </div>
            <ResearchProgress
              status={status as any}
              progress={progress}
              sourcesCount={sourcesCount}
              error={error}
              stageMessage={stageMessage}
              detail={stageDetail}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
