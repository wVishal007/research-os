"use client";

import { useMemo, useEffect } from "react";
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  Handle,
  Position,
} from "reactflow";
import "reactflow/dist/style.css";

interface GraphNode {
  id: string;
  label: string;
  status: "pending" | "active" | "complete" | "error" | "skipped";
  duration?: number;
}

interface GraphEdge {
  source: string;
  target: string;
}

interface AgentGraphProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

const nodeColors = {
  pending: {
    bg: "dark:bg-slate-500/20 bg-slate-200/50",
    border: "dark:border-slate-500/50 border-slate-300",
    text: "dark:text-slate-400 text-slate-600",
  },
  active: {
    bg: "dark:bg-violet-500/20 bg-violet-200/50",
    border: "dark:border-violet-500 border-violet-400",
    text: "dark:text-violet-400 text-violet-600",
  },
  complete: {
    bg: "dark:bg-green-500/20 bg-green-200/50",
    border: "dark:border-green-500 border-green-400",
    text: "dark:text-green-400 text-green-600",
  },
  skipped: {
    bg: "dark:bg-yellow-500/20 bg-yellow-200/50",
    border: "dark:border-yellow-500/50 border-yellow-400",
    text: "dark:text-yellow-400 text-yellow-600",
  },
  error: {
    bg: "dark:bg-red-500/20 bg-red-200/50",
    border: "dark:border-red-500 border-red-400",
    text: "dark:text-red-400 text-red-600",
  },
};

function CustomNode({
  data,
}: {
  data: { label: string; status: string; duration?: number };
}) {
  const colors =
    nodeColors[data.status as keyof typeof nodeColors] || nodeColors.pending;

  return (
    <div
      className={`px-4 py-3 rounded-xl border-2 ${colors.bg} ${colors.border} transition-all duration-300`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-white/50 !w-2 !h-2"
      />
      <div className="flex items-center gap-2">
        <div
          className={`w-2 h-2 rounded-full ${data.status === "active" ? "bg-violet-500 animate-pulse" : data.status === "complete" ? "bg-green-500" : data.status === "error" ? "bg-red-500" : data.status === "skipped" ? "bg-yellow-500" : "bg-slate-500"}`}
        />
        <span className={`font-medium ${colors.text}`}>{data.label}</span>
      </div>
      {data.duration && (
        <div className="text-xs text-muted-foreground mt-1">
          {(data.duration / 1000).toFixed(1)}s
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-white/50 !w-2 !h-2"
      />
    </div>
  );
}

const nodeTypes = {
  custom: CustomNode,
};

export default function AgentGraph({ nodes, edges }: AgentGraphProps) {
  const safeNodes = useMemo(() => nodes || [], [nodes]);
  const safeEdges = useMemo(() => edges || [], [edges]);

  const initialNodes = useMemo(() => {
    if (safeNodes.length === 0) {
      return [
        {
          id: "placeholder",
          type: "custom",
          position: { x: 250, y: 100 },
          data: {
            label: "No data",
            status: "pending" as const,
            duration: undefined,
          },
        },
      ];
    }
    return safeNodes.map((node, index) => ({
      id: node.id,
      type: "custom",
      position: {
        x: 150 + (index % 4) * 200,
        y: 50 + Math.floor(index / 4) * 100,
      },
      data: {
        label: node.label || "Unknown",
        status: node.status || "pending",
        duration: node.duration,
      },
    }));
  }, [safeNodes]);

  const initialEdges = useMemo(() => {
    if (safeEdges.length === 0) return [];
    return safeEdges.map((edge, index) => ({
      id: `edge-${index}`,
      source: edge.source || "",
      target: edge.target || "",
      type: "smoothstep",
      animated:
        safeNodes.find((n) => n.id === edge.source)?.status === "active",
      style: { stroke: "#8b5cf6", strokeWidth: 2 },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: "#8b5cf6",
      },
    }));
  }, [safeEdges, safeNodes]);

  const [flowNodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [flowEdges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-left"
         className="dark:bg-slate-950/50 bg-slate-100/50"
      >
        <Background color="var(--border)" gap={20} />
        <Controls className="!bg-slate-900 !border-slate-700 !shadow-xl [&>button]:!bg-slate-800 [&>button]:!border-slate-700 [&>button:hover]:!bg-slate-700" />
      </ReactFlow>
    </div>
  );
}
