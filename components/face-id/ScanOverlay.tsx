"use client";

import type { FaceStatus } from "@/lib/face-recognition/types";

interface ScanOverlayProps {
  status: FaceStatus;
}

export function ScanOverlay({ status }: ScanOverlayProps) {
  const isActive = status === "scanning" || status === "processing";

  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute inset-[15%] border-2 rounded-2xl transition-colors duration-300"
        style={{
          borderColor:
            status === "success"
              ? "rgba(34, 197, 94, 0.6)"
              : status === "fail" || status === "timeout"
              ? "rgba(239, 68, 68, 0.6)"
              : "rgba(139, 92, 246, 0.4)",
        }}
      >
        <div className="absolute -top-[1px] left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-violet-500/60" />
        <div className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-violet-500/60" />
        <div className="absolute -left-[1px] top-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-violet-500/60" />
        <div className="absolute -right-[1px] top-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-violet-500/60" />
      </div>

      {isActive && (
        <div className="absolute inset-[15%] overflow-hidden">
          <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-violet-500 to-transparent animate-scan" />
        </div>
      )}

      {status === "no-face" && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <p className="text-xs text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
            No face detected
          </p>
        </div>
      )}

      {status === "multi-face" && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <p className="text-xs text-red-400 bg-red-400/10 px-3 py-1 rounded-full border border-red-400/20 whitespace-nowrap">
            Only one face allowed
          </p>
        </div>
      )}
    </div>
  );
}
