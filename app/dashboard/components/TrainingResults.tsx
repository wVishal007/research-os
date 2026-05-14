"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  BarChart3, TrendingUp, CheckCircle, Target, Activity,
  Layers, Download, Clock, Users, GitBranch,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, LineChart as RechartsLineChart, Line,
} from "recharts";
import { TrainingMetrics } from "@/types/insights";

const NeonTooltipStyle = {
  backgroundColor: "rgba(10,10,30,0.95)",
  border: "1px solid rgba(0,245,255,0.3)",
  borderRadius: "8px",
  boxShadow: "0 0 20px rgba(0,245,255,0.15)",
};

const NeonGrid = (props: any) => (
  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,245,255,0.08)" {...props} />
);

function MetricBadge({ label, value, color, icon }: { label: string; value: string | number; color: string; icon: React.ReactNode }) {
  return (
    <div className={`glass-card rounded-xl p-3 sm:p-4 border-white/5 ${color.replace("text-", "border-").replace("400", "500/30")}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className={color}>{icon}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className={`text-lg sm:text-xl font-bold ${color}`}>{typeof value === "number" ? value.toFixed(4) : value}</p>
    </div>
  );
}

export function TrainingResults({ metrics }: { metrics: TrainingMetrics }) {
  const isClassification = metrics.problemType === "classification";

  const confusionMatrixData = useMemo(() => {
    if (!metrics.confusionMatrix || !metrics.confusionLabels) return [];
    return metrics.confusionMatrix.flatMap((row, ri) =>
      row.map((val, ci) => ({
        actual: metrics.confusionLabels![ri],
        predicted: metrics.confusionLabels![ci],
        value: val,
      }))
    );
  }, [metrics.confusionMatrix, metrics.confusionLabels]);

  const maxConfusion = useMemo(() => {
    if (!metrics.confusionMatrix) return 0;
    return Math.max(...metrics.confusionMatrix.flat());
  }, [metrics.confusionMatrix]);

  const featureData = useMemo(() => {
    if (!metrics.featureImportance) return [];
    return [...metrics.featureImportance]
      .sort((a, b) => b.importance - a.importance)
      .slice(0, 10);
  }, [metrics.featureImportance]);

  const confusionSize = metrics.confusionLabels?.length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 sm:space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Training Results — <span className="text-cyan-400">{metrics.modelName}</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Trained on {metrics.trainSize} samples · Tested on {metrics.testSize} samples · {(metrics.trainingTime).toFixed(2)}s
          </p>
        </div>
        <Badge variant="outline" className={isClassification ? "border-cyan-500/50 text-cyan-400" : "border-purple-500/50 text-purple-400"}>
          {isClassification ? "Classification" : "Regression"}
        </Badge>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {isClassification ? (
          <>
            <MetricBadge label="Accuracy" value={`${((metrics.accuracy || 0) * 100).toFixed(1)}%`} color="text-cyan-400" icon={<Target className="w-4 h-4" />} />
            <MetricBadge label="Precision (avg)" value={`${((metrics.precision?.macro_avg || 0) * 100).toFixed(1)}%`} color="text-purple-400" icon={<CheckCircle className="w-4 h-4" />} />
            <MetricBadge label="Recall (avg)" value={`${((metrics.recall?.macro_avg || 0) * 100).toFixed(1)}%`} color="text-green-400" icon={<TrendingUp className="w-4 h-4" />} />
            <MetricBadge label="F1 Score (avg)" value={`${((metrics.f1Score?.macro_avg || 0) * 100).toFixed(1)}%`} color="text-pink-400" icon={<Activity className="w-4 h-4" />} />
            <MetricBadge label="Train/Test" value={`${metrics.trainSize}/${metrics.testSize}`} color="text-blue-400" icon={<Users className="w-4 h-4" />} />
          </>
        ) : (
          <>
            <MetricBadge label="R² Score" value={metrics.r2 ?? 0} color="text-cyan-400" icon={<Target className="w-4 h-4" />} />
            <MetricBadge label="MSE" value={metrics.mse ?? 0} color="text-purple-400" icon={<Layers className="w-4 h-4" />} />
            <MetricBadge label="RMSE" value={metrics.rmse ?? 0} color="text-green-400" icon={<TrendingUp className="w-4 h-4" />} />
            <MetricBadge label="MAE" value={metrics.mae ?? 0} color="text-pink-400" icon={<CheckCircle className="w-4 h-4" />} />
            <MetricBadge label="Train/Test" value={`${metrics.trainSize}/${metrics.testSize}`} color="text-blue-400" icon={<Users className="w-4 h-4" />} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Confusion Matrix (classification) */}
        {isClassification && metrics.confusionMatrix && metrics.confusionLabels && (
          <Card className="neon-gradient-border overflow-hidden">
            <div className="glass-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <GitBranch className="w-4 h-4 text-cyan-400" />
                  Confusion Matrix
                </CardTitle>
                <CardDescription>Actual vs Predicted</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <div className="inline-block min-w-[200px]">
                    <div className="flex items-center mb-2">
                      <div className="w-16 sm:w-20 shrink-0" />
                      {metrics.confusionLabels.map((label) => (
                        <div key={label} className="flex-1 text-[10px] text-center text-muted-foreground truncate px-0.5">
                          {label}
                        </div>
                      ))}
                    </div>
                    {metrics.confusionMatrix.map((row, ri) => (
                      <div key={ri} className="flex items-center mb-1">
                        <div className="w-16 sm:w-20 text-[10px] text-muted-foreground truncate shrink-0 pr-1 text-right">
                          {metrics.confusionLabels![ri]}
                        </div>
                        {row.map((val, ci) => {
                          const intensity = maxConfusion > 0 ? val / maxConfusion : 0;
                          const isDiagonal = ri === ci;
                          return (
                            <div
                              key={ci}
                              className="flex-1 aspect-square rounded flex items-center justify-center text-[10px] font-mono font-bold mx-0.5"
                              style={{
                                backgroundColor: isDiagonal
                                  ? `rgba(0,245,255,${0.2 + intensity * 0.6})`
                                  : `rgba(255,0,255,${intensity * 0.4})`,
                                color: intensity > 0.5 ? "#fff" : "rgba(255,255,255,0.7)",
                                boxShadow: isDiagonal && intensity > 0.5 ? "0 0 8px rgba(0,245,255,0.4)" : "none",
                              }}
                              title={`Actual: ${metrics.confusionLabels![ri]}, Predicted: ${metrics.confusionLabels![ci]}: ${val}`}
                            >
                              {val}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                    <div className="flex items-center gap-3 mt-3 text-[10px] text-muted-foreground justify-center">
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded bg-[rgba(0,245,255,0.5)]" /> Correct
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded bg-[rgba(255,0,255,0.3)]" /> Incorrect
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </div>
          </Card>
        )}

        {/* Feature Importance */}
        {featureData.length > 0 && (
          <Card className="neon-gradient-border overflow-hidden">
            <div className="glass-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <BarChart3 className="w-4 h-4 text-purple-400" />
                  Feature Importance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={Math.max(200, featureData.length * 35)}>
                  <BarChart data={featureData} layout="vertical" margin={{ left: 100, right: 20 }}>
                    <NeonGrid />
                    <XAxis type="number" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                    <YAxis dataKey="name" type="category" tick={{ fill: "#9ca3af", fontSize: 11 }} width={90} />
                    <Tooltip contentStyle={NeonTooltipStyle} />
                    <Bar dataKey="importance" fill="#8b5cf6" radius={[0, 4, 4, 0]}
                      style={{ filter: "drop-shadow(0 0 4px #8b5cf6)" }} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </div>
          </Card>
        )}

        {/* Per-Class Metrics (classification) */}
        {isClassification && metrics.precision && metrics.f1Score && (
          <Card className="neon-gradient-border overflow-hidden lg:col-span-2">
            <div className="glass-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Layers className="w-4 h-4 text-pink-400" />
                  Per-Class Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="text-muted-foreground border-b border-white/10">
                        <th className="text-left py-2 pr-4">Class</th>
                        <th className="text-right py-2 px-2">Precision</th>
                        <th className="text-right py-2 px-2">Recall</th>
                        <th className="text-right py-2 px-2">F1 Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.keys(metrics.precision)
                        .filter((k) => k !== "macro_avg")
                        .map((cls) => (
                          <tr key={cls} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-2 pr-4 font-medium">{cls}</td>
                            <td className="text-right py-2 px-2 text-cyan-400">{((metrics.precision![cls] || 0) * 100).toFixed(1)}%</td>
                            <td className="text-right py-2 px-2 text-green-400">{((metrics.recall![cls] || 0) * 100).toFixed(1)}%</td>
                            <td className="text-right py-2 px-2 text-pink-400">{((metrics.f1Score![cls] || 0) * 100).toFixed(1)}%</td>
                          </tr>
                        ))}
                      <tr className="font-bold text-white border-t border-white/20">
                        <td className="py-2 pr-4">Macro Avg</td>
                        <td className="text-right py-2 px-2 text-cyan-400">{(metrics.precision.macro_avg * 100).toFixed(1)}%</td>
                        <td className="text-right py-2 px-2 text-green-400">{(metrics.recall!.macro_avg * 100).toFixed(1)}%</td>
                        <td className="text-right py-2 px-2 text-pink-400">{(metrics.f1Score.macro_avg * 100).toFixed(1)}%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </div>
          </Card>
        )}
      </div>
    </motion.div>
  );
}
