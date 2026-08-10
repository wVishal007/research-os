"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Shield, Loader2 } from "lucide-react";
import { FaceVerification } from "@/components/face-id/FaceVerification";
import { AuthShell } from "@/components/auth/AuthShell";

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
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthShell title="Verify Identity" subtitle="Face ID is enabled for this account">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-semibold">Face Verification</h1>
          <p className="text-xs text-muted-foreground">Look directly at your camera to verify</p>
        </div>
      </div>

      <FaceVerification />

      <p className="text-[10px] text-center text-muted-foreground mt-4">
        Face data is processed locally and never stored on our servers
      </p>
    </AuthShell>
  );
}
