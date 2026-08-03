"use client";

import { Button } from "@/components/ui/button";
import AgentGraph from "@/components/AgentGraph";
import { GraphNode, GraphEdge } from "@/lib/types/dashboard";
import { Eye, RefreshCw } from "lucide-react";

export interface GraphSectionProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  isLoading: boolean;
  onNewResearch?: () => void;
}

export function GraphSection({ nodes, edges, isLoading, onNewResearch }: GraphSectionProps) {
  return (
    <div className="neon-card rounded-xl p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-sm md:text-base" style={{ fontFamily: "var(--font-orbitron)" }}>
            <Eye className="w-4 h-4 md:w-5 md:h-5 text-cyan-400" />
            <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent font-semibold">
              Agent Flow
            </span>
          </div>
          <p className="text-xs text-muted-foreground">Real-time multi-agent orchestration</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => onNewResearch?.()} className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10">
          <RefreshCw className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
          <span className="hidden sm:inline">New Research</span>
        </Button>
      </div>
      <div className="mt-4 min-h-[200px] md:min-h-[300px] bg-black/40 rounded-lg border border-white/5 overflow-x-auto">
        <div className="min-w-[400px] h-[200px] md:h-[300px]">
          <AgentGraph nodes={nodes} edges={edges} />
        </div>
      </div>
    </div>
  );
}
