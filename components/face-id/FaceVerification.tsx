"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Shield, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FaceScanner } from "./FaceScanner";
import { FallbackOptions } from "./FallbackOptions";
import { loadFaceModels } from "@/lib/face-recognition/models";
import type { FaceStatus } from "@/lib/face-recognition/types";

export function FaceVerification() {
  const router = useRouter();
  const [step, setStep] = useState<"loading" | "scan" | "verifying" | "success" | "fail" | "error">("loading");
  const [status, setStatus] = useState<FaceStatus>("idle");
  const [confidence, setConfidence] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [showFallback, setShowFallback] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    loadFaceModels()
      .then(() => setStep("scan"))
      .catch(() => {
        setStep("error");
        setErrorMessage("Failed to load face recognition models");
      });
  }, []);

  const handleCapture = useCallback(async (descriptor: number[]) => {
    setStep("verifying");

    try {
      const res = await fetch("/api/face-id/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ descriptor }),
      });

      const data = await res.json();

      if (data.success && data.match) {
        setConfidence(data.confidence);
        setStep("success");
        setTimeout(() => {
          router.refresh();
          router.push("/dashboard");
        }, 1500);
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        setConfidence(data.confidence || 0);

        if (newAttempts >= 3) {
          setStep("fail");
          setShowFallback(true);
        } else {
          setStatus("fail");
          setStep("scan");
        }
      }
    } catch {
      setStep("error");
      setErrorMessage("Verification failed. Check your connection.");
    }
  }, [attempts, router]);

  const handleRetry = useCallback(() => {
    setStep("scan");
    setStatus("idle");
    setErrorMessage("");
  }, []);

  const handleCameraError = useCallback((error: string) => {
    setErrorMessage(error);
    setShowFallback(true);
  }, []);

  return (
    <div className="w-full max-w-md mx-auto">
      <AnimatePresence mode="wait">
        {step === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4 py-12"
          >
            <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
            <p className="text-sm text-muted-foreground">Initializing face verification...</p>
          </motion.div>
        )}

        {step === "scan" && !showFallback && (
          <motion.div
            key="scan"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <div className="text-center space-y-1 mb-2">
              <Shield className="w-6 h-6 mx-auto text-violet-400" />
              <h3 className="text-base font-semibold">Face Verification</h3>
              <p className="text-xs text-muted-foreground">
                Look at the camera to verify your identity
                {attempts > 0 && (
                  <span className="text-amber-400 block">
                    Attempt {attempts + 1}/3
                  </span>
                )}
              </p>
            </div>

            <FaceScanner
              videoRef={videoRef}
              streamRef={streamRef}
              status={status}
              confidence={confidence}
              onCapture={handleCapture}
              onStatusChange={setStatus}
              onCameraError={handleCameraError}
              autoCapture
              className="w-full"
            />

            {attempts > 0 && (
              <p className="text-xs text-center text-muted-foreground">
                Not you?{" "}
                <button
                  onClick={() => setShowFallback(true)}
                  className="text-violet-400 hover:underline"
                >
                  Use alternative verification
                </button>
              </p>
            )}
          </motion.div>
        )}

        {step === "verifying" && (
          <motion.div
            key="verifying"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4 py-12"
          >
            <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
            <p className="text-sm text-muted-foreground">Verifying...</p>
          </motion.div>
        )}

        {step === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12 space-y-4"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center"
            >
              <Shield className="w-8 h-8 text-white" />
            </motion.div>
            <div>
              <p className="text-green-400 font-semibold">Identity Verified</p>
              <p className="text-xs text-muted-foreground mt-1">
                Confidence: {(confidence * 100).toFixed(1)}%
              </p>
            </div>
          </motion.div>
        )}

        {step === "fail" && (
          <motion.div
            key="fail"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4 text-center py-6"
          >
            <AlertCircle className="w-12 h-12 mx-auto text-red-400" />
            <p className="text-sm text-red-400">
              Face verification failed after 3 attempts
            </p>
          </motion.div>
        )}

        {step === "error" && !showFallback && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4 text-center py-6"
          >
            <AlertCircle className="w-12 h-12 mx-auto text-red-400" />
            <p className="text-sm text-red-400">{errorMessage}</p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleRetry} className="flex-1">
                Retry
              </Button>
              <Button variant="ghost" onClick={() => setShowFallback(true)} className="flex-1">
                Use OTP Instead
              </Button>
            </div>
          </motion.div>
        )}

        {showFallback && (
          <motion.div
            key="fallback"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-4"
          >
            <FallbackOptions />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
