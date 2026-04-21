"use client";

import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, XCircle, FileWarning, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface FlaggedSection {
  text: string;
  similarity: number;
  matchedSource?: string;
}

interface PlagiarismPanelProps {
  score: number;
  flaggedSections?: FlaggedSection[];
  onRewrite?: () => void;
  isRewriting?: boolean;
}

export function PlagiarismPanel({
  score,
  flaggedSections = [],
  onRewrite,
  isRewriting = false,
}: PlagiarismPanelProps) {
  const getRiskLevel = (score: number) => {
    if (score > 50) return "high";
    if (score > 30) return "medium";
    return "safe";
  };

  const riskLevel = getRiskLevel(score);

  const getRiskColors = (risk: string) => {
    switch (risk) {
      case "high":
        return {
          bg: "bg-red-500/10",
          border: "border-red-500/30",
          text: "text-red-500",
          accent: "text-red-400",
          progress: "bg-red-500",
        };
      case "medium":
        return {
          bg: "bg-yellow-500/10",
          border: "border-yellow-500/30",
          text: "text-yellow-500",
          accent: "text-yellow-400",
          progress: "bg-yellow-500",
        };
      default:
        return {
          bg: "bg-green-500/10",
          border: "border-green-500/30",
          text: "text-green-500",
          accent: "text-green-400",
          progress: "bg-green-500",
        };
    }
  };

  const colors = getRiskColors(riskLevel);

  const getRiskLabel = (risk: string) => {
    switch (risk) {
      case "high":
        return { label: "High Risk", badge: "destructive" };
      case "medium":
        return { label: "Medium Risk", badge: "warning" };
      default:
        return { label: "Safe", badge: "success" };
    }
  };

  const riskInfo = getRiskLabel(riskLevel);

  return (
    <Card className={`border ${colors.border} ${colors.bg}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className={`text-base flex items-center gap-2 ${colors.text}`}>
            <FileWarning className="w-5 h-5" />
            Plagiarism Score
          </CardTitle>
          <Badge variant={riskInfo.badge as "destructive" | "warning" | "default"}>
            {riskInfo.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Similarity</span>
            <span className={`font-bold ${colors.text}`}>{score}%</span>
          </div>
          <Progress
            value={score}
            className="h-2"
          />
        </div>

        {score > 30 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="space-y-2"
          >
            <p className={`text-sm ${colors.accent}`}>
              {score > 50
                ? "Significant similarity detected. Rewrite recommended."
                : "Moderate similarity. Consider reviewing."}
            </p>

            {flaggedSections.length > 0 && (
              <div className="space-y-2 max-h-[200px] overflow-y-auto">
                <p className="text-xs text-muted-foreground">
                  Flagged sections ({flaggedSections.length}):
                </p>
                {flaggedSections.slice(0, 5).map((section, i) => (
                  <div
                    key={i}
                    className="p-2 rounded bg-white/5 text-xs space-y-1"
                  >
                    <p className="line-clamp-2">{section.text.slice(0, 150)}...</p>
                    <p className="text-muted-foreground">
                      Similarity: {section.similarity.toFixed(0)}%
                    </p>
                  </div>
                ))}
              </div>
            )}

            {onRewrite && score > 30 && (
              <button
                onClick={onRewrite}
                disabled={isRewriting}
                className={`w-full mt-2 flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-colors ${
                  isRewriting
                    ? "bg-muted cursor-not-allowed"
                    : `${colors.bg} ${colors.border} hover:opacity-80`
                }`}
              >
                {isRewriting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Rewriting...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Auto-Rewrite</span>
                  </>
                )}
              </button>
            )}
          </motion.div>
        )}

        {score <= 30 && (
          <div className="flex items-center gap-2 text-green-500">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm">Content appears original</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default PlagiarismPanel;