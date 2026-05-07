"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  BarChart3, Table, Hash, Tags, AlertTriangle, TrendingUp, Lightbulb,
  Activity, ArrowUp, ArrowDown, Minus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, Cell, PieChart as RechartsPieChart, Pie, Legend,
} from "recharts";
import { useInsightsStore, ChartConfig } from "@/lib/stores/insightsStore";
import { CorrelationResult, DataSummary, AIInsight } from "@/types/insights";

const HEATMAP_COLORS = ["#1a0533", "#2d1b69", "#5b2e9e", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe"];
const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#14b8a6", "#f97316"];

export function InsightsSummary() {
  const {
    csvData, parsedData, charts, correlations, dataSummary, aiInsights,
  } = useInsightsStore();

  const analysis = parsedData?.analysis;

  const topInsights = useMemo(() => (aiInsights || []).slice(0, 5), [aiInsights]);
  const topCharts = useMemo(() => (charts || []).slice(0, 4), [charts]);

  const hasCorrelations = (correlations?.length || 0) > 0;
  const hasCharts = topCharts.length > 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Row 1: Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard
          icon={Table} label="Total Rows" value={dataSummary?.rowCount?.toLocaleString() || csvData?.rowCount?.toLocaleString() || "—"}
          color="from-blue-500/20 to-blue-500/5" textColor="text-blue-400" iconColor="text-blue-500" delay={0}
        />
        <MetricCard
          icon={Hash} label="Total Columns" value={dataSummary?.columnCount || csvData?.columnCount || "—"}
          color="from-purple-500/20 to-purple-500/5" textColor="text-purple-400" iconColor="text-purple-500" delay={0.05}
        />
        <MetricCard
          icon={BarChart3} label="Numeric" value={dataSummary?.numericCount ?? analysis?.numericColumns?.length ?? 0}
          color="from-green-500/20 to-green-500/5" textColor="text-green-400" iconColor="text-green-500" delay={0.1}
        />
        <MetricCard
          icon={Tags} label="Categorical" value={dataSummary?.categoricalCount ?? analysis?.categoricalColumns?.length ?? 0}
          color="from-orange-500/20 to-orange-500/5" textColor="text-orange-400" iconColor="text-orange-500" delay={0.15}
        />
      </div>

      {/* Row 2: Correlation Heatmap + Data Quality */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Correlation Matrix */}
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="w-4 h-4 text-violet-400" />
              Correlation Matrix
            </CardTitle>
            {hasCorrelations && (
              <CardDescription>
                {correlations.filter(c => Math.abs(c.score) > 0.5).length} strong correlations (|r| &gt; 0.5)
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {hasCorrelations ? (
              <CorrelationHeatmapHeatmap correlations={correlations} />
            ) : (
              <div className="py-8 text-center text-muted-foreground text-sm">
                <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                Not enough numeric columns for correlation analysis
              </div>
            )}
          </CardContent>
        </Card>

        {/* Data Quality */}
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="w-4 h-4 text-yellow-400" />
              Data Quality
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center py-4">
              <div className="relative w-28 h-28 sm:w-32 sm:h-32">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#qualityGradient)" strokeWidth="3"
                    strokeDasharray={`${dataSummary?.qualityScore ?? 100} ${100 - (dataSummary?.qualityScore ?? 100)}`}
                    strokeLinecap="round" />
                  <defs>
                    <linearGradient id="qualityGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl sm:text-3xl font-bold text-white">{dataSummary?.qualityScore ?? 100}%</span>
                </div>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Missing Values</span>
                <span className={dataSummary?.missingValueCount ? "text-red-400" : "text-green-400"}>
                  {dataSummary?.missingValueCount ?? 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duplicate Rows</span>
                <span className={dataSummary?.duplicateCount ? "text-yellow-400" : "text-green-400"}>
                  {dataSummary?.duplicateCount ?? 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Numeric Columns</span>
                <span className="text-blue-400">{dataSummary?.numericCount ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Categorical Columns</span>
                <span className="text-orange-400">{dataSummary?.categoricalCount ?? 0}</span>
              </div>
            </div>
            <Progress value={dataSummary?.qualityScore ?? 100} className="h-2" />
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Top Charts Preview + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Charts Preview */}
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="w-4 h-4 text-blue-400" />
              Top Visualizations
            </CardTitle>
            {hasCharts && <CardDescription>Preview of generated charts</CardDescription>}
          </CardHeader>
          <CardContent>
            {hasCharts ? (
              <div className="space-y-4">
                {topCharts.slice(0, 2).map((chart, i) => (
                  <ChartThumbnail key={chart.id} chart={chart} index={i} />
                ))}
                {topCharts.length > 2 && (
                  <p className="text-xs text-muted-foreground text-center">
                    +{topCharts.length - 2} more charts in Charts tab
                  </p>
                )}
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground text-sm">
                <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                No visualizations generated
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Insights Summary */}
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Lightbulb className="w-4 h-4 text-yellow-400" />
              AI Insights
            </CardTitle>
            {topInsights.length > 0 && <CardDescription>Top {topInsights.length} insights</CardDescription>}
          </CardHeader>
          <CardContent>
            {topInsights.length > 0 ? (
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {topInsights.map((insight, idx) => (
                  <InsightCard key={insight.id || idx} insight={insight} index={idx} />
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground text-sm">
                <Lightbulb className="w-8 h-8 mx-auto mb-2 opacity-50" />
                No AI insights generated yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Column Summary */}
      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Table className="w-4 h-4 text-blue-400" />
            Column Overview
          </CardTitle>
          <CardDescription>{parsedData?.analysis?.columns?.length || 0} columns in dataset</CardDescription>
        </CardHeader>
        <CardContent>
          {parsedData?.analysis?.columns && parsedData.analysis.columns.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {parsedData.analysis.columns.map((col: any, idx: number) => (
                <motion.div
                  key={col.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="flex items-center justify-between p-2 bg-white/5 rounded-lg"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${
                      col.type === "numeric" ? "bg-blue-500" :
                      col.type === "categorical" ? "bg-orange-500" :
                      col.type === "date" ? "bg-green-500" : "bg-gray-500"
                    }`} />
                    <span className="text-sm truncate">{col.name}</span>
                  </div>
                  <Badge variant="outline" className={`text-[10px] ${
                    col.type === "numeric" ? "border-blue-500/50 text-blue-400" :
                    col.type === "categorical" ? "border-orange-500/50 text-orange-400" :
                    "border-gray-500/50 text-gray-400"
                  }`}>{col.type}</Badge>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground text-sm">
              <Table className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No column data available
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, color, textColor, iconColor, delay }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Card className={`glass-card border-white/5 bg-gradient-to-br ${color}`}>
        <CardContent className="pt-4 sm:pt-6">
          <div className="flex items-center gap-2 mb-1">
            <Icon className={`w-4 h-4 ${iconColor}`} />
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
          <div className={`text-xl sm:text-2xl font-bold ${textColor}`}>{value}</div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function ChartThumbnail({ chart, index }: { chart: ChartConfig; index: number }) {
  const renderSmallChart = () => {
    switch (chart.type) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={chart.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey={chart.config?.xAxisKey || "name"} hide />
              <YAxis hide />
              <Bar dataKey={chart.config?.yAxisKey || "value"} fill={COLORS[index % COLORS.length]} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case "pie":
        return (
          <ResponsiveContainer width="100%" height={120}>
            <RechartsPieChart>
              <Pie data={chart.data} dataKey={chart.config?.dataKey || "value"} cx="50%" cy="50%" outerRadius={40} />
            </RechartsPieChart>
          </ResponsiveContainer>
        );
      case "line":
        return (
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={chart.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey={chart.config?.xAxisKey || "x"} hide />
              <YAxis hide />
              <Bar dataKey={chart.config?.yAxisKey || "y"} fill={COLORS[index % COLORS.length]} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      default:
        return (
          <div className="h-[120px] flex items-center justify-center text-muted-foreground text-xs">
            {chart.type} chart
          </div>
        );
    }
  };

  return (
    <div className="bg-white/5 rounded-lg p-3">
      <p className="text-xs font-medium truncate mb-1">{chart.title}</p>
      {renderSmallChart()}
    </div>
  );
}

function InsightCard({ insight, index }: { insight: AIInsight; index: number }) {
  const typeColors: Record<string, string> = {
    summary: "bg-blue-500/20 text-blue-400",
    pattern: "bg-purple-500/20 text-purple-400",
    anomaly: "bg-red-500/20 text-red-400",
    recommendation: "bg-green-500/20 text-green-400",
    trend: "bg-cyan-500/20 text-cyan-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
    >
      <div className="flex items-start gap-2">
        <Badge variant="outline" className={`text-xs px-1.5 py-0 mt-0.5 ${typeColors[insight.type] || "bg-gray-500/20 text-gray-400"}`}>
          {insight.type}
        </Badge>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{insight.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{insight.description}</p>
          {insight.confidence !== undefined && (
            <div className="flex items-center gap-2 mt-1.5">
              <Progress value={insight.confidence * 100} className="h-1 flex-1" />
              <span className="text-[10px] text-muted-foreground shrink-0">
                {(insight.confidence * 100).toFixed(0)}%
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function CorrelationHeatmapHeatmap({ correlations }: { correlations: CorrelationResult[] }) {
  const cols = useMemo(() => {
    const names = new Set<string>();
    correlations.forEach(c => { names.add(c.columnA); names.add(c.columnB); });
    return Array.from(names);
  }, [correlations]);

  const corrMap = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    correlations.forEach(c => {
      if (!map[c.columnA]) map[c.columnA] = {};
      if (!map[c.columnB]) map[c.columnB] = {};
      map[c.columnA][c.columnB] = c.score;
      map[c.columnB][c.columnA] = c.score;
    });
    return map;
  }, [correlations]);

  const getColor = (score: number) => {
    const abs = Math.abs(score);
    if (abs < 0.2) return "rgba(255,255,255,0.1)";
    if (abs < 0.4) return score > 0 ? "rgba(59,130,246,0.3)" : "rgba(239,68,68,0.3)";
    if (abs < 0.6) return score > 0 ? "rgba(59,130,246,0.5)" : "rgba(239,68,68,0.5)";
    if (abs < 0.8) return score > 0 ? "rgba(59,130,246,0.7)" : "rgba(239,68,68,0.7)";
    return score > 0 ? "rgba(59,130,246,0.9)" : "rgba(239,68,68,0.9)";
  };

  if (cols.length === 0) {
    return <div className="py-8 text-center text-muted-foreground text-sm">No correlation data</div>;
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[300px]">
        <div className="flex items-center gap-1 mb-2">
          <span className="w-20 sm:w-24 text-[10px] text-muted-foreground shrink-0" />
          {cols.map(col => (
            <div key={col} className="flex-1 text-[10px] text-muted-foreground text-center truncate" title={col}>
              {col.length > 8 ? col.slice(0, 6) + "…" : col}
            </div>
          ))}
        </div>
        {cols.map(colA => (
          <div key={colA} className="flex items-center gap-1 mb-1">
            <span className="w-20 sm:w-24 text-[10px] text-muted-foreground truncate shrink-0" title={colA}>
              {colA.length > 10 ? colA.slice(0, 8) + "…" : colA}
            </span>
            {cols.map(colB => {
              const score = colA === colB ? 1 : (corrMap[colA]?.[colB] ?? 0);
              return (
                <div
                  key={colB}
                  className="flex-1 aspect-square rounded"
                  style={{ backgroundColor: getColor(score) }}
                  title={`${colA} vs ${colB}: ${score.toFixed(2)}`}
                >
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-[9px] font-mono font-bold leading-none"
                      style={{ color: Math.abs(score) > 0.5 ? "#fff" : "rgba(255,255,255,0.6)" }}>
                      {score.toFixed(1)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-3 mt-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[rgba(239,68,68,0.7)]" /> Negative</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[rgba(255,255,255,0.1)]" /> Neutral</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[rgba(59,130,246,0.7)]" /> Positive</span>
      </div>
    </div>
  );
}
