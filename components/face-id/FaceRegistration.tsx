"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Shield, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FaceScanner } from "./FaceScanner";
import { loadFaceModels } from "@/lib/face-recognition/models";
import type { FaceStatus } from "@/lib/face-recognition/types";

interface FaceRegistrationProps {
  onComplete: () => void;
  onError: (error: string) => void;
}

type RegistrationStep = "intro" | "loading" | "scan" | "saving" | "done" | "error";

export function FaceRegistration({ onComplete, onError }: FaceRegistrationProps) {
  const [step, setStep] = useState<RegistrationStep>("intro");
  const [status, setStatus] = useState<FaceStatus>("idle");
  const [captureError, setCaptureError] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);

  const handleStart = useCallback(async () => {
    setStep("loading");
    try {
      await loadFaceModels();
      setStep("scan");
    } catch {
      setStep("error");
      setCaptureError("Failed to load face recognition models");
      onError("Failed to load face recognition models");
    }
  }, [onError]);

  const handleCapture = useCallback(async (descriptor: number[]) => {
    setFaceDescriptor(descriptor);
    setStep("saving");

    try {
      const res = await fetch("/api/face-id/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ descriptor }),
      });

      const data = await res.json();

      if (data.success) {
        setStep("done");
      } else {
        setStep("error");
        setCaptureError(data.error || "Failed to save face");
        onError(data.error || "Failed to save face");
      }
    } catch {
      setStep("error");
      setCaptureError("Network error");
      onError("Network error");
    }
  }, [onError]);

  const handleCameraError = useCallback((error: string) => {
    setCaptureError(error);
    setStep("error");
    onError(error);
  }, [onError]);

  const handleRetry = useCallback(() => {
    setStep("intro");
    setStatus("idle");
    setCaptureError("");
    setFaceDescriptor(null);
  }, []);

  return (
    <div className="w-full max-w-md mx-auto">
      <AnimatePresence mode="wait">
        {step === "intro" && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6 text-center"
          >
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
              <Shield className="w-8 h-8 text-white" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Enable Face ID</h3>
              <p className="text-sm text-muted-foreground">
                Position your face in the center of the frame. Ensure good lighting
                and remove any face coverings.
              </p>
            </div>

            <div className="space-y-2 text-left text-xs text-muted-foreground bg-white/5 rounded-lg p-3 border border-white/10">
              <p className="flex items-center gap-2">
                <Camera className="w-3 h-3 text-violet-400" />
                Only a numerical face signature is stored — no raw images
              </p>
              <p className="flex items-center gap-2">
                <Shield className="w-3 h-3 text-violet-400" />
                Data stays on your device during scanning
              </p>
            </div>

            <Button onClick={handleStart} className="w-full">
              <Camera className="w-4 h-4 mr-2" />
              Start Registration
            </Button>
          </motion.div>
        )}

        {step === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-4 py-12"
          >
            <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
            <p className="text-sm text-muted-foreground">Loading face recognition models...</p>
          </motion.div>
        )}

        {step === "scan" && (
          <motion.div
            key="scan"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <FaceScanner
              videoRef={videoRef}
              streamRef={streamRef}
              status={status}
              confidence={0}
              onCapture={handleCapture}
              onStatusChange={setStatus}
              onCameraError={handleCameraError}
              autoCapture
              className="w-full"
            />
          </motion.div>
        )}

        {step === "saving" && (
          <motion.div
            key="saving"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-4 py-12"
          >
            <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
            <p className="text-sm text-muted-foreground">Saving face signature...</p>
          </motion.div>
        )}

        {step === "done" && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center"
            >
              <CheckCircle2 className="w-8 h-8 text-white" />
            </motion.div>

            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-green-400">Face ID Enabled</h3>
              <p className="text-sm text-muted-foreground">
                Your face signature has been registered. You'll use this to verify
                your identity after signing in.
              </p>
            </div>

            <Button onClick={onComplete} className="w-full">
              Done
            </Button>
          </motion.div>
        )}

        {step === "error" && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4 text-center"
          >
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/20 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
            <p className="text-sm text-red-400">{captureError}</p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleRetry} className="flex-1">
                Try Again
              </Button>
              <Button variant="ghost" onClick={onComplete} className="flex-1">
                Cancel
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
