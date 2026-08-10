"use client";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import {
  Upload, FileText, Trash2, Loader2, BarChart3, Lightbulb, AlertTriangle,
  Copy, Check, ChevronDown, ChevronUp, Database, Brain, Code, X, FileSpreadsheet,
  Filter, TrendingUp, Hash, Tags, Table, Activity, Maximize2, Minimize2, Target,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useInsightsStore, ChartConfig } from "@/lib/stores/insightsStore";
import { CSVData, TrainingMetrics } from "@/types/insights";
import { InsightsSummary } from "./InsightsSummary";
import { TrainingResults } from "./TrainingResults";
import { motion, AnimatePresence } from "framer-motion";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart as RechartsLineChart, Line, ScatterChart, Scatter, AreaChart, Area,
  PieChart as RechartsPieChart, Pie, Cell, Legend,
} from "recharts";

const NEON_COLORS = ["#00f5ff", "#ff00ff", "#8b5cf6", "#00ff88", "#ff6b35", "#e000e0", "#00d4ff", "#ff0080"];
const MAX_FILE_SIZE = 50 * 1024 * 1024;

const NeonTooltipStyle = {
  backgroundColor: "rgba(10,10,30,0.95)",
  border: "1px solid rgba(0,245,255,0.3)",
  borderRadius: "8px",
  boxShadow: "0 0 20px rgba(0,245,255,0.15)",
};

const NeonCartesianGrid = (props: any) => (
  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,245,255,0.08)" {...props} />
);

export function InsightsTab() {
  const {
    csvData, parsedData, mlResults, problemAnalysis, generatedCode, aiInsights, charts,
    history, isLoading, error, activeTab, trainingResults, trainedModels, isTraining,
    setCSVData, setParsedData, setMLResults, setProblemAnalysis, setGeneratedCode,
    setAIInsights, setCharts, setCorrelations, setDataSummary, setHistory, addToHistory,
    setActiveTab, setIsLoading, setError, clearResults, resetInsights, setAllResults,
    setTrainingResults, addTrainedModel, setIsTraining, removeTrainedModel,
  } = useInsightsStore();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [targetColumn, setTargetColumn] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [filterColumn, setFilterColumn] = useState<string | null>(null);
  const [filterValue, setFilterValue] = useState<string | null>(null);
  const [expandedChart, setExpandedChart] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const isAnalyzingRef = useRef(false);

  useEffect(() => { loadHistory(); }, []);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/insights/history");
      const data = await res.json();
      if (data.success) setHistory(data.analyses || []);
    } catch (err) { console.error("Failed to load history:", err); }
  }, [setHistory]);

  const exportCSV = useCallback(() => {
    if (!csvData) return;
    const escapeCell = (value: string) => {
      const v = String(value ?? "");
      return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
    };
    const lines = [
      csvData.headers.map(escapeCell).join(","),
      ...csvData.rows.map((row) => row.map(escapeCell).join(",")),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = (csvData.fileName || "insights").replace(/\.csv$/i, "");
    link.click();
    URL.revokeObjectURL(url);
  }, [csvData]);

  const handleFileSelect = (file: File) => {
    if (!file.name.endsWith(".csv")) {
      setError("Only CSV files are supported");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError(`File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB`);
      return;
    }
    setSelectedFile(file);
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  }, []);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleAnalyze = useCallback(async () => {
    if (!selectedFile || isAnalyzingRef.current) return;
    isAnalyzingRef.current = true;
    setIsLoading(true);
    setError(null);
    clearResults();

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      if (targetColumn) formData.append("targetColumn", targetColumn);

      const res = await fetch("/api/insights/analyze", { method: "POST", body: formData });
      const data = await res.json();

      if (!data.success) throw new Error(data.error || "Analysis failed");

      const csvDataObj: CSVData = {
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        rowCount: data.data.rowCount,
        columnCount: data.data.columnCount,
        headers: data.data.analysis?.columns?.map((c: any) => c.name) || [],
        rows: [],
        rawText: "",
      };
      setCSVData(csvDataObj);
      setParsedData({ analysis: data.data.analysis, targetColumn: data.data.analysis?.targetColumn || null });

      const mlResult = data.data.analysis ? {
        id: data.data.id, fileName: selectedFile.name, analysis: data.data.analysis,
        problemType: data.data.problemAnalysis?.type || (data.data.analysis.targetColumn ? "classification" : "regression"),
        subType: data.data.problemAnalysis?.subType || "",
        reasoning: data.data.problemAnalysis?.reasoning || [],
        models: data.data.problemAnalysis?.recommendedModels || [],
        preprocessingNotes: data.data.problemAnalysis?.preprocessingNotes || [],
        evaluationMetrics: data.data.problemAnalysis?.evaluationMetrics || [],
        code: data.data.generatedCode?.code || "",
        explanation: data.data.generatedCode?.explanation || [],
        requirements: data.data.generatedCode?.requirements || [],
        createdAt: new Date().toISOString(),
      } : null;

      setAllResults({
        mlResults: mlResult,
        problemAnalysis: data.data.problemAnalysis || null,
        generatedCode: data.data.generatedCode || null,
        aiInsights: data.data.aiInsights || [],
        charts: data.data.charts || [],
        correlations: data.data.correlations || [],
        dataSummary: data.data.dataSummary || null,
      });

      addToHistory({
        _id: data.data.id, id: data.data.id, fileName: selectedFile.name,
        problemType: data.data.problemAnalysis?.type || "regression",
        createdAt: new Date().toISOString(),
        rowCount: data.data.rowCount, columnCount: data.data.columnCount,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setIsLoading(false);
      isAnalyzingRef.current = false;
    }
  }, [selectedFile, targetColumn, setCSVData, setParsedData, setAllResults,
      addToHistory, setIsLoading, setError, clearResults]);

  const copyCode = useCallback(() => {
    const code = generatedCode?.code || mlResults?.code;
    if (code) {
      navigator.clipboard.writeText(code);
      setCopiedCode(true);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopiedCode(false), 2000);
    }
  }, [generatedCode?.code, mlResults?.code]);

  useEffect(() => {
    return () => { if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current); };
  }, []);

  const deleteHistoryItem = useCallback(async (id: string) => {
    try {
      await fetch(`/api/insights/history?id=${id}`, { method: "DELETE" });
      setHistory(history.filter((h) => h.id !== id && h._id !== id));
    } catch (err) { console.error("Delete failed:", err); }
  }, [history, setHistory]);

  const handleTrainModel = useCallback(async (modelName: string, problemType: string) => {
    if (!selectedFile) {
      setError("No CSV file available. Please re-upload the file.");
      return;
    }
    if (!targetColumn) {
      setError("Please specify a target column for training.");
      return;
    }
    setIsTraining(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("targetColumn", targetColumn);
      formData.append("modelName", modelName);
      formData.append("problemType", problemType);
      const res = await fetch("/api/ml/train", { method: "POST", body: formData });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Training failed");
      const metrics: TrainingMetrics = data.metrics;
      setTrainingResults(metrics);
      addTrainedModel({
        id: modelName + "-" + Date.now(),
        modelName: metrics.modelName,
        problemType: metrics.problemType,
        metrics,
        trainedAt: new Date().toISOString(),
        fileName: selectedFile.name,
      });
      setActiveTab("trained");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Training failed");
    } finally {
      setIsTraining(false);
    }
  }, [selectedFile, targetColumn, setTrainingResults, addTrainedModel, setIsTraining, setError, setActiveTab]);

  const handleChartClick = useCallback((data: any) => {
    if (data && typeof data === "object") {
      const keys = Object.keys(data).filter(k => k !== "name" && k !== "value" && k !== "x" && k !== "y");
      if (keys.length > 0) {
        setFilterColumn(keys[0]);
        setFilterValue(String(data[keys[0]]));
      }
    }
  }, []);

  const clearFilter = useCallback(() => {
    setFilterColumn(null);
    setFilterValue(null);
  }, []);

  const filteredCharts = useMemo(() => {
    if (!filterValue) return charts;
    return charts.map(chart => ({
      ...chart,
      data: chart.data.filter((d: any) =>
        Object.values(d).some((v: any) => String(v) === filterValue)
      ),
    }));
  }, [charts, filterValue]);

  const renderChart = (chart: ChartConfig, colorIndex: number) => {
    const isExpanded = expandedChart === chart.id;
    const chartHeight = isExpanded ? 500 : 300;
    const color = NEON_COLORS[colorIndex % NEON_COLORS.length];

    const commonProps = {
      width: "100%" as const,
      height: chartHeight,
      data: chart.data,
      margin: { top: 20, right: 30, left: 20, bottom: 20 },
    };

    const renderNeonBar = (props: any) => {
      const { fill, x, y, width, height, payload } = props;
      const isActive = filterValue && payload && Object.values(payload).some((v: any) => String(v) === filterValue);
      return (
        <rect
          x={x} y={y} width={width} height={height}
          fill={isActive ? color : fill}
          fillOpacity={filterValue && !isActive ? 0.3 : 0.85}
          rx={4}
          style={{ filter: isActive ? `drop-shadow(0 0 6px ${color})` : "none" }}
          className="transition-all duration-300 cursor-pointer"
        />
      );
    };

    switch (chart.type) {
      case "bar":
        return (
          <ResponsiveContainer {...commonProps}>
            <BarChart data={chart.data}>
              <NeonCartesianGrid />
              <XAxis dataKey={chart.config.xAxisKey || "name"} tick={{ fill: "#9ca3af", fontSize: 12 }} axisLine={{ stroke: "rgba(0,245,255,0.15)" }} />
              <YAxis tick={{ fill: "#9ca3af", fontSize: 12 }} axisLine={{ stroke: "rgba(0,245,255,0.15)" }} />
              <Tooltip contentStyle={NeonTooltipStyle} cursor={{ fill: "rgba(0,245,255,0.05)" }} />
              <Bar dataKey={chart.config.yAxisKey || "value"} fill={color} radius={[4, 4, 0, 0]} shape={renderNeonBar} />
            </BarChart>
          </ResponsiveContainer>
        );
      case "pie":
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <RechartsPieChart>
              <Pie
                dataKey={chart.config.dataKey || "value"} nameKey={chart.config.nameKey || "name"}
                cx="50%" cy="50%" outerRadius={isExpanded ? 180 : 100}
                label={({ name, percent }: any) => `${name} (${(percent * 100).toFixed(0)}%)`}
              >
                {chart.data.map((_: any, i: number) => (
                  <Cell key={`cell-${i}`} fill={NEON_COLORS[i % NEON_COLORS.length]}
                    style={{ filter: `drop-shadow(0 0 4px ${NEON_COLORS[i % NEON_COLORS.length]})` }} />
                ))}
              </Pie>
              <Tooltip contentStyle={NeonTooltipStyle} />
              <Legend formatter={(value: string) => <span style={{ color: "#9ca3af" }}>{value}</span>} />
            </RechartsPieChart>
          </ResponsiveContainer>
        );
      case "line":
        return (
          <ResponsiveContainer {...commonProps}>
            <RechartsLineChart data={chart.data}>
              <NeonCartesianGrid />
              <XAxis dataKey={chart.config.xAxisKey || "x"} tick={{ fill: "#9ca3af", fontSize: 12 }} axisLine={{ stroke: "rgba(0,245,255,0.15)" }} />
              <YAxis tick={{ fill: "#9ca3af", fontSize: 12 }} axisLine={{ stroke: "rgba(0,245,255,0.15)" }} />
              <Tooltip contentStyle={NeonTooltipStyle} />
              <Line type="monotone" dataKey={chart.config.yAxisKey || "y"} stroke={color} strokeWidth={3}
                dot={{ fill: color, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: color, stroke: "#fff", strokeWidth: 2 }}
                style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
            </RechartsLineChart>
          </ResponsiveContainer>
        );
      case "area":
        return (
          <ResponsiveContainer {...commonProps}>
            <AreaChart data={chart.data}>
              <NeonCartesianGrid />
              <XAxis dataKey={chart.config.xAxisKey || "x"} tick={{ fill: "#9ca3af", fontSize: 12 }} axisLine={{ stroke: "rgba(0,245,255,0.15)" }} />
              <YAxis tick={{ fill: "#9ca3af", fontSize: 12 }} axisLine={{ stroke: "rgba(0,245,255,0.15)" }} />
              <Tooltip contentStyle={NeonTooltipStyle} />
              <defs>
                <linearGradient id={`areaGrad-${chart.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey={chart.config.yAxisKey || "y"} stroke={color} strokeWidth={2}
                fill={`url(#areaGrad-${chart.id})`} style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
            </AreaChart>
          </ResponsiveContainer>
        );
      case "scatter":
        return (
          <ResponsiveContainer {...commonProps}>
            <ScatterChart>
              <NeonCartesianGrid />
              <XAxis dataKey={chart.config.xAxisKey || "x"} type="number" tick={{ fill: "#9ca3af", fontSize: 12 }} axisLine={{ stroke: "rgba(0,245,255,0.15)" }} />
              <YAxis dataKey={chart.config.yAxisKey || "y"} type="number" tick={{ fill: "#9ca3af", fontSize: 12 }} axisLine={{ stroke: "rgba(0,245,255,0.15)" }} />
              <Tooltip cursor={{ stroke: color }} contentStyle={NeonTooltipStyle} />
              <Scatter data={chart.data} fill={color} shape={(props: any) => {
                const { cx, cy } = props;
                return <circle cx={cx} cy={cy} r={5} fill={color} fillOpacity={0.7} style={{ filter: `drop-shadow(0 0 4px ${color})` }} />;
              }} />
            </ScatterChart>
          </ResponsiveContainer>
        );
      default:
        return <p className="text-muted-foreground">Unsupported chart type: {chart.type}</p>;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  const slicerValues = useMemo(() => {
    if (!charts.length) return [];
    const values = new Set<string>();
    charts.forEach(chart => {
      chart.data.forEach((d: any) => {
        const name = d[chart.config?.xAxisKey || "name"] || d[chart.config?.nameKey || "name"];
        if (name) values.add(String(name));
      });
    });
    return Array.from(values).slice(0, 20);
  }, [charts]);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-400" />
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Unified Insights</span>
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">Upload CSV, analyze data, discover patterns & insights</p>
        </div>
        {csvData && (
          <Button variant="outline" size="sm" onClick={exportCSV} className="self-start sm:self-center border-white/10 hover:border-cyan-500/50">
            <Download className="w-4 h-4 mr-2" />
            <span className="hidden xs:inline">Export CSV</span>
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => setShowHistory(!showHistory)} className="self-start sm:self-center border-white/10 hover:border-cyan-500/50">
          <FileText className="w-4 h-4 mr-2" />
          <span className="hidden xs:inline">History</span> ({history.length})
          {showHistory ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
        </Button>
      </div>

      {/* History Panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
            <Card className="neon-gradient-border overflow-hidden">
              <div className="glass-card border-0">
                <CardHeader className="pb-2"><CardTitle className="text-base sm:text-lg">Analysis History</CardTitle></CardHeader>
                <CardContent>
                  {history.length === 0 ? (
                    <p className="text-muted-foreground text-sm py-4 text-center">No previous analyses</p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                      {history.map((item) => (
                        <div key={item.id || item._id}
                          className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors group">
                          <div className="flex items-center gap-3 min-w-0">
                            <Database className="w-4 h-4 text-cyan-400 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{item.fileName}</p>
                              <p className="text-xs text-muted-foreground">
                                {item.rowCount?.toLocaleString()} rows · {new Date(item.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" onClick={() => deleteHistoryItem(item.id || item._id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Section */}
      {!csvData && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="neon-gradient-border overflow-hidden">
            <div className="glass-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
                  Upload Dataset
                </CardTitle>
                <CardDescription>Select a CSV file to analyze with AI-powered insights and ML recommendations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 sm:p-10 text-center cursor-pointer transition-all duration-200
                    ${isDragging ? "border-cyan-400 bg-cyan-500/10 scale-[1.02]" : "border-white/10 hover:border-cyan-500/50 hover:bg-white/5"}
                    ${selectedFile ? "border-green-500/50 bg-green-500/5" : ""}`}
                >
                  <input type="file" ref={fileInputRef} accept=".csv" onChange={handleFileChange} className="hidden" id="insights-csv-upload" />
                  {selectedFile ? (
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-3">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto rounded-full bg-green-500/20 flex items-center justify-center">
                        <Check className="w-6 h-6 sm:w-8 sm:h-8 text-green-400" />
                      </div>
                      <div>
                        <p className="font-medium text-sm sm:text-base">{selectedFile.name}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1">{formatFileSize(selectedFile.size)}</p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                        className="text-muted-foreground hover:text-red-400">
                        <X className="w-4 h-4 mr-1" /> Remove
                      </Button>
                    </motion.div>
                  ) : (
                    <div className="space-y-3">
                      <div className={`w-12 h-12 sm:w-16 sm:h-16 mx-auto rounded-full flex items-center justify-center transition-colors
                        ${isDragging ? "bg-cyan-500/30" : "bg-white/5"}`}>
                        <Upload className={`w-6 h-6 sm:w-8 sm:h-8 transition-colors ${isDragging ? "text-cyan-400 scale-110" : "text-cyan-500"}`} />
                      </div>
                      <div>
                        <p className="font-medium text-sm sm:text-base">Drop CSV file here or click to browse</p>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1">Supports CSV files up to {formatFileSize(MAX_FILE_SIZE)}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground mb-1 block">Target Column (optional)</label>
                    <input
                      type="text" placeholder="e.g., price, category, rating"
                      value={targetColumn} onChange={(e) => setTargetColumn(e.target.value)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={handleAnalyze} disabled={!selectedFile || isLoading}
                      className="w-full sm:w-auto bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700">
                      {isLoading ? (
                        <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Analyzing...</>
                      ) : (
                        <><BarChart3 className="w-4 h-4 mr-2" /> Analyze</>
                      )}
                    </Button>
                  </div>
                </div>

              </CardContent>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Global Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading Skeleton */}
      {isLoading && !csvData && (
        <div className="space-y-4 sm:space-y-6 animate-pulse">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-xl bg-white/5 p-4 sm:p-6">
                <div className="h-3 w-16 bg-white/10 rounded mb-2" />
                <div className="h-7 w-20 bg-white/10 rounded" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl bg-white/5 p-4">
              <div className="h-4 w-32 bg-white/10 rounded mb-4" />
              <div className="grid grid-cols-4 gap-2">
                {[...Array(16)].map((_, i) => (
                  <div key={i} className="aspect-square rounded bg-white/10" />
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-white/5 p-4">
              <div className="h-4 w-24 bg-white/10 rounded mb-4" />
              <div className="w-32 h-32 mx-auto rounded-full bg-white/10 mb-4" />
              <div className="space-y-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-3 bg-white/10 rounded" />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Section */}
      {csvData && parsedData.analysis && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-4">
            <TabsList className="bg-white/5 flex overflow-x-auto p-1 rounded-lg">
              <TabsTrigger value="summary" className="text-xs sm:text-sm data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300">Summary Dashboard</TabsTrigger>
              <TabsTrigger value="overview" className="text-xs sm:text-sm data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300">Overview</TabsTrigger>
              <TabsTrigger value="visualizations" className="text-xs sm:text-sm data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300">Charts</TabsTrigger>
              <TabsTrigger value="models" className="text-xs sm:text-sm data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300">ML Models</TabsTrigger>
              <TabsTrigger value="code" className="text-xs sm:text-sm data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300">Python Code</TabsTrigger>
              <TabsTrigger value="insights" className="text-xs sm:text-sm data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300">AI Insights</TabsTrigger>
              <TabsTrigger value="patterns" className="text-xs sm:text-sm data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300">Patterns</TabsTrigger>
              <TabsTrigger value="trained" className="text-xs sm:text-sm data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300">Trained Models</TabsTrigger>
            </TabsList>

            <TabsContent value="summary">
              <InsightsSummary />
            </TabsContent>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: "Rows", value: parsedData.analysis.rowCount?.toLocaleString(), color: "from-cyan-500/20 to-cyan-500/5", textColor: "text-cyan-400" },
                  { label: "Columns", value: parsedData.analysis.columnCount, color: "from-purple-500/20 to-purple-500/5", textColor: "text-purple-400" },
                  { label: "Numeric", value: parsedData.analysis.numericColumns?.length || 0, color: "from-green-500/20 to-green-500/5", textColor: "text-green-400" },
                  { label: "Categorical", value: parsedData.analysis.categoricalColumns?.length || 0, color: "from-pink-500/20 to-pink-500/5", textColor: "text-pink-400" },
                ].map((stat) => (
                  <div key={stat.label} className="animate-neon-glow rounded-xl">
                    <Card className={`glass-card border-white/5 bg-gradient-to-br ${stat.color}`}>
                      <CardContent className="pt-4 sm:pt-6">
                        <div className={`text-2xl sm:text-3xl font-bold ${stat.textColor}`}>{stat.value}</div>
                        <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>

              <Card className="glass-card border-white/5">
                <CardHeader><CardTitle className="text-base sm:text-lg">Columns</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {parsedData.analysis.columns?.map((col: any) => (
                      <div key={col.name}
                        className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <Badge variant="outline" className={
                            col.type === "numeric" ? "border-cyan-500/50 text-cyan-400" :
                            col.type === "categorical" ? "border-green-500/50 text-green-400" :
                            "border-gray-500/50 text-gray-400"
                          }>{col.type}</Badge>
                          <span className="text-sm font-medium truncate">{col.name}</span>
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-3 shrink-0">
                          {col.missingPercent > 0 && <span className="text-red-400">{col.missingPercent}%</span>}
                          {col.uniqueValues !== undefined && <span className="hidden sm:inline">{col.uniqueValues} unique</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Visualizations Tab */}
            <TabsContent value="visualizations" className="space-y-4">
              {/* Slicer Bar */}
              {slicerValues.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-white/5 border border-white/10">
                  <Filter className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-xs text-muted-foreground shrink-0">Filter:</span>
                  <button
                    onClick={clearFilter}
                    className={`text-xs px-2.5 py-1 rounded-full transition-all border ${
                      !filterValue
                        ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-300 neon-glow-cyan"
                        : "bg-white/5 border-white/10 text-muted-foreground hover:border-cyan-500/30"
                    }`}
                  >
                    All
                  </button>
                  {slicerValues.map((val) => (
                    <button
                      key={val}
                      onClick={() => {
                        if (filterValue === val) clearFilter();
                        else { setFilterColumn("category"); setFilterValue(val); }
                      }}
                      className={`text-xs px-2.5 py-1 rounded-full transition-all border ${
                        filterValue === val
                          ? "bg-pink-500/20 border-pink-500/50 text-pink-300 neon-glow-pink"
                          : "bg-white/5 border-white/10 text-muted-foreground hover:border-pink-500/30"
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              )}

              {filteredCharts.length === 0 ? (
                <Card className="glass-card border-white/5">
                  <CardContent className="py-12 sm:py-16 text-center">
                    <BarChart3 className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground">
                      {filterValue ? "No data matches the current filter" : "No charts generated yet"}
                    </p>
                    {filterValue && (
                      <Button variant="outline" size="sm" onClick={clearFilter} className="mt-3 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
                        Clear Filter
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredCharts.map((chart, idx) => (
                    <div key={chart.id} className={expandedChart === chart.id ? "lg:col-span-2" : ""}>
                      <Card className="neon-gradient-border overflow-hidden group">
                        <div className="glass-card border-0">
                          <CardHeader className="pb-2">
                            <div className="flex items-start justify-between">
                              <div className="min-w-0 flex-1">
                                <CardTitle className="text-base">{chart.title}</CardTitle>
                                {chart.description && <CardDescription className="text-xs sm:text-sm">{chart.description}</CardDescription>}
                              </div>
                              <Button variant="ghost" size="sm" onClick={() => setExpandedChart(expandedChart === chart.id ? null : chart.id)}
                                className="shrink-0 text-muted-foreground hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                {expandedChart === chart.id ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent className="overflow-x-auto">{renderChart(chart, idx)}</CardContent>
                        </div>
                      </Card>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="models" className="space-y-4">
              {!problemAnalysis ? (
                <Card className="glass-card border-white/5">
                  <CardContent className="py-12 sm:py-16 text-center">
                    <Brain className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground">No model suggestions available</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  <Card className="glass-card border-white/5">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Target className="w-4 h-4 text-cyan-400" />
                        Target Column
                      </CardTitle>
                      <CardDescription>Select the column you want to predict</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <select
                        value={targetColumn}
                        onChange={(e) => setTargetColumn(e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors text-white"
                      >
                        <option value="" className="bg-gray-900">Select a column...</option>
                        {parsedData.analysis?.columns?.map((col: any) => (
                          <option key={col.name} value={col.name} className="bg-gray-900">
                            {col.name} ({col.type})
                          </option>
                        ))}
                      </select>
                    </CardContent>
                  </Card>
                  <Card className="glass-card border-white/5">
                    <CardHeader>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <CardTitle className="flex items-center gap-2">
                          <Brain className="w-5 h-5 text-purple-400" />
                          Problem Analysis
                        </CardTitle>
                        <div className="flex gap-2">
                          <Badge variant="outline" className="border-purple-500/50 text-purple-400">{problemAnalysis.type}</Badge>
                          {problemAnalysis.subType && <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">{problemAnalysis.subType}</Badge>}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {problemAnalysis.reasoning?.map((reason: string, idx: number) => (
                          <p key={idx} className="text-sm text-muted-foreground">• {reason}</p>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <div className="space-y-3">
                    <h3 className="text-lg font-medium">Recommended Models</h3>
                    <div className="grid grid-cols-1 gap-4">
                      {problemAnalysis.recommendedModels?.map((model: any) => (
                        <div key={model.name}>
                          <Card className="neon-gradient-border">
                            <div className="glass-card border-0">
                              <CardHeader>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                  <CardTitle className="text-base">{model.name}</CardTitle>
                                  <div className="flex items-center gap-2">
                                  <Badge variant="outline" className={
                                    model.complexity === "low" ? "border-green-500/50 text-green-400" :
                                    model.complexity === "medium" ? "border-yellow-500/50 text-yellow-400" :
                                    "border-red-500/50 text-red-400"
                                  }>{model.complexity}</Badge>
                                  <Button size="sm" onClick={() => handleTrainModel(model.name, problemAnalysis.type)}
                                    disabled={isTraining || !targetColumn}
                                    className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-xs px-2.5 py-1 h-auto">
                                    {isTraining ? <Loader2 className="w-3 h-3 animate-spin" /> : <Brain className="w-3 h-3" />}
                                    Train
                                  </Button>
                                  </div>
                                </div>
                                <CardDescription className="text-xs sm:text-sm">{model.description}</CardDescription>
                              </CardHeader>
                              <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="text-sm font-medium text-green-400 mb-2">Pros</h4>
                                    <ul className="space-y-1">
                                      {model.pros?.map((pro: string, i: number) => (
                                        <li key={i} className="text-xs text-muted-foreground">• {pro}</li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-medium text-red-400 mb-2">Cons</h4>
                                    <ul className="space-y-1">
                                      {model.cons?.map((con: string, i: number) => (
                                        <li key={i} className="text-xs text-muted-foreground">• {con}</li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                                {model.useCases?.length > 0 && (
                                  <div className="mt-4">
                                    <h4 className="text-sm font-medium mb-2">Use Cases</h4>
                                    <div className="flex flex-wrap gap-2">
                                      {model.useCases.map((useCase: string, i: number) => (
                                        <Badge key={i} variant="secondary" className="text-xs">{useCase}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </CardContent>
                            </div>
                          </Card>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="code" className="space-y-4">
              {!generatedCode && !mlResults?.code ? (
                <Card className="glass-card border-white/5">
                  <CardContent className="py-12 sm:py-16 text-center">
                    <Code className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground">No Python code generated yet</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  <Card className="neon-gradient-border">
                    <div className="glass-card border-0">
                      <CardHeader>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <CardTitle className="flex items-center gap-2 text-base">
                            <Code className="w-5 h-5" />
                            {generatedCode?.fileName || "generated_code.py"}
                          </CardTitle>
                          <Button variant="outline" size="sm" onClick={copyCode} className="border-white/10 hover:border-cyan-500/50">
                            {copiedCode ? <Check className="w-4 h-4 mr-2 text-green-400" /> : <Copy className="w-4 h-4 mr-2" />}
                            {copiedCode ? "Copied!" : "Copy Code"}
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <pre className="bg-black/50 p-4 rounded-lg overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed border border-white/5">
                          <code className="text-gray-300">{generatedCode?.code || mlResults?.code}</code>
                        </pre>
                      </CardContent>
                    </div>
                  </Card>

                  {((generatedCode?.explanation || mlResults?.explanation || []).length > 0) && (
                    <Card className="glass-card border-white/5">
                      <CardHeader><CardTitle className="text-base">Step-by-Step Explanation</CardTitle></CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                            {(generatedCode?.explanation ?? mlResults?.explanation ?? []).map((step: any) => (
                             <div key={step.step}
                               className="p-3 bg-white/5 rounded-lg">
                               <div className="flex items-center gap-2 mb-2">
                                 <Badge variant="outline" className={
                                   step.importance === "required" ? "border-red-500/50 text-red-400" :
                                   step.importance === "recommended" ? "border-yellow-500/50 text-yellow-400" :
                                   "border-gray-500/50 text-gray-400"
                                 }>{step.step}</Badge>
                               </div>
                               <p className="text-sm text-muted-foreground">{step.description}</p>
                               {step.codeSnippet && (
                                 <pre className="mt-2 bg-black/30 p-3 rounded text-xs overflow-x-auto">
                                   <code className="text-gray-400">{step.codeSnippet}</code>
                                 </pre>
                               )}
                             </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="insights" className="space-y-4">
              {aiInsights.length === 0 ? (
                <Card className="glass-card border-white/5">
                  <CardContent className="py-12 sm:py-16 text-center">
                    <Lightbulb className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground">No AI insights generated yet</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {aiInsights.map((insight: any) => (
                    <div key={insight.id || insight.title}>
                      <Card className="neon-gradient-border">
                        <div className="glass-card border-0">
                          <CardContent className="py-4">
                            <div className="flex items-start gap-3">
                              <div className={`p-2 rounded-lg shrink-0 ${
                                insight.type === "summary" ? "bg-cyan-500/20" :
                                insight.type === "pattern" ? "bg-purple-500/20" :
                                insight.type === "anomaly" ? "bg-red-500/20" :
                                insight.type === "recommendation" ? "bg-green-500/20" :
                                "bg-yellow-500/20"
                              }`}>
                                <Lightbulb className={`w-4 h-4 ${
                                  insight.type === "summary" ? "text-cyan-400" :
                                  insight.type === "pattern" ? "text-purple-400" :
                                  insight.type === "anomaly" ? "text-red-400" :
                                  insight.type === "recommendation" ? "text-green-400" :
                                  "text-yellow-400"
                                }`} />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-sm">{insight.title}</p>
                                <p className="text-sm text-muted-foreground mt-1">{insight.description}</p>
                                {insight.confidence !== undefined && (
                                  <div className="mt-2">
                                    <Progress value={insight.confidence * 100} className="h-1 bg-white/10"
                                      style={{ background: "rgba(255,255,255,0.1)" }}
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">Confidence: {(insight.confidence * 100).toFixed(0)}%</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </div>
                      </Card>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="patterns" className="space-y-4">
              {parsedData.analysis.missingValuesSummary && parsedData.analysis.missingValuesSummary.totalMissing > 0 && (
                <Card className="glass-card border-white/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <AlertTriangle className="w-5 h-5 text-yellow-500" />
                      Data Quality
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        {parsedData.analysis.missingValuesSummary.totalMissing} missing values across {parsedData.analysis.missingValuesSummary.columnsWithMissing} columns
                      </p>
                      {parsedData.analysis.missingValuesSummary.worstColumn && (
                        <p className="text-sm text-red-400">
                          Worst column: {parsedData.analysis.missingValuesSummary.worstColumn} ({parsedData.analysis.missingValuesSummary.missingPercent}%)
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="glass-card border-white/5">
                <CardHeader><CardTitle className="text-base">Column Statistics</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(parsedData.analysis?.numericColumns?.slice(0, 5) || []).map((colName: string) => {
                      const col = parsedData.analysis!.columns?.find((c: any) => c.name === colName);
                      if (!col?.numericStats) return null;
                      return (
                        <div key={colName} className="p-3 bg-white/5 rounded-lg">
                          <p className="font-medium text-sm mb-2">{colName}</p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                            <div><span className="text-muted-foreground">Min:</span> <span className="text-cyan-400">{col.numericStats.min}</span></div>
                            <div><span className="text-muted-foreground">Max:</span> <span className="text-cyan-400">{col.numericStats.max}</span></div>
                            <div><span className="text-muted-foreground">Mean:</span> <span className="text-green-400">{col.numericStats.mean}</span></div>
                            <div><span className="text-muted-foreground">Std:</span> <span className="text-pink-400">{col.numericStats.std}</span></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="trained" className="space-y-4">
              {trainingResults ? (
                <TrainingResults metrics={trainingResults} />
              ) : (
                <Card className="glass-card border-white/5">
                  <CardContent className="py-12 sm:py-16 text-center">
                    <Brain className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground">No trained models yet</p>
                    <p className="text-xs text-muted-foreground mt-2">Go to the ML Models tab and click Train on a model</p>
                  </CardContent>
                </Card>
              )}
              {trainedModels.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-medium">Previous Models</h3>
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                    {trainedModels.map((tm) => (
                      <div key={tm.id}
                        className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors group cursor-pointer"
                        onClick={() => { if (trainingResults?.modelName !== tm.modelName) setTrainingResults(tm.metrics); }}>
                        <div className="flex items-center gap-3 min-w-0">
                          <Brain className="w-4 h-4 text-cyan-400 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{tm.modelName}</p>
                            <p className="text-xs text-muted-foreground">
                              {tm.fileName} · {new Date(tm.trainedAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant="outline" className={tm.problemType === "classification" ? "border-cyan-500/50 text-cyan-400" : "border-purple-500/50 text-purple-400"}>
                            {tm.problemType}
                          </Badge>
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); removeTrainedModel(tm.id); }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </motion.div>
      )}

      {csvData && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => { resetInsights(); setSelectedFile(null); }}
            className="text-red-400 hover:text-red-300 hover:border-red-400/50">
            <Trash2 className="w-4 h-4 mr-2" /> Upload New File
          </Button>
        </div>
      )}
    </div>
  );
}
