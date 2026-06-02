"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Shield, CheckCircle, AlertTriangle, XCircle,
  FileText, Link2, GitBranch, Sparkles,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface TrustFactor {
  name: string;
  score: number;
  weight: number;
  description: string;
}

interface TrustBreakdownProps {
  trustScore: number;
  factors?: TrustFactor[];
  reliability?: "low" | "medium" | "high";
}

const factorIcons: Record<string, React.ElementType> = {
  "Source Count": FileText,
  "Source Reliability": Link2,
  "Contradiction Analysis": GitBranch,
  "Fact-Check Confidence": CheckCircle,
  "Originality Score": Shield,
};

export function TrustBreakdown({
  trustScore,
  factors = [],
  reliability = "medium",
}: TrustBreakdownProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const getScoreColor = (score: number) => {
    if (score >= 75) return "text-green-500";
    if (score >= 50) return "text-yellow-500";
    return "text-red-500";
  };

  const getReliabilityGradient = (level: string) => {
    switch (level) {
      case "high": return "from-green-500/20 to-emerald-500/10 border-green-500/30";
      case "medium": return "from-yellow-500/20 to-orange-500/10 border-yellow-500/30";
      default: return "from-red-500/20 to-pink-500/10 border-red-500/30";
    }
  };

  const defaultFactors = factors.length > 0 ? factors : [
    { name: "Source Quality", score: Math.min(trustScore + 10, 100), weight: 0.25, description: "Quality of sources" },
    { name: "Evidence Strength", score: trustScore, weight: 0.25, description: "Strength of evidence" },
    { name: "Consistency", score: Math.min(trustScore - 5, 100), weight: 0.25, description: "Internal consistency" },
    { name: "Citation Coverage", score: Math.max(trustScore - 15, 0), weight: 0.25, description: "Coverage of citations" },
  ];

  const progressPercent = mounted ? trustScore : 0;

  return (
    <div className="neon-card rounded-xl p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-lg" style={{ fontFamily: "var(--font-orbitron)" }}>
          <Shield className="w-5 h-5 text-violet-400" />
          <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent font-semibold">
            Trust Score
          </span>
        </div>
        <Badge className={
          reliability === "high" ? "bg-green-500/20 text-green-400 border-green-500/30" :
          reliability === "medium" ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" :
          "bg-red-500/20 text-red-400 border-red-500/30"
        }>
          {reliability === "high" ? "High Trust" : reliability === "medium" ? "Medium Trust" : "Low Trust"}
        </Badge>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
        {/* Radial Score */}
        <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
            <circle cx="18" cy="18" r="15.5" fill="none"
              stroke={trustScore >= 75 ? "#22c55e" : trustScore >= 50 ? "#eab308" : "#ef4444"}
              strokeWidth="3" strokeLinecap="round"
              strokeDasharray={`${progressPercent} ${100 - progressPercent}`}
              style={{ filter: `drop-shadow(0 0 6px ${trustScore >= 75 ? "#22c55e" : trustScore >= 50 ? "#eab308" : "#ef4444"})` }}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="flex flex-col items-center justify-center z-10">
            <span className={`text-2xl font-bold ${getScoreColor(trustScore)}`}>{trustScore}</span>
            <span className="text-xs text-muted-foreground">/100</span>
          </div>
        </div>

        {/* Factor Bars */}
        <div className="flex-1 space-y-3 w-full">
          {defaultFactors.map((factor, index) => {
            const Icon = factorIcons[factor.name] || Shield;
            const color = getScoreColor(factor.score);

            return (
              <motion.div
                key={factor.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="space-y-1"
              >
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-3 h-3 ${color}`} />
                    <span className="text-muted-foreground">{factor.name}</span>
                  </div>
                  <span className={`font-medium ${color}`}>{factor.score}%</span>
                </div>
                <Progress value={factor.score} className="h-1.5 bg-white/10"
                  style={{ background: "rgba(255,255,255,0.1)" }} />
              </motion.div>
            );
          })}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-4 rounded-xl bg-gradient-to-br ${getReliabilityGradient(reliability)} border`}
      >
        <div className="flex items-start gap-3">
          {reliability === "high" ? (
            <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
          ) : reliability === "medium" ? (
            <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="text-sm font-medium">
              {reliability === "high" ? "High Reliability" : reliability === "medium" ? "Moderate Reliability" : "Low Reliability"}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {reliability === "high"
                ? "This research has strong sources and validated claims."
                : reliability === "medium"
                ? "Some claims may need verification."
                : "Limited source coverage. Proceed with caution."}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default TrustBreakdown;
