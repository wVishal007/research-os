/**
 * ProgressSection - Shows research progress and status
 * Displays current stage, progress bar, and sources count
 */

import {
  Loader2,
  Brain,
  Target,
  Database,
  FileText,
  CheckCircle2,
  Lightbulb,
  Beaker,
  Scale,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface ProgressSectionProps {
  isLoading: boolean;
  currentStatus: string;
  progress: number;
  stageMessage: string;
  stageDetail: string;
  sourcesCount: number;
}

// Map status to icon
const STATUS_ICONS: Record<string, React.ElementType> = {
  planning: Target,
  researching: Database,
  fact_checking: CheckCircle2,
  analyzing_contradictions: Beaker,
  reflecting: Lightbulb,
  synthesizing: Brain,
  generating_report: FileText,
  validating: CheckCircle2,
  checking_plagiarism: FileText,
  rewriting: FileText,
  computing_trust_score: Scale,
  formatting_output: FileText,
  debate_mode: Scale,
  complete: CheckCircle2,
  error: AlertCircle,
};

export function ProgressSection({
  isLoading,
  currentStatus,
  progress,
  stageMessage,
  stageDetail,
  sourcesCount,
}: ProgressSectionProps) {
  const StatusIcon = STATUS_ICONS[currentStatus] || Brain;

  if (!isLoading && progress === 0) {
    return null;
  }

  return (
    <Card className="glass-card border-white/5">
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-mono">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Status */}
          <div className="flex items-center gap-3">
            {isLoading && (
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            )}
            <StatusIcon className={`w-5 h-5 ${isLoading ? "text-primary" : "text-muted-foreground"}`} />
            <span className="text-sm font-medium">
              {stageMessage || "Initializing..."}
            </span>
          </div>

          {/* Detail */}
          {stageDetail && (
            <p className="text-xs text-muted-foreground">{stageDetail}</p>
          )}

          {/* Sources badge */}
          {sourcesCount > 0 && (
            <Badge variant="outline" className="gap-1">
              <Database className="w-3 h-3" />
              {sourcesCount} sources found
            </Badge>
          )}

          {/* Error state */}
          {currentStatus === "error" && (
            <div className="text-sm text-red-500">
              An error occurred during research
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}