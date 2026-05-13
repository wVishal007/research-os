"use client";

import { motion } from "framer-motion";
import type { FaceStatus as FaceStatusType } from "@/lib/face-recognition/types";

interface FaceStatusProps {
  status: FaceStatusType;
  confidence?: number;
  processingTimeMs?: number;
  retryCount?: number;
  maxRetries?: number;
}

export function FaceStatus({
  status,
  confidence,
  processingTimeMs,
  retryCount = 0,
  maxRetries = 3,
}: FaceStatusProps) {
  if (status === "idle") return null;

  const statusConfig: Record<
    FaceStatusType,
    { icon: string; text: string; color: string }
  > = {
    idle: { icon: "", text: "", color: "" },
    scanning: {
      icon: "📷",
      text: "Scanning...",
      color: "text-violet-400",
    },
    processing: {
      icon: "⚡",
      text: "Processing...",
      color: "text-blue-400",
    },
    success: {
      icon: "✅",
      text: confidence
        ? `Match: ${(confidence * 100).toFixed(1)}%`
        : "Face captured!",
      color: "text-green-400",
    },
    fail: {
      icon: "❌",
      text: `No match (attempt ${retryCount}/${maxRetries})`,
      color: "text-red-400",
    },
    "no-face": {
      icon: "👤",
      text: "Position face in frame",
      color: "text-amber-400",
    },
    "multi-face": {
      icon: "👥",
      text: "Only one face allowed",
      color: "text-red-400",
    },
    timeout: {
      icon: "⏰",
      text: "Timed out",
      color: "text-red-400",
    },
    error: {
      icon: "⚠️",
      text: "Camera error",
      color: "text-red-400",
    },
  };

  const config = statusConfig[status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-1"
    >
      <motion.span
        className={`text-lg ${config.color}`}
        animate={
          status === "scanning"
            ? { scale: [1, 1.1, 1] }
            : undefined
        }
        transition={{
          repeat: status === "scanning" ? Infinity : 0,
          duration: 1.5,
        }}
      >
        {config.icon}
      </motion.span>
      <span className={`text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
      {processingTimeMs !== undefined && (
        <span className="text-[10px] text-muted-foreground">
          {processingTimeMs}ms
        </span>
      )}
    </motion.div>
  );
}
