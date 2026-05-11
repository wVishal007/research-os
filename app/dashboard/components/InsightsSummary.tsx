"use client";

import { useMemo, useState, memo, useEffect, useRef } from "react";
import {
  BarChart3, Table, Hash, Tags, AlertTriangle, Lightbulb, Activity,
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

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#14b8a6", "#f97316"];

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
      {/* Row 1: Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard
          icon={Table} label="Total Rows" value={dataSummary?.rowCount?.toLocaleString() || csvData?.rowCount?.toLocaleString() || "—"}
          color="from-blue-500/20 to-blue-500/5" textColor="text-blue-400" iconColor="text-blue-500"
        />
        <MetricCard
          icon={Hash} label="Total Columns" value={dataSummary?.columnCount || csvData?.columnCount || "—"}
          color="from-purple-500/20 to-purple-500/5" textColor="text-purple-400" iconColor="text-purple-500"
        />
        <MetricCard
          icon={BarChart3} label="Numeric" value={dataSummary?.numericCount ?? analysis?.numericColumns?.length ?? 0}
          color="from-green-500/20 to-green-500/5" textColor="text-green-400" iconColor="text-green-500"
        />
        <MetricCard
          icon={Tags} label="Categorical" value={dataSummary?.categoricalCount ?? analysis?.categoricalColumns?.length ?? 0}
          color="from-orange-500/20 to-orange-500/5" textColor="text-orange-400" iconColor="text-orange-500"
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
              <CorrelationHeatmap correlations={correlations} selectedColumn={selectedColumn} onSelectColumn={setSelectedColumn} />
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
                  <AnimatedNumber value={dataSummary?.qualityScore ?? 100} suffix="%" className="text-2xl sm:text-3xl font-bold text-white" />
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
              {parsedData.analysis.columns.map((col: any) => (
                <div key={col.name}
                  className={`flex items-center justify-between p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors ${
                    selectedColumn === col.name ? "ring-1 ring-violet-500/50 bg-violet-500/10" : ""
                  }`}
                  onMouseEnter={() => setSelectedColumn(col.name)}
                  onMouseLeave={() => setSelectedColumn(null)}>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${
                      col.type === "numeric" ? "bg-blue-500" :
                      col.type === "categorical" ? "bg-orange-500" :
                      col.type === "date" ? "bg-green-500" : "bg-gray-500"
                    }`} />
                    <span className="text-sm truncate">{col.name}</span>
                    {col.type === "numeric" && col.numericStats && (
                      <SparklineBar data={col.numericStats} />
                    )}
                  </div>
                  <Badge variant="outline" className={`text-[10px] ${
                    col.type === "numeric" ? "border-blue-500/50 text-blue-400" :
                    col.type === "categorical" ? "border-orange-500/50 text-orange-400" :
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
      <div className="h-full bg-blue-400/60 rounded-full" style={{ width: `${Math.max(5, pct)}%` }} />
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, color, textColor, iconColor }: any) {
  const numericValue = typeof value === "number" ? value : parseInt(String(value).replace(/,/g, "")) || 0;

  return (
    <div>
      <Card className={`glass-card border-white/5 bg-gradient-to-br ${color}`}>
        <CardContent className="pt-4 sm:pt-6">
          <div className="flex items-center gap-2 mb-1">
            <Icon className={`w-4 h-4 ${iconColor}`} />
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
          <div className={`text-xl sm:text-2xl font-bold ${textColor}`}>
            {typeof value === "string" && isNaN(numericValue) ? value : <AnimatedNumber value={numericValue} />}
          </div>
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
  return (
    <div
      onClick={onClick}
      className={`flex-1 aspect-square rounded cursor-pointer transition-all duration-150 hover:scale-110 hover:z-10 ${
        isSelected ? "ring-2 ring-white/60 scale-110 z-10" : ""
      }`}
      style={{ backgroundColor: getCorrelationColor(score) }}
      title={`${colA} vs ${colB}: ${score.toFixed(2)}`}
    >
      <div className="w-full h-full flex items-center justify-center">
        <span className="text-[9px] font-mono font-bold leading-none select-none"
          style={{ color: Math.abs(score) > 0.5 ? "#fff" : "rgba(255,255,255,0.6)" }}>
          {score.toFixed(1)}
        </span>
      </div>
    </div>
  );
});

function CorrelationHeatmap({ correlations, selectedColumn, onSelectColumn }: {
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
                selectedColumn === col ? "text-violet-300 bg-violet-500/20" : "text-muted-foreground hover:text-white"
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
                selectedColumn === colA ? "text-violet-300 bg-violet-500/20" : "text-muted-foreground hover:text-white"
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
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[rgba(239,68,68,0.7)]" /> Negative</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[rgba(255,255,255,0.1)]" /> Neutral</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[rgba(59,130,246,0.7)]" /> Positive</span>
      </div>
      {/* Gradient color legend */}
      <div className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground">
        <span>-1.0</span>
        <div className="flex-1 h-2 rounded-full" style={{
          background: "linear-gradient(to right, rgba(239,68,68,0.9), rgba(239,68,68,0.3), rgba(255,255,255,0.1), rgba(59,130,246,0.3), rgba(59,130,246,0.9))"
        }} />
        <span>+1.0</span>
      </div>
    </div>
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
    <div className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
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
    </div>
  );
}
