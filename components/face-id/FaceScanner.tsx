"use client";

import { useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { CameraFeed } from "./CameraFeed";
import { ScanOverlay } from "./ScanOverlay";
import { FaceStatus } from "./FaceStatus";
import { detectAllFaces, detectSingleFace } from "@/lib/face-recognition/detection";
import type { FaceStatus as FaceStatusType } from "@/lib/face-recognition/types";

interface FaceScannerProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  streamRef: React.RefObject<MediaStream | null>;
  status: FaceStatusType;
  confidence: number;
  onCapture: (descriptor: number[]) => void;
  onStatusChange: (status: FaceStatusType) => void;
  onCameraReady?: () => void;
  onCameraError?: (error: string) => void;
  autoCapture?: boolean;
  className?: string;
}

export function FaceScanner({
  videoRef,
  streamRef,
  status,
  confidence,
  onCapture,
  onStatusChange,
  onCameraReady,
  onCameraError,
  autoCapture = true,
  className = "",
}: FaceScannerProps) {
  const scanRef = useRef<NodeJS.Timeout | null>(null);

  const scan = useCallback(async () => {
    if (!videoRef.current) return;

    onStatusChange("scanning");

    const { count } = await detectAllFaces(videoRef.current);

    if (count > 1) {
      onStatusChange("multi-face");
      return;
    }

    if (count === 0) {
      onStatusChange("no-face");
      return;
    }

    onStatusChange("processing");

    const result = await detectSingleFace(videoRef.current);

    if (!result.descriptor) {
      if (result.status !== "success") {
        onStatusChange(result.status);
      }
      return;
    }

    onStatusChange("success");
    onCapture(result.descriptor);
  }, [videoRef, onCapture, onStatusChange]);

  const startContinuousScan = useCallback(() => {
    if (scanRef.current) return;

    scanRef.current = setInterval(async () => {
      if (!videoRef.current) return;

      const { count } = await detectAllFaces(videoRef.current);

      if (count === 1) {
        if (scanRef.current) clearInterval(scanRef.current);
        await scan();
      } else if (count > 1) {
        onStatusChange("multi-face");
      }
    }, 500);
  }, [videoRef, scan, onStatusChange]);

  useEffect(() => {
    if (autoCapture && status === "idle") {
      const timer = setTimeout(() => startContinuousScan(), 1000);
      return () => clearTimeout(timer);
    }
  }, [autoCapture, status, startContinuousScan]);

  useEffect(() => {
    return () => {
      if (scanRef.current) clearInterval(scanRef.current);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative ${className}`}
    >
      <CameraFeed
        videoRef={videoRef}
        streamRef={streamRef}
        onStreamReady={onCameraReady}
        onError={onCameraError}
        className="aspect-[4/3]"
      />
      <ScanOverlay status={status} />

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
        <FaceStatus
          status={status}
          confidence={confidence}
        />
      </div>
    </motion.div>
  );
}
