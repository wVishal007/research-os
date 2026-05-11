"use client";

import { Button } from "@/components/ui/button";
import AgentGraph from "@/components/AgentGraph";
import { GraphNode, GraphEdge } from "@/lib/types/dashboard";
import { Eye, RefreshCw } from "lucide-react";

export interface GraphSectionProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  isLoading: boolean;
}

export function GraphSection({ nodes, edges, isLoading }: GraphSectionProps) {
  return (
    <div className="glass-card border-white/5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-sm md:text-base">
            <Eye className="w-4 h-4 md:w-5 md:h-5 text-violet-500" />
            Agent Flow
          </div>
          <p className="text-xs text-muted-foreground">
            Real-time multi-agent orchestration
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
          <RefreshCw className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
          <span className="hidden sm:inline">New Research</span>
        </Button>
      </div>
      <div className="mt-4 h-[200px] md:h-[300px] bg-white/5 rounded-lg overflow-hidden">
        <AgentGraph nodes={nodes} edges={edges} />
      </div>
    </div>
  );
}