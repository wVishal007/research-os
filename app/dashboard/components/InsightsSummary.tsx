"use client";

import { useMemo, useState, memo, useEffect, useRef } from "react";
import {
  BarChart3, Table, Hash, Tags, AlertTriangle, Lightbulb, Activity,
  TrendingUp, Database,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  PieChart as RechartsPieChart, Pie,
} from "recharts";
import { useInsightsStore, ChartConfig } from "@/lib/stores/insightsStore";
import { CorrelationResult, AIInsight } from "@/types/insights";
import { getCorrelationColor } from "@/lib/insights/correlations";

const NEON_COLORS = ["#00f5ff", "#ff00ff", "#8b5cf6", "#00ff88", "#ff6b35", "#e000e0", "#00d4ff", "#ff0080"];

const NeonCartesianGrid = (props: any) => (
  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,245,255,0.06)" {...props} />
);

export function InsightsSummary() {
  const {
    csvData, parsedData, charts, correlations, dataSummary, aiInsights,
  } = useInsightsStore();

  const analysis = parsedData?.analysis;

  const topInsights = (aiInsights || []).slice(0, 5);
  const topCharts = (charts || []).slice(0, 4);

  const hasCorrelations = (correlations?.length || 0) > 0;
  const hasCharts = topCharts.length > 0;

  const [selectedColumn, setSelectedColumn] = useState<string | null>(null);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Row 1: Key Metrics - Neon KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <NeonMetricCard
          icon={Table} label="Total Rows"
          value={dataSummary?.rowCount?.toLocaleString() || csvData?.rowCount?.toLocaleString() || "—"}
          neonColor="cyan" accentColor="text-cyan-400"
        />
        <NeonMetricCard
          icon={Hash} label="Total Columns"
          value={dataSummary?.columnCount || csvData?.columnCount || "—"}
          neonColor="purple" accentColor="text-purple-400"
        />
        <NeonMetricCard
          icon={BarChart3} label="Numeric"
          value={dataSummary?.numericCount ?? analysis?.numericColumns?.length ?? 0}
          neonColor="green" accentColor="text-green-400"
        />
        <NeonMetricCard
          icon={Tags} label="Categorical"
          value={dataSummary?.categoricalCount ?? analysis?.categoricalColumns?.length ?? 0}
          neonColor="pink" accentColor="text-pink-400"
        />
      </div>

      {/* Row 2: Correlation Matrix + Data Quality */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Correlation Matrix */}
        <Card className="neon-gradient-border overflow-hidden">
          <div className="glass-card border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Activity className="w-4 h-4 text-cyan-400" />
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
                <NeonCorrelationHeatmap correlations={correlations} selectedColumn={selectedColumn} onSelectColumn={setSelectedColumn} />
              ) : (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  Not enough numeric columns for correlation analysis
                </div>
              )}
            </CardContent>
          </div>
        </Card>

        {/* Data Quality */}
        <Card className="neon-gradient-border overflow-hidden">
          <div className="glass-card border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="w-4 h-4 text-pink-400" />
                Data Quality
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-center py-4">
                <div className="relative w-28 h-28 sm:w-32 sm:h-32">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <defs>
                      <linearGradient id="qualityNeonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#00f5ff" />
                        <stop offset="50%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#ff00ff" />
                      </linearGradient>
                      <filter id="neonGlowFilter">
                        <feGaussianBlur stdDeviation="1.5" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#qualityNeonGrad)" strokeWidth="3"
                      strokeDasharray={`${dataSummary?.qualityScore ?? 100} ${100 - (dataSummary?.qualityScore ?? 100)}`}
                      strokeLinecap="round" filter="url(#neonGlowFilter)"
                      className="transition-all duration-1000 ease-out" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <AnimatedNumber value={dataSummary?.qualityScore ?? 100} suffix="%"
                      className="text-2xl sm:text-3xl font-bold neon-text-cyan" />
                  </div>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Missing Values</span>
                  <span className={dataSummary?.missingValueCount ? "text-pink-400" : "text-green-400"}>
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
                  <span className="text-cyan-400">{dataSummary?.numericCount ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Categorical Columns</span>
                  <span className="text-purple-400">{dataSummary?.categoricalCount ?? 0}</span>
                </div>
              </div>
              <Progress value={dataSummary?.qualityScore ?? 100}
                className="h-2 bg-white/10 [&>div]:bg-gradient-to-r [&>div]:from-cyan-500 [&>div]:to-purple-500" />
            </CardContent>
          </div>
        </Card>
      </div>

      {/* Row 3: Top Charts Preview + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Charts Preview */}
        <Card className="neon-gradient-border overflow-hidden">
          <div className="glass-card border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                Top Visualizations
              </CardTitle>
              {hasCharts && <CardDescription>Preview of generated charts</CardDescription>}
            </CardHeader>
            <CardContent>
              {hasCharts ? (
                <div className="space-y-4">
                  {topCharts.slice(0, 2).map((chart, i) => (
                    <NeonChartThumbnail key={chart.id} chart={chart} index={i} />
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
          </div>
        </Card>

        {/* AI Insights Summary */}
        <Card className="neon-gradient-border overflow-hidden">
          <div className="glass-card border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lightbulb className="w-4 h-4 text-pink-400 animate-neon-pulse" />
                AI Insights
              </CardTitle>
              {topInsights.length > 0 && <CardDescription>Top {topInsights.length} insights</CardDescription>}
            </CardHeader>
            <CardContent>
              {topInsights.length > 0 ? (
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {topInsights.map((insight, idx) => (
                    <NeonInsightCard key={insight.id || idx} insight={insight} index={idx} />
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  <Lightbulb className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  No AI insights generated yet
                </div>
              )}
            </CardContent>
          </div>
        </Card>
      </div>

      {/* Row 4: Column Overview */}
      <Card className="neon-gradient-border overflow-hidden">
        <div className="glass-card border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Table className="w-4 h-4 text-cyan-400" />
              Column Overview
            </CardTitle>
            <CardDescription>{parsedData?.analysis?.columns?.length || 0} columns in dataset</CardDescription>
          </CardHeader>
          <CardContent>
            {parsedData?.analysis?.columns && parsedData.analysis.columns.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {parsedData.analysis.columns.map((col: any) => (
                  <div key={col.name}
                    className={`flex items-center justify-between p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-all duration-200 ${
                      selectedColumn === col.name ? "ring-1 ring-cyan-500/50 bg-cyan-500/10" : ""
                    }`}
                    onMouseEnter={() => setSelectedColumn(col.name)}
                    onMouseLeave={() => setSelectedColumn(null)}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${
                        col.type === "numeric" ? "bg-cyan-500 shadow-[0_0_6px_rgba(0,245,255,0.6)]" :
                        col.type === "categorical" ? "bg-pink-500 shadow-[0_0_6px_rgba(255,0,255,0.6)]" :
                        col.type === "date" ? "bg-green-500 shadow-[0_0_6px_rgba(0,255,136,0.6)]" : "bg-gray-500"
                      }`} />
                      <span className="text-sm truncate">{col.name}</span>
                      {col.type === "numeric" && col.numericStats && (
                        <SparklineBar data={col.numericStats} />
                      )}
                    </div>
                    <Badge variant="outline" className={`text-[10px] ${
                      col.type === "numeric" ? "border-cyan-500/50 text-cyan-400" :
                      col.type === "categorical" ? "border-pink-500/50 text-pink-400" :
                      "border-gray-500/50 text-gray-400"
                    }`}>{col.type}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground text-sm">
                <Table className="w-8 h-8 mx-auto mb-2 opacity-50" />
                No column data available
              </div>
            )}
          </CardContent>
        </div>
      </Card>
    </div>
  );
}

function AnimatedNumber({ value, suffix = "", className = "" }: { value: number; suffix?: string; className?: string }) {
  const [displayed, setDisplayed] = useState(0);
  const frameRef = useRef<number>();

  useEffect(() => {
    const start = performance.now();
    const duration = 600;
    const from = 0;

    function animate(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(from + (value - from) * eased));
      if (progress < 1) frameRef.current = requestAnimationFrame(animate);
    }

    frameRef.current = requestAnimationFrame(animate);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [value]);

  return <span className={className}>{displayed}{suffix}</span>;
}

function SparklineBar({ data }: { data: { min?: number; max?: number; mean?: number } }) {
  if (!data.min || !data.max) return null;
  const range = data.max - data.min || 1;
  const pct = ((data.mean! - data.min) / range) * 100;
  return (
    <div className="w-12 h-1.5 bg-white/10 rounded-full overflow-hidden ml-2">
      <div className="h-full rounded-full" style={{
        width: `${Math.max(5, pct)}%`,
        background: "linear-gradient(90deg, #00f5ff, #8b5cf6)",
        boxShadow: "0 0 6px rgba(0,245,255,0.4)",
      }} />
    </div>
  );
}

function NeonMetricCard({ icon: Icon, label, value, neonColor, accentColor }: {
  icon: any; label: string; value: string | number; neonColor: string; accentColor: string;
}) {
  const numericValue = typeof value === "number" ? value : parseInt(String(value).replace(/,/g, "")) || 0;
  const glowClass = neonColor === "cyan" ? "animate-neon-glow" :
    neonColor === "purple" ? "neon-glow-purple" :
    neonColor === "green" ? "neon-glow-green" :
    neonColor === "pink" ? "animate-neon-pink" : "";

  return (
    <div className={`rounded-xl ${glowClass}`}>
      <Card className="glass-card border-white/5 relative overflow-hidden scanline-overlay">
        <CardContent className="pt-4 sm:pt-6">
          <div className="flex items-center gap-2 mb-1">
            <Icon className={`w-4 h-4 ${accentColor}`} />
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
          <div className={`text-xl sm:text-2xl font-bold ${accentColor}`}>
            {typeof value === "string" && isNaN(numericValue) ? value : <AnimatedNumber value={numericValue} />}
          </div>
          <div className="neon-divider mt-3" />
        </CardContent>
      </Card>
    </div>
  );
}

const HeatmapCell = memo(function HeatmapCell({
  colA, colB, score, isSelected, onClick,
}: {
  colA: string; colB: string; score: number; isSelected: boolean; onClick: () => void;
}) {
  const neonScore = score;
  const glowIntensity = Math.abs(neonScore) * 0.5;
  const glowColor = neonScore > 0
    ? `rgba(0,245,255,${glowIntensity})`
    : `rgba(255,0,255,${glowIntensity})`;

  return (
    <div
      onClick={onClick}
      className={`flex-1 aspect-square rounded cursor-pointer transition-all duration-200 ${
        isSelected
          ? "scale-110 z-10 ring-2 ring-cyan-400"
          : "hover:scale-105 hover:z-10"
      }`}
      style={{
        backgroundColor: getCorrelationColor(neonScore),
        boxShadow: isSelected ? `0 0 12px ${glowColor}` : "none",
      }}
      title={`${colA} vs ${colB}: ${neonScore.toFixed(2)}`}
    >
      <div className="w-full h-full flex items-center justify-center">
        <span className="text-[9px] font-mono font-bold leading-none select-none"
          style={{ color: Math.abs(neonScore) > 0.5 ? "#fff" : "rgba(255,255,255,0.6)" }}>
          {neonScore.toFixed(1)}
        </span>
      </div>
    </div>
  );
});

function NeonCorrelationHeatmap({ correlations, selectedColumn, onSelectColumn }: {
  correlations: CorrelationResult[]; selectedColumn: string | null; onSelectColumn: (col: string | null) => void;
}) {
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

  const sortedCols = useMemo(() => {
    if (cols.length === 0) return [];
    const scores = cols.map(col => {
      let sum = 0;
      let count = 0;
      correlations.forEach(c => {
        if (c.columnA === col || c.columnB === col) { sum += Math.abs(c.score); count++; }
      });
      return { col, avgStrength: count > 0 ? sum / count : 0 };
    });
    return scores.sort((a, b) => b.avgStrength - a.avgStrength).map(s => s.col);
  }, [cols, correlations]);

  if (sortedCols.length === 0) {
    return <div className="py-8 text-center text-muted-foreground text-sm">No correlation data</div>;
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[300px]">
        <div className="flex items-center gap-1 mb-2">
          <span className="w-20 sm:w-24 text-[10px] text-muted-foreground shrink-0" />
          {sortedCols.map(col => (
            <button key={col} onClick={() => onSelectColumn(selectedColumn === col ? null : col)}
              className={`flex-1 text-[10px] text-center truncate transition-colors rounded px-0.5 ${
                selectedColumn === col ? "text-cyan-300 bg-cyan-500/20" : "text-muted-foreground hover:text-white"
              }`}
              title={col}>
              {col.length > 8 ? col.slice(0, 6) + "…" : col}
            </button>
          ))}
        </div>
        {sortedCols.map(colA => (
          <div key={colA} className="flex items-center gap-1 mb-1">
            <button onClick={() => onSelectColumn(selectedColumn === colA ? null : colA)}
              className={`w-20 sm:w-24 text-[10px] truncate shrink-0 text-left transition-colors rounded px-0.5 ${
                selectedColumn === colA ? "text-cyan-300 bg-cyan-500/20" : "text-muted-foreground hover:text-white"
              }`}
              title={colA}>
              {colA.length > 10 ? colA.slice(0, 8) + "…" : colA}
            </button>
            {sortedCols.map(colB => {
              const score = colA === colB ? 1 : (corrMap[colA]?.[colB] ?? 0);
              const isSelected = selectedColumn !== null && (selectedColumn === colA || selectedColumn === colB);
              return (
                <HeatmapCell
                  key={colB}
                  colA={colA} colB={colB} score={score}
                  isSelected={isSelected}
                  onClick={() => onSelectColumn(selectedColumn === colA ? null : colA)}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-3 mt-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[rgba(255,0,255,0.7)] shadow-[0_0_4px_rgba(255,0,255,0.5)]" /> Negative</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[rgba(255,255,255,0.1)]" /> Neutral</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[rgba(0,245,255,0.7)] shadow-[0_0_4px_rgba(0,245,255,0.5)]" /> Positive</span>
      </div>
      <div className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground">
        <span className="neon-text-pink">-1.0</span>
        <div className="flex-1 h-2 rounded-full" style={{
          background: "linear-gradient(to right, rgba(255,0,255,0.9), rgba(255,0,255,0.3), rgba(255,255,255,0.1), rgba(0,245,255,0.3), rgba(0,245,255,0.9))",
          boxShadow: "0 0 8px rgba(0,245,255,0.2)",
        }} />
        <span className="neon-text-cyan">+1.0</span>
      </div>
    </div>
  );
}

function NeonChartThumbnail({ chart, index }: { chart: ChartConfig; index: number }) {
  const color = NEON_COLORS[index % NEON_COLORS.length];

  const renderSmallChart = () => {
    switch (chart.type) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={chart.data}>
              <NeonCartesianGrid />
              <XAxis dataKey={chart.config?.xAxisKey || "name"} hide />
              <YAxis hide />
              <Bar dataKey={chart.config?.yAxisKey || "value"} fill={color} radius={[2, 2, 0, 0]}
                style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
            </BarChart>
          </ResponsiveContainer>
        );
      case "pie":
        return (
          <ResponsiveContainer width="100%" height={120}>
            <RechartsPieChart>
              <Pie data={chart.data} dataKey={chart.config?.dataKey || "value"} cx="50%" cy="50%" outerRadius={40}>
                {chart.data.map((_: any, i: number) => (
                  <ellipse key={i} fill={NEON_COLORS[i % NEON_COLORS.length]}
                    style={{ filter: `drop-shadow(0 0 3px ${NEON_COLORS[i % NEON_COLORS.length]})` }} />
                ))}
              </Pie>
            </RechartsPieChart>
          </ResponsiveContainer>
        );
      default:
        return (
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={chart.data}>
              <NeonCartesianGrid />
              <XAxis dataKey={chart.config?.xAxisKey || "name"} hide />
              <YAxis hide />
              <Bar dataKey={chart.config?.yAxisKey || "value"} fill={color} radius={[2, 2, 0, 0]}
                style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
            </BarChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <div className="bg-white/5 rounded-lg p-3 border border-white/5 hover:border-cyan-500/20 transition-colors">
      <p className="text-xs font-medium truncate mb-1" style={{ color }}>{chart.title}</p>
      {renderSmallChart()}
    </div>
  );
}

function NeonInsightCard({ insight, index }: { insight: AIInsight; index: number }) {
  const typeConfig: Record<string, { color: string; bgGlow: string }> = {
    summary: { color: "text-cyan-400", bgGlow: "bg-cyan-500/20" },
    pattern: { color: "text-purple-400", bgGlow: "bg-purple-500/20" },
    anomaly: { color: "text-pink-400", bgGlow: "bg-pink-500/20" },
    recommendation: { color: "text-green-400", bgGlow: "bg-green-500/20" },
    trend: { color: "text-cyan-400", bgGlow: "bg-cyan-500/20" },
  };

  const config = typeConfig[insight.type] || { color: "text-gray-400", bgGlow: "bg-gray-500/20" };

  return (
    <div className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-all duration-200 border border-transparent hover:border-pink-500/20">
      <div className="flex items-start gap-2">
        <Badge variant="outline" className={`text-xs px-1.5 py-0 mt-0.5 ${config.bgGlow} ${config.color} border-current`}>
          {insight.type}
        </Badge>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{insight.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{insight.description}</p>
          {insight.confidence !== undefined && (
            <div className="flex items-center gap-2 mt-1.5">
              <Progress value={insight.confidence * 100} className="h-1 flex-1 bg-white/10"
                style={{ background: "rgba(255,255,255,0.1)" }} />
              <span className="text-[10px] text-muted-foreground shrink-0">
                {(insight.confidence * 100).toFixed(0)}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
