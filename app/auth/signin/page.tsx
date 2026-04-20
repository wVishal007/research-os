"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Brain, Chrome, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useTheme } from "next-themes";

export default function SignInPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    if (status === "loading") return;
    if (session) {
      router.push("/dashboard");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  const handleSignIn = async () => {
    setIsLoading(true);
    await signIn("google", { callbackUrl: "/dashboard" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-900/20 via-background to-blue-900/20 p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(139,92,246,0.15),transparent)]" />
      
      <div className="w-full max-w-md relative z-10">
        <div className="glass-card border-white/20 bg-card/80 backdrop-blur-xl rounded-2xl p-6 md:p-8 shadow-2xl">
          <Link href="/" className="flex items-center justify-center gap-3 mb-6 md:mb-8">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <Brain className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
          </Link>

          <div className="text-center mb-6 md:mb-8">
            <h1 className="text-xl md:text-2xl font-bold mb-2">Welcome to ResearchOS</h1>
            <p className="text-sm md:text-base text-muted-foreground">
              Sign in to access your research history
            </p>
          </div>

          <button
            onClick={handleSignIn}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 px-4 md:px-6 py-3 md:py-4 bg-white text-gray-900 rounded-xl font-medium hover:bg-gray-100 transition-all duration-200 disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Chrome className="w-5 h-5" />
            )}
            <span className="text-sm md:text-base">Continue with Google</span>
          </button>

          <div className="relative my-6 md:my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <Link href="/">
            <Button variant="outline" className="w-full">
              Continue as Guest
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>

          <p className="text-center text-xs text-muted-foreground mt-5 md:mt-6">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-5 md:mt-6">
          <Link href="/" className="hover:text-foreground transition-colors">
            ← Back to Home
          </Link>
        </p>
      </div>
    </div>
  );
}