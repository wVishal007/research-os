"use client";

import { TrendingUp, FileText, Shield, Clock, Calendar } from "lucide-react";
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

const CHART_COLORS = ["#3b82f6", "#8b5cf6", "#a855f7"];

export function AnalyticsDialog({ open, onOpenChange, analytics }: AnalyticsDialogProps) {
  if (!analytics) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Analytics Dashboard
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-8 text-muted-foreground">
            <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Loading analytics...</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Analytics Dashboard
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-violet-500/20 to-violet-600/10 border-violet-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-violet-400 mb-1">
                  <FileText className="w-4 h-4" />
                  <span className="text-xs">Total Research</span>
                </div>
                <p className="text-3xl font-bold text-white">{analytics.totalResearch}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border-blue-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-blue-400 mb-1">
                  <Shield className="w-4 h-4" />
                  <span className="text-xs">Avg Confidence</span>
                </div>
                <p className="text-3xl font-bold text-white">{analytics.avgConfidence}%</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/10 border-cyan-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-cyan-400 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs">Avg Time</span>
                </div>
                <p className="text-3xl font-bold text-white">{(analytics.avgExecutionTime / 1000).toFixed(1)}s</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500/20 to-green-600/10 border-green-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-green-400 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs">Last 7 Days</span>
                </div>
                <p className="text-3xl font-bold text-white">{analytics.recent7Days}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Research Depth Distribution</CardTitle>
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
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {CHART_COLORS.map((color, i) => (
                        <Cell key={i} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }}
                      itemStyle={{ color: "#f3f4f6" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-white/5 border-white/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Confidence Score Trend</CardTitle>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.topQueries.slice(0, 8).map((q, i) => ({ name: `R${i + 1}`, confidence: q.confidenceScore }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }}
                      itemStyle={{ color: "#f3f4f6" }}
                    />
                    <Line type="monotone" dataKey="confidence" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: "#8b5cf6", r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-white/5 border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Research Activity (Last 12 Months)</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.last12Months}>
                  <defs>
                    <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} />
                  <YAxis stroke="#9ca3af" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }}
                    itemStyle={{ color: "#f3f4f6" }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorActivity)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Research by Depth</CardTitle>
              </CardHeader>
              <CardContent className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: "Basic", count: analytics.depthCounts.basic },
                    { name: "Medium", count: analytics.depthCounts.medium },
                    { name: "Deep", count: analytics.depthCounts.deep },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }}
                      itemStyle={{ color: "#f3f4f6" }}
                    />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-white/5 border-white/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Recent Research Queries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-48 overflow-auto">
                  {analytics.topQueries.slice(0, 6).map((q, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate font-medium">{q.query}</p>
                        <p className="text-xs text-muted-foreground">{new Date(q.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className={`text-lg font-bold ${q.confidenceScore >= 70 ? "text-green-400" : q.confidenceScore >= 50 ? "text-yellow-400" : "text-red-400"}`}>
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