"use client";

import { TrendingUp, FileText, Shield, Clock, Calendar, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";

interface AnalyticsData {
  totalResearch: number;
  avgConfidence: number;
  avgExecutionTime: number;
  depthCounts: { basic: number; medium: number; deep: number };
  recent7Days: number;
  recent30Days: number;
  last12Months: { month: string; count: number }[];
  topQueries: { query: string; confidenceScore: number; createdAt: string }[];
}

interface AnalyticsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analytics: AnalyticsData | null;
}

const NEON_COLORS = ["#00f5ff", "#8b5cf6", "#ff00ff"];

const NeonTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[rgba(10,10,30,0.95)] border border-cyan-500/30 rounded-lg px-3 py-2 text-sm shadow-[0_0_20px_rgba(0,245,255,0.15)]">
        <p className="text-muted-foreground text-xs">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }} className="font-bold">{p.value}{p.name === "confidence" ? "%" : ""}</p>
        ))}
      </div>
    );
  }
  return null;
};

const NeonGrid = (props: any) => (
  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,245,255,0.06)" {...props} />
);

export function AnalyticsDialog({ open, onOpenChange, analytics }: AnalyticsDialogProps) {
  if (!analytics) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-[rgba(5,5,20,0.98)] border-white/10">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent" style={{ fontFamily: "var(--font-orbitron)" }}>Analytics Dashboard</span>
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-8 text-muted-foreground">
            <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Loading analytics...</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-[rgba(5,5,20,0.98)] border-white/10">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent" style={{ fontFamily: "var(--font-orbitron)" }}>Analytics Dashboard</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card className="neon-card border-0 rounded-xl overflow-hidden">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-cyan-400 mb-1">
                  <FileText className="w-4 h-4" />
                  <span className="text-xs">Total Research</span>
                </div>
                <p className="text-2xl font-bold text-white">{analytics.totalResearch}</p>
              </CardContent>
            </Card>

            <Card className="neon-card border-0 rounded-xl overflow-hidden">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-purple-400 mb-1">
                  <Shield className="w-4 h-4" />
                  <span className="text-xs">Avg Confidence</span>
                </div>
                <p className="text-2xl font-bold text-white">{analytics.avgConfidence}%</p>
              </CardContent>
            </Card>

            <Card className="neon-card border-0 rounded-xl overflow-hidden">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-emerald-400 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs">Avg Time</span>
                </div>
                <p className="text-2xl font-bold text-white">{(analytics.avgExecutionTime / 1000).toFixed(1)}s</p>
              </CardContent>
            </Card>

            <Card className="neon-card border-0 rounded-xl overflow-hidden">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-pink-400 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs">Last 7 Days</span>
                </div>
                <p className="text-2xl font-bold text-white">{analytics.recent7Days}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="neon-card border-0 rounded-xl overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-orbitron" style={{ fontFamily: "var(--font-orbitron)" }}>Research Depth</CardTitle>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Basic", value: analytics.depthCounts.basic },
                        { name: "Medium", value: analytics.depthCounts.medium },
                        { name: "Deep", value: analytics.depthCounts.deep },
                      ]}
                      cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}>
                      {NEON_COLORS.map((color, i) => (
                        <Cell key={i} fill={color} style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
                      ))}
                    </Pie>
                    <Tooltip content={<NeonTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="neon-card border-0 rounded-xl overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm" style={{ fontFamily: "var(--font-orbitron)" }}>Confidence Trend</CardTitle>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.topQueries.slice(0, 8).map((q, i) => ({ name: `R${i + 1}`, confidence: q.confidenceScore }))}>
                    <NeonGrid />
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
                    <Tooltip content={<NeonTooltip />} />
                    <Line type="monotone" dataKey="confidence" stroke="#8b5cf6" strokeWidth={2}
                      dot={{ fill: "#8b5cf6", r: 4 }} style={{ filter: "drop-shadow(0 0 4px #8b5cf6)" }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card className="neon-card border-0 rounded-xl overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm" style={{ fontFamily: "var(--font-orbitron)" }}>Research Activity (12 Months)</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.last12Months}>
                  <defs>
                    <linearGradient id="neonActivity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <NeonGrid />
                  <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} />
                  <YAxis stroke="#9ca3af" fontSize={11} />
                  <Tooltip content={<NeonTooltip />} />
                  <Area type="monotone" dataKey="count" stroke="#8b5cf6" fill="url(#neonActivity)" strokeWidth={2}
                    style={{ filter: "drop-shadow(0 0 4px #8b5cf6)" }} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="neon-card border-0 rounded-xl overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm" style={{ fontFamily: "var(--font-orbitron)" }}>Research by Depth</CardTitle>
              </CardHeader>
              <CardContent className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: "Basic", count: analytics.depthCounts.basic },
                    { name: "Medium", count: analytics.depthCounts.medium },
                    { name: "Deep", count: analytics.depthCounts.deep },
                  ]}>
                    <NeonGrid />
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} />
                    <Tooltip content={<NeonTooltip />} />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]}
                      style={{ filter: "drop-shadow(0 0 4px #8b5cf6)" }} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="neon-card border-0 rounded-xl overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm" style={{ fontFamily: "var(--font-orbitron)" }}>Recent Queries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-48 overflow-auto">
                  {analytics.topQueries.slice(0, 6).map((q, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/5 hover:border-white/20 transition-all">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate font-medium">{q.query}</p>
                        <p className="text-xs text-muted-foreground">{new Date(q.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className={`text-lg font-bold ${q.confidenceScore >= 70 ? "text-emerald-400" : q.confidenceScore >= 50 ? "text-yellow-400" : "text-red-400"}`}>
                        {q.confidenceScore}%
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
