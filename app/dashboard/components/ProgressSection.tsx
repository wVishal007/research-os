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
          <div className="glass-card border-white/5">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-violet-500 animate-pulse" />
              <span className="text-lg font-medium">Research Progress</span>
            </div>
            <div className="mt-4">
              <ResearchProgress
                status={status as any}
                progress={progress}
                sourcesCount={sourcesCount}
                error={error}
                stageMessage={stageMessage}
                detail={stageDetail}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}