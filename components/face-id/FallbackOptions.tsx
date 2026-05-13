"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Mail, Shield, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function FallbackOptions() {
  const router = useRouter();
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpError, setOtpError] = useState("");

  const sendOtp = async () => {
    setLoading(true);
    setOtpError("");

    try {
      const res = await fetch("/api/auth/resend-otp", { method: "POST" });
      const data = await res.json();

      if (data.success) {
        setOtpSent(true);
      } else {
        setOtpError(data.error || "Failed to send OTP");
      }
    } catch {
      setOtpError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (otp.length < 4) return;
    setLoading(true);
    setOtpError("");

    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp }),
      });

      const data = await res.json();

      if (data.success) {
        router.refresh();
        router.push("/dashboard");
      } else {
        setOtpError(data.error || "Invalid OTP");
      }
    } catch {
      setOtpError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const disableFaceId = async () => {
    try {
      await fetch("/api/face-id/disable", { method: "POST" });
      router.refresh();
      router.push("/dashboard");
    } catch {
      // silent fail
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-4">
        <div className="flex items-center gap-3">
          <Mail className="w-5 h-5 text-violet-400" />
          <div>
            <p className="text-sm font-medium">Email OTP</p>
            <p className="text-xs text-muted-foreground">
              Receive a one-time code via email
            </p>
          </div>
        </div>

        {!otpSent ? (
          <Button
            variant="outline"
            size="sm"
            onClick={sendOtp}
            disabled={loading}
            className="w-full"
          >
            {loading ? "Sending..." : "Send OTP"}
          </Button>
        ) : (
          <div className="space-y-2">
            <Input
              placeholder="Enter OTP code"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && verifyOtp()}
              className="bg-white/5 border-white/10 text-center text-lg tracking-widest"
              maxLength={6}
            />
            <Button
              size="sm"
              onClick={verifyOtp}
              disabled={loading || otp.length < 4}
              className="w-full"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </Button>
            {otpError && (
              <p className="text-xs text-red-400 text-center">{otpError}</p>
            )}
          </div>
        )}
      </div>

      <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">Disable Face ID</p>
            <p className="text-xs text-muted-foreground">
              Temporarily turn off face verification
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={disableFaceId}
          className="w-full text-muted-foreground"
        >
          <ChevronRight className="w-4 h-4 mr-1" />
          Disable and continue
        </Button>
      </div>
    </motion.div>
  );
}
