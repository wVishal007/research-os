"use client";

import {
  Users,
  Database,
  Clock,
  Target,
  TrendingUp,
  UserPlus,
  Layers,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AdminStats } from "@/lib/admin/types";
import { useAdminFetch } from "./hooks/useAdminFetch";
import { StatCard } from "./components/StatCard";
import { StatGridSkeleton } from "./components/AdminSkeleton";

const DEPTH_COLORS = ["#00f5ff", "#8b5cf6", "#ff00ff"];

export default function AdminOverviewPage() {
  const { data, loading, error } = useAdminFetch<AdminStats>("/api/admin/stats");

  if (error) {
    return (
      <div className="flex items-center gap-2 text-red-400 text-sm rounded-lg border border-red-500/20 bg-red-500/5 p-4">
        <AlertCircle className="w-4 h-4" />
        {error}
      </div>
    );
  }

  const stats = data;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
          Overview
        </h2>
        <p className="text-sm text-muted-foreground">Platform-wide statistics and trends.</p>
      </div>

      {loading ? (
        <StatGridSkeleton count={8} />
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Total Users" value={stats.totalUsers} sub={`${stats.newUsersLast30Days} new in 30 days`} />
          <StatCard icon={ShieldCheck} label="Verified Users" value={stats.verifiedUsers} sub={`${stats.unverifiedUsers} unverified`} accent="text-green-500" />
          <StatCard icon={UserPlus} label="New Users (7d)" value={stats.newUsersLast7Days} accent="text-cyan-500" />
          <StatCard icon={Database} label="Research Runs" value={stats.totalResearch} sub={`${stats.researchLast30Days} in 30 days`} accent="text-blue-500" />
          <StatCard icon={TrendingUp} label="Research (7d)" value={stats.researchLast7Days} accent="text-pink-500" />
          <StatCard icon={Target} label="Avg Confidence" value={`${stats.avgConfidence}%`} accent="text-emerald-500" />
          <StatCard icon={Clock} label="Avg Execution" value={`${stats.avgExecutionTime}s`} accent="text-amber-500" />
          <StatCard icon={Layers} label="Total Sources" value={stats.totalSources} accent="text-violet-500" />
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Research &amp; Users per Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              {loading || !stats ? (
                <div className="h-full rounded-lg bg-muted animate-pulse" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.researchPerMonth.map((r, i) => ({
                    month: r.month,
                    Research: r.count,
                    Users: stats.usersPerMonth[i]?.count ?? 0,
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="month" fontSize={11} stroke="var(--muted-foreground)" />
                    <YAxis allowDecimals={false} fontSize={11} stroke="var(--muted-foreground)" />
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                    <Legend />
                    <Bar dataKey="Research" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Users" fill="#00f5ff" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Depth Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              {loading || !stats ? (
                <div className="h-full rounded-lg bg-muted animate-pulse" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Basic", value: stats.depthCounts.basic },
                        { name: "Medium", value: stats.depthCounts.medium },
                        { name: "Deep", value: stats.depthCounts.deep },
                      ]}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {DEPTH_COLORS.map((color) => (
                        <Cell key={color} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top Queries</CardTitle>
        </CardHeader>
        <CardContent>
          {loading || !stats ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-5 rounded bg-muted animate-pulse" />
              ))}
            </div>
          ) : stats.topQueries.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No research has been run yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.topQueries.map((q) => (
                <li key={q.query} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate min-w-0">{q.query}</span>
                  <Badge variant="info" className="shrink-0">{q.count}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
