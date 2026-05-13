"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Shield,
  Fingerprint,
  Trash2,
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { FaceRegistration } from "@/components/face-id/FaceRegistration";

export default function SettingsPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [showRegistration, setShowRegistration] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const user = session?.user as any;
  const faceIdEnabled = user?.faceIdEnabled ?? false;
  const faceRegisteredAt = user?.faceRegisteredAt ?? null;

  useEffect(() => {
    if (status === "loading") return;
    if (!session) router.push("/auth/signin");
  }, [session, status, router]);

  const handleDisable = useCallback(async () => {
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/face-id/disable", {
        method: "POST",
      });
      const data = await res.json();

      if (data.success) {
        setMessage({ type: "success", text: "Face ID disabled" });
        await update();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to disable" });
      }
    } catch {
      setMessage({ type: "error", text: "Network error" });
    } finally {
      setLoading(false);
    }
  }, [update]);

  const handleRegistrationComplete = useCallback(async () => {
    setShowRegistration(false);
    setMessage({ type: "success", text: "Face ID has been enabled" });
    await update();
  }, [update]);

  const handleRegistrationError = useCallback((error: string) => {
    setMessage({ type: "error", text: error });
  }, []);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage your account settings
          </p>
        </div>
      </div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
            message.type === "success"
              ? "bg-green-500/10 text-green-400 border border-green-500/20"
              : "bg-red-500/10 text-red-400 border border-red-500/20"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {message.text}
        </motion.div>
      )}

      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Fingerprint className="w-5 h-5 text-violet-500" />
            Face ID
          </CardTitle>
          <CardDescription>
            Use your face to verify your identity after signing in
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!showRegistration ? (
            <>
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      faceIdEnabled
                        ? "bg-green-500/20"
                        : "bg-white/5"
                    }`}
                  >
                    <Shield
                      className={`w-5 h-5 ${
                        faceIdEnabled
                          ? "text-green-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Face ID</p>
                    <p className="text-xs text-muted-foreground">
                      {faceIdEnabled
                        ? "Active"
                        : "Not configured"}
                    </p>
                  </div>
                </div>
                <div
                  className={`w-2 h-2 rounded-full ${
                    faceIdEnabled ? "bg-green-400" : "bg-muted-foreground"
                  }`}
                />
              </div>

              {faceIdEnabled && faceRegisteredAt && (
                <p className="text-xs text-muted-foreground">
                  Registered {new Date(faceRegisteredAt).toLocaleDateString()}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                {!faceIdEnabled ? (
                  <Button
                    onClick={() => setShowRegistration(true)}
                    className="flex-1"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Register Face
                  </Button>
                ) : (
                  <>
                    <Button
                      onClick={() => setShowRegistration(true)}
                      variant="outline"
                      className="flex-1"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Re-register
                    </Button>
                    <Button
                      onClick={handleDisable}
                      disabled={loading}
                      variant="outline"
                      className="flex-1 text-red-400 hover:text-red-300"
                    >
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Trash2 className="w-4 h-4 mr-2" />
                      )}
                      Disable Face ID
                    </Button>
                  </>
                )}
              </div>
            </>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium">Face Registration</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowRegistration(false)}
                >
                  Cancel
                </Button>
              </div>
              <FaceRegistration
                onComplete={handleRegistrationComplete}
                onError={handleRegistrationError}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Shield className="w-5 h-5 text-violet-500" />
            Security
          </CardTitle>
          <CardDescription>
            Your face descriptor is stored as a numerical vector (128 dimensions)
            and cannot be reversed to reconstruct your image.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs text-muted-foreground">
          <p className="flex items-start gap-2">
            <ChevronRight className="w-3 h-3 mt-0.5 shrink-0 text-violet-400" />
            Face recognition runs entirely in your browser — no images are sent to our server
          </p>
          <p className="flex items-start gap-2">
            <ChevronRight className="w-3 h-3 mt-0.5 shrink-0 text-violet-400" />
            Only a mathematical descriptor vector is stored in your account
          </p>
          <p className="flex items-start gap-2">
            <ChevronRight className="w-3 h-3 mt-0.5 shrink-0 text-violet-400" />
            You can disable or re-register Face ID at any time
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
