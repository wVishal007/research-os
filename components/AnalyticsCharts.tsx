"use client";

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
  Area,
  AreaChart,
} from "recharts";

interface AnalyticsChartsProps {
  result: {
    confidenceScore: number;
    sources: (string | { title: string; url: string; snippet?: string })[];
    graphData: {
      nodes: Array<{
        id: string;
        label: string;
        status: string;
        duration?: number;
      }>;
      edges: Array<{ source: string; target: string }>;
    };
    executionTime: number;
  };
}

const COLORS = [
  "#8b5cf6",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
];

export default function AnalyticsCharts({ result }: AnalyticsChartsProps) {
  const safeGraphData = result?.graphData || { nodes: [], edges: [] };
  const safeNodes = safeGraphData.nodes || [];
  const safeSources = result?.sources || [];

  const agentDurationData = safeNodes.map((node) => ({
    name: node.label || "Unknown",
    duration: node.duration ? Math.round(node.duration / 100) / 10 : 0,
    status: node.status || "pending",
  }));

  const sourceTypeData = [
    { name: "Academic", value: safeSources.length * 0.4, color: "#8b5cf6" },
    { name: "Web", value: safeSources.length * 0.35, color: "#3b82f6" },
    { name: "Books", value: safeSources.length * 0.15, color: "#10b981" },
    { name: "Other", value: safeSources.length * 0.1, color: "#f59e0b" },
  ].filter((d) => d.value > 0);

  const confidence = result?.confidenceScore ?? 0;

  const confidenceData = [
    {
      name: "Confidence",
      score: confidence,
      fill:
        confidence >= 80 ? "#10b981" : confidence >= 60 ? "#f59e0b" : "#ef4444",
    },
  ];

  const getNodeStatus = (nodeId: string) =>
    safeNodes.find((n) => n.id === nodeId)?.status === "complete";

  const progressData = [
    { phase: "Planning", progress: getNodeStatus("planner") ? 100 : 0 },
    { phase: "Research", progress: getNodeStatus("researcher") ? 100 : 0 },
    { phase: "Validation", progress: getNodeStatus("fact-checker") ? 100 : 0 },
    { phase: "Synthesis", progress: getNodeStatus("synthesis") ? 100 : 0 },
    { phase: "Report", progress: getNodeStatus("report") ? 100 : 0 },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">
          Agent Execution Time
        </h4>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={agentDurationData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" stroke="#94a3b8" fontSize={12} />
              <YAxis
                dataKey="name"
                type="category"
                stroke="#94a3b8"
                fontSize={12}
                width={80}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "#fff" }}
              />
              <Bar dataKey="duration" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">
          Source Distribution
        </h4>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={sourceTypeData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {sourceTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">
          Confidence Score
        </h4>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={confidenceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke={
                  confidence >= 80
                    ? "#10b981"
                    : confidence >= 60
                      ? "#f59e0b"
                      : "#ef4444"
                }
                fill={
                  confidence >= 80
                    ? "#10b981"
                    : confidence >= 60
                      ? "#f59e0b"
                      : "#ef4444"
                }
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">
          Phase Completion
        </h4>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="phase" stroke="#94a3b8" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="progress"
                stroke="#8b5cf6"
                strokeWidth={3}
                dot={{ fill: "#8b5cf6", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
