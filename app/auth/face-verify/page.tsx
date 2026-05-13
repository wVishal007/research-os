"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Shield, Loader2 } from "lucide-react";
import { FaceVerification } from "@/components/face-id/FaceVerification";

export default function FaceVerifyPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/auth/signin");
      return;
    }

    const user = session.user as any;

    if (!user.faceIdEnabled) {
      router.push("/dashboard");
      return;
    }

    if (user.faceVerified) {
      router.push("/dashboard");
      return;
    }

    setReady(true);
  }, [session, status, router]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-gradient-to-br from-violet-900/10 via-transparent to-blue-900/10 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md"
      >
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white">Verify Identity</h1>
              <p className="text-xs text-muted-foreground">
                Face ID is enabled for this account
              </p>
            </div>
          </div>

          <FaceVerification />
        </div>

        <p className="text-[10px] text-center text-muted-foreground mt-4">
          Face data is processed locally and never stored on our servers
        </p>
      </motion.div>
    </div>
  );
}
