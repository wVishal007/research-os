"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { loadFaceModels } from "@/lib/face-recognition/models";
import { detectSingleFace, detectAllFaces } from "@/lib/face-recognition/detection";
import { verifyFaceMatch } from "@/lib/face-recognition/comparison";
import type { FaceStatus, VerifyMode } from "@/lib/face-recognition/types";

interface UseFaceRecognitionOptions {
  mode: VerifyMode;
  onSuccess?: (descriptor: number[]) => void;
  onError?: (error: string) => void;
  storedDescriptor?: number[];
  maxRetries?: number;
  timeoutMs?: number;
}

export function useFaceRecognition(options: UseFaceRecognitionOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<FaceStatus>("idle");
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState("");
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [capturedDescriptor, setCapturedDescriptor] = useState<number[] | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const scanRef = useRef<NodeJS.Timeout | null>(null);
  const mountedRef = useRef(true);

  const { mode, onSuccess, onError, storedDescriptor, maxRetries = 3, timeoutMs = 30000 } = options;

  const cleanup = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (scanRef.current) {
      clearInterval(scanRef.current);
      scanRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      cleanup();
    };
  }, [cleanup]);

  const initializeModels = useCallback(async () => {
    try {
      await loadFaceModels();
      if (mountedRef.current) setModelsLoaded(true);
    } catch (err) {
      if (mountedRef.current) {
        setError("Failed to load face recognition models");
        setStatus("error");
        onError?.("Failed to load face recognition models");
      }
    }
  }, [onError]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
      });

      if (!mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err) {
      if (!mountedRef.current) return;
      const message =
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "Camera permission denied"
          : "Camera unavailable";
      setError(message);
      setStatus("error");
      onError?.(message);
    }
  }, [onError]);

  const stopCamera = useCallback(() => {
    cleanup();
    setStatus("idle");
  }, [cleanup]);

  const scanFace = useCallback(async () => {
    if (!videoRef.current) return;

    setStatus("scanning");

    const { count } = await detectAllFaces(videoRef.current);

    if (count > 1) {
      setStatus("multi-face");
      return;
    }

    if (count === 0) {
      setStatus("no-face");
      return;
    }

    setStatus("processing");

    const result = await detectSingleFace(videoRef.current);

    if (!result.descriptor) {
      setStatus(result.status);
      result.descriptor;
      return;
    }

    setCapturedDescriptor(result.descriptor);
    setConfidence(result.confidence);

    if (mode === "register") {
      setStatus("success");
      onSuccess?.(result.descriptor);
      return;
    }

    if (mode === "verify" && storedDescriptor) {
      const verification = verifyFaceMatch(result.descriptor, storedDescriptor);

      if (verification.match) {
        setStatus("success");
        onSuccess?.(result.descriptor);
      } else {
        const newRetryCount = retryCount + 1;
        setRetryCount(newRetryCount);

        if (newRetryCount >= maxRetries) {
          setStatus("timeout");
          onError?.("Max retries exceeded");
        } else {
          setStatus("fail");
        }
      }
    }
  }, [mode, storedDescriptor, retryCount, maxRetries, onSuccess, onError]);

  const startScanning = useCallback(() => {
    setRetryCount(0);
    setCapturedDescriptor(null);
    setConfidence(0);
    setError("");
    setStatus("scanning");

    scanRef.current = setInterval(async () => {
      if (!mountedRef.current || !videoRef.current) return;

      const { count } = await detectAllFaces(videoRef.current);

      if (count === 1) {
        if (scanRef.current) clearInterval(scanRef.current);
        await scanFace();
      } else if (count > 1) {
        setStatus("multi-face");
      }
    }, 500);

    timeoutRef.current = setTimeout(() => {
      if (scanRef.current) clearInterval(scanRef.current);
      if (mountedRef.current) {
        setStatus("timeout");
        onError?.("Face detection timed out");
      }
    }, timeoutMs);
  }, [scanFace, timeoutMs, onError]);

  const retry = useCallback(() => {
    setError("");
    setStatus("idle");
    setCapturedDescriptor(null);
    setConfidence(0);
    setTimeout(() => startScanning(), 500);
  }, [startScanning]);

  const reset = useCallback(() => {
    cleanup();
    setStatus("idle");
    setConfidence(0);
    setError("");
    setRetryCount(0);
    setCapturedDescriptor(null);
  }, [cleanup]);

  return {
    videoRef,
    status,
    confidence,
    error,
    modelsLoaded,
    retryCount,
    capturedDescriptor,
    initializeModels,
    startCamera,
    stopCamera,
    startScanning,
    scanFace,
    retry,
    reset,
  };
}
