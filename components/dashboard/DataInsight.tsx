"use client";

import { useState, useRef, useEffect } from "react";
import { Upload, FileText, AlertTriangle, BarChart3, TrendingUp, Activity, Loader2, BarChart, LineChart as LineChartIcon, ScatterChart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart as RechartsBar, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart as RechartsLine, Line as RechartsLine2, ScatterChart as RechartsScatter, Scatter, ComposedChart, Area } from "recharts";

interface Column {
  name: string;
  type: string;
  missingPercentage: number;
  uniqueValues: number;
  min?: number;
  max?: number;
  mean?: number;
}

interface DataInsight {
  summary: { rows: number; columns: number };
  columns: Column[];
  dataQuality: { missingValues: boolean; duplicates: number; issues: string[] };
  visualizations: Array<{ type: string; title: string; xAxis: string; yAxis?: string; description: string }>;
  outliers: Array<{ column: string; method: string; values: number[] }>;
  correlations: Array<{ columnA: string; columnB: string; score: number }>;
  insights: string[];
  error?: string;
  rawData?: Record<string, unknown>[];
}

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

export function DataInsightEngine() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DataInsight | null>(null);
  const [error, setError] = useState("");
  const [activeViz, setActiveViz] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (!selected.name.endsWith('.csv')) {
        setError("Only CSV files are supported");
        return;
      }
      setFile(selected);
      setError("");
      setResult(null);
    }
  };

  const analyzeFile = async () => {
    if (!file) return;
    
    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/data-insight', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err) {
      setError("Failed to analyze file");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'numeric': return 'bg-blue-500/20 text-blue-400';
      case 'categorical': return 'bg-green-500/20 text-green-400';
      case 'datetime': return 'bg-purple-500/20 text-purple-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const renderVisualization = () => {
    if (!result || !result.rawData || result.visualizations.length === 0) return null;

    const viz = result.visualizations[activeViz];
    if (!viz) return null;

    const chartData = result.rawData.slice(0, 100);

    if (viz.type === 'bar') {
      const xField = viz.xAxis;
      const yField = viz.yAxis || result.columns.find(c => c.type === 'numeric')?.name || result.columns[0]?.name;
      if (!xField || !yField) return null;
      
      const aggregated: Record<string, number> = {};
      chartData.forEach((row: Record<string, unknown>) => {
        const xVal = String(row[xField] || 'Unknown');
        const yVal = parseFloat(String(row[yField] || 0));
        if (!aggregated[xVal]) aggregated[xVal] = 0;
        aggregated[xVal] += yVal;
      });
      
      const data = Object.entries(aggregated).map(([name, value]) => ({ name, value })).slice(0, 10);
      
      return (
        <ResponsiveContainer width="100%" height={250}>
          <RechartsBar data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="#888" fontSize={12} />
            <YAxis stroke="#888" fontSize={12} />
            <Tooltip contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '8px' }} />
            <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </RechartsBar>
        </ResponsiveContainer>
      );
    }

    if (viz.type === 'histogram') {
      const field = viz.xAxis;
      if (!field) return null;
      
      const values = chartData.map((r: Record<string, unknown>) => parseFloat(String(r[field]))).filter(n => !isNaN(n));
      const min = Math.min(...values);
      const max = Math.max(...values);
      const bins = 10;
      const binWidth = (max - min) / bins;
      
      const histogram: Record<string, number> = {};
      for (let i = 0; i < bins; i++) {
        histogram[`${(min + i * binWidth).toFixed(1)}`] = 0;
      }
      values.forEach(v => {
        const binIndex = Math.min(Math.floor((v - min) / binWidth), bins - 1);
        const binKey = (min + binIndex * binWidth).toFixed(1);
        histogram[binKey] = (histogram[binKey] || 0) + 1;
      });
      
      const data = Object.entries(histogram).map(([name, count]) => ({ name, count }));
      
      return (
        <ResponsiveContainer width="100%" height={250}>
          <RechartsBar data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="#888" fontSize={12} />
            <YAxis stroke="#888" fontSize={12} />
            <Tooltip contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '8px' }} />
            <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </RechartsBar>
        </ResponsiveContainer>
      );
    }

    if (viz.type === 'scatter') {
      const xField = viz.xAxis;
      const yField = viz.yAxis;
      if (!xField || !yField) return null;
      
      const data = chartData.map((r: Record<string, unknown>) => ({
        x: parseFloat(String(r[xField])) || 0,
        y: parseFloat(String(r[yField])) || 0,
      })).filter((p: { x: number; y: number }) => !isNaN(p.x) && !isNaN(p.y));
      
      return (
        <ResponsiveContainer width="100%" height={250}>
          <RechartsScatter>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="x" stroke="#888" fontSize={12} name={xField} />
            <YAxis dataKey="y" stroke="#888" fontSize={12} name={yField} />
            <Tooltip contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '8px' }} cursor={{ strokeDasharray: '3 3' }} />
            <Scatter data={data} fill="#10b981" />
          </RechartsScatter>
        </ResponsiveContainer>
      );
    }

    if (viz.type === 'line') {
      const xField = viz.xAxis;
      const yField = viz.yAxis || result.columns.find(c => c.type === 'numeric')?.name;
      if (!xField || !yField) return null;

      const data = chartData.map((r: Record<string, unknown>, i: number) => ({
        name: String(r[xField] || i),
        value: parseFloat(String(r[yField])) || 0,
      })).filter((p: { value: number }) => !isNaN(p.value));
      
      return (
        <ResponsiveContainer width="100%" height={250}>
          <RechartsLine data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="#888" fontSize={12} />
            <YAxis stroke="#888" fontSize={12} />
            <Tooltip contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '8px' }} />
            <RechartsLine2 type="monotone" dataKey="value" stroke="#8b5cf6" dot={false} />
          </RechartsLine>
        </ResponsiveContainer>
      );
    }

    return null;
  };

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-violet-500" />
          Data Insight Engine
        </CardTitle>
        <CardDescription>
          Upload CSV to get automated analysis, visualizations, and insights
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <input
          type="file"
          accept=".csv"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />

        {!file && !result && (
          <div 
            className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center cursor-pointer hover:border-violet-500/50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Click to upload CSV file</p>
            <p className="text-xs text-muted-foreground mt-1">Max 10MB</p>
          </div>
        )}

        {file && !result && (
          <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-violet-500" />
              <span className="text-sm font-medium">{file.name}</span>
              <span className="text-xs text-muted-foreground">
                ({(file.size / 1024).toFixed(1)} KB)
              </span>
            </div>
            <Button onClick={analyzeFile} disabled={loading} size="sm">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Analyze'}
            </Button>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={reset}>
                Upload New File
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 bg-white/5 rounded-lg">
                <p className="text-xs text-muted-foreground">Rows</p>
                <p className="text-xl font-bold">{result.summary.rows}</p>
              </div>
              <div className="p-3 bg-white/5 rounded-lg">
                <p className="text-xs text-muted-foreground">Columns</p>
                <p className="text-xl font-bold">{result.summary.columns}</p>
              </div>
              <div className="p-3 bg-white/5 rounded-lg">
                <p className="text-xs text-muted-foreground">Duplicates</p>
                <p className="text-xl font-bold">{result.dataQuality.duplicates}</p>
              </div>
              <div className="p-3 bg-white/5 rounded-lg">
                <p className="text-xs text-muted-foreground">Issues</p>
                <p className="text-xl font-bold">{result.dataQuality.issues.length}</p>
              </div>
            </div>

            {result.visualizations.length > 0 && (
              <div className="space-y-3">
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {result.visualizations.map((viz, i) => (
                    <Button
                      key={i}
                      variant={activeViz === i ? "default" : "outline"}
                      size="sm"
                      onClick={() => setActiveViz(i)}
                      className="whitespace-nowrap"
                    >
                      {viz.type === 'bar' && <BarChart className="w-4 h-4 mr-1" />}
                      {viz.type === 'line' && <LineChartIcon className="w-4 h-4 mr-1" />}
                      {viz.type === 'scatter' && <ScatterChart className="w-4 h-4 mr-1" />}
                      {viz.type === 'histogram' && <BarChart className="w-4 h-4 mr-1" />}
                      {viz.title}
                    </Button>
                  ))}
                </div>

                <div className="p-4 bg-white/5 rounded-lg">
                  <h4 className="font-medium mb-2">{result.visualizations[activeViz]?.title}</h4>
                  {renderVisualization()}
                  <p className="text-xs text-muted-foreground mt-2">
                    {result.visualizations[activeViz]?.description}
                  </p>
                </div>
              </div>
            )}

            {result.columns.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Column Profiles
                </h4>
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {result.columns.map((col, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-white/5 rounded text-xs">
                      <span className="font-medium">{col.name}</span>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded ${getTypeColor(col.type)}`}>
                          {col.type}
                        </span>
                        {col.mean !== undefined && (
                          <span className="text-muted-foreground">μ: {col.mean}</span>
                        )}
                        {col.missingPercentage > 0 && (
                          <span className="text-red-400">{col.missingPercentage}%</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.correlations.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" /> Correlations
                </h4>
                <div className="space-y-1">
                  {result.correlations.slice(0, 5).map((c, i) => (
                    <div key={i} className="flex items-center justify-between text-xs p-2 bg-white/5 rounded">
                      <span>{c.columnA} ↔ {c.columnB}</span>
                      <span className={c.score > 0 ? 'text-green-400' : 'text-red-400'}>
                        {c.score > 0.7 || c.score < -0.7 ? '● Strong' : '○ Weak'} ({c.score})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.insights.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Key Insights</h4>
                <div className="space-y-1">
                  {result.insights.map((insight, i) => (
                    <div key={i} className="text-xs p-2 bg-white/5 rounded text-muted-foreground">
                      • {insight}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}