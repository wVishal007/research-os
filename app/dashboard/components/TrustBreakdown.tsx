"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Shield,
  CheckCircle,
  AlertTriangle,
  XCircle,
  FileText,
  Link2,
  GitBranch,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  useEffect(() => {
    setMounted(true);
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 75) return "text-green-500";
    if (score >= 50) return "text-yellow-500";
    return "text-red-500";
  };

  const getReliabilityBadge = (level: string) => {
    switch (level) {
      case "high":
        return { variant: "success" as const, label: "High Trust" };
      case "medium":
        return { variant: "warning" as const, label: "Medium Trust" };
      default:
        return { variant: "destructive" as const, label: "Low Trust" };
    }
  };

  const getReliabilityGradient = (level: string) => {
    switch (level) {
      case "high":
        return "from-green-500/20 to-emerald-500/10 border-green-500/30";
      case "medium":
        return "from-yellow-500/20 to-orange-500/10 border-yellow-500/30";
      default:
        return "from-red-500/20 to-pink-500/10 border-red-500/30";
    }
  };

  const badge = getReliabilityBadge(reliability);
  const defaultFactors = factors.length > 0 ? factors : [
    { name: "Source Quality", score: Math.min(trustScore + 10, 100), weight: 0.25, description: "Quality of sources" },
    { name: "Evidence Strength", score: trustScore, weight: 0.25, description: "Strength of evidence" },
    { name: "Consistency", score: Math.min(trustScore - 5, 100), weight: 0.25, description: "Internal consistency" },
    { name: "Citation Coverage", score: Math.max(trustScore - 15, 0), weight: 0.25, description: "Coverage of citations" },
  ];

  const scoreColor = getScoreColor(trustScore);
  const progressPercent = mounted ? trustScore : 0;

  return (
    <Card className="border-0 bg-transparent">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Shield className="w-5 h-5 text-blue-500" />
            Trust Score
          </CardTitle>
          <Badge variant={badge.variant}>{badge.label}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-6">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-white/10" />
            <div 
              className="absolute inset-0 rounded-full border-4"
              style={{ 
                borderColor: trustScore >= 75 ? '#22c55e' : trustScore >= 50 ? '#eab308' : '#ef4444',
                clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 ${100 - progressPercent}%)`
              }}
            />
            <div className="flex flex-col items-center justify-center z-10">
              <span className={`text-2xl font-bold ${scoreColor}`}>
                {trustScore}
              </span>
              <span className="text-xs text-muted-foreground">/100</span>
            </div>
          </div>

          <div className="flex-1 space-y-3">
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
                  <Progress value={factor.score} className="h-1.5" />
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
                {reliability === "high"
                  ? "High Reliability"
                  : reliability === "medium"
                  ? "Moderate Reliability"
                  : "Low Reliability"}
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
      </CardContent>
    </Card>
  );
}

export default TrustBreakdown;