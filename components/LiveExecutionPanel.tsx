"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  Search,
  FileCheck,
  GitBranch,
  Lightbulb,
  Layers,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  ChevronRight,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StageStatus {
  name: string;
  label: string;
  status: "pending" | "running" | "complete" | "error";
  message?: string;
  duration?: number;
}

interface LiveExecutionPanelProps {
  query: string;
  isRunning: boolean;
  stages: StageStatus[];
  onComplete?: () => void;
}

const stageConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  planner: { icon: Bot, color: "text-violet-500", bg: "bg-violet-500/10" },
  researcher: { icon: Search, color: "text-blue-500", bg: "bg-blue-500/10" },
  factChecker: { icon: FileCheck, color: "text-green-500", bg: "bg-green-500/10" },
  contradiction: { icon: GitBranch, color: "text-orange-500", bg: "bg-orange-500/10" },
  reflection: { icon: Lightbulb, color: "text-yellow-500", bg: "bg-yellow-500/10" },
  synthesis: { icon: Layers, color: "text-purple-500", bg: "bg-purple-500/10" },
  report: { icon: FileText, color: "text-cyan-500", bg: "bg-cyan-500/10" },
  debate: { icon: Bot, color: "text-pink-500", bg: "bg-pink-500/10" },
};

export function LiveExecutionPanel({
  query,
  isRunning,
  stages: initialStages,
  onComplete,
}: LiveExecutionPanelProps) {
  const [stages, setStages] = useState<StageStatus[]>(initialStages);
  const [logs, setLogs] = useState<{ time: string; message: string }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setStages(initialStages);
  }, [initialStages]);

  useEffect(() => {
    if (!isRunning && stages.length > 0) {
      const completed = stages.filter((s) => s.status === "complete").length;
      const newProgress = Math.round((completed / stages.length) * 100);
      setProgress(newProgress);

      if (newProgress === 100 && onComplete) {
        onComplete();
      }
    }
  }, [stages, isRunning, onComplete]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const addLog = useCallback((message: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { time, message }].slice(-50));
  }, []);

  const getStageIcon = (name: string) => {
    const config = stageConfig[name] || { icon: Bot, color: "text-gray-500", bg: "bg-gray-500/10" };
    return config.icon;
  };

  const getStageColor = (name: string) => {
    const config = stageConfig[name] || { icon: Bot, color: "text-gray-500", bg: "bg-gray-500/10" };
    return config.color;
  };

  const getStageBg = (name: string) => {
    const config = stageConfig[name] || { icon: Bot, color: "text-gray-500", bg: "bg-gray-500/10" };
    return config.bg;
  };

  return (
    <Card className="glass-card border-white/5">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Zap className="w-4 h-4 text-yellow-500" />
            Live Execution
          </CardTitle>
          {isRunning && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Running...</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground truncate">
          <Clock className="w-3 h-3 shrink-0" />
          <span className="truncate">{query}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {stages.map((stage, index) => {
            const Icon = getStageIcon(stage.name);
            const color = getStageColor(stage.name);
            const bg = getStageBg(stage.name);

            return (
              <motion.div
                key={stage.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-2 p-2 rounded-lg border ${
                  stage.status === "complete"
                    ? "bg-green-500/10 border-green-500/30"
                    : stage.status === "running"
                    ? `${bg} border-${color.split("text-")[1]}/50`
                    : stage.status === "error"
                    ? "bg-red-500/10 border-red-500/30"
                    : "bg-white/5 border-white/5"
                }`}
              >
                {stage.status === "complete" ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : stage.status === "running" ? (
                  <Loader2 className={`w-4 h-4 animate-spin ${color}`} />
                ) : stage.status === "error" ? (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                ) : (
                  <Icon className={`w-4 h-4 ${color}`} />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{stage.label}</p>
                  {stage.message && (
                    <p className="text-[10px] text-muted-foreground truncate">
                      {stage.message}
                    </p>
                  )}
                </div>
                {stage.duration && (
                  <span className="text-[10px] text-muted-foreground">
                    {(stage.duration / 1000).toFixed(1)}s
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="h-[120px] rounded-lg bg-black/20 border border-white/5 overflow-auto p-2">
          {logs.map((log, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-2 text-[10px] py-0.5"
            >
              <span className="text-muted-foreground shrink-0">{log.time}</span>
              <span className="text-foreground/80 truncate">{log.message}</span>
            </motion.div>
          ))}
          {logs.length === 0 && (
            <div className="text-center text-muted-foreground text-xs py-4">
              {isRunning ? "Waiting for execution..." : "Ready"}
            </div>
          )}
        </div>

        {isRunning && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-violet-500 to-purple-500"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default LiveExecutionPanel;