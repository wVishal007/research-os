/**
 * useResearch - Research state management hook
 * Centralizes all research state logic
 */

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  runResearch,
  type ResearchRequest,
  type ResearchResponse,
  type StreamEvent,
  type GraphNode,
  type GraphEdge,
} from "@/lib/services/researchService";
import { toast } from "@/components/Toast";

interface UseResearchState {
  // Query state
  query: string;
  depth: "basic" | "medium" | "deep";
  
  // Loading state
  isLoading: boolean;
  currentStatus: string;
  progress: number;
  stageMessage: string;
  stageDetail: string;
  
  // Result state
  result: ResearchResponse | null;
  displayedResult: ResearchResponse | null;
  error: string | null;
  
  // Graph state
  liveGraphData: { nodes: GraphNode[]; edges: GraphEdge[] };
  
  // Sources state
  sourcesCount: number;
  
  // Validation
  validationError: string | null;
  
  // Callback for research completion
  onResearchComplete?: () => void;
}

interface UseResearchActions {
  setQuery: (query: string) => void;
  setDepth: (depth: "basic" | "medium" | "deep") => void;
  setValidationError: (error: string | null) => void;
  runResearchPipeline: () => Promise<void>;
  clearResults: () => void;
  setDisplayedResult: (result: ResearchResponse | null) => void;
  setResult: (result: ResearchResponse | null) => void;
  setOnResearchComplete: (callback: () => void) => void;
}

export type UseResearch = UseResearchState & UseResearchActions;

const STATUS_MAPPING: Record<string, string> = {
  idle: "Initializing...",
  planning: "Planning research strategy...",
  researching: "Searching and gathering information...",
  fact_checking: "Validating facts and claims...",
  analyzing_contradictions: "Analyzing potential contradictions...",
  reflecting: "Reflecting on findings...",
  synthesizing: "Synthesizing insights...",
  generating_report: "Writing comprehensive report...",
  validating: "Validating output structure...",
  checking_plagiarism: "Checking for originality...",
  rewriting: "Rewriting for clarity...",
  computing_trust_score: "Computing trust score...",
  formatting_output: "Formatting final output...",
  debate_mode: "Running debate analysis...",
  complete: "Research complete!",
  error: "An error occurred",
};

/**
 * Main research hook - manages all research state and actions
 */
export function useResearch(): UseResearch {
  const { data: session } = useSession();
  
  // Query state
  const [query, setQuery] = useState("");
  const [depth, setDepth] = useState<"basic" | "medium" | "deep">("medium");
  const [validationError, setValidationError] = useState<string | null>(null);
  
  // Loading state
  const [isLoading, setIsLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [stageMessage, setStageMessage] = useState("");
  const [stageDetail, setStageDetail] = useState("");
  
  // Result state
  const [result, setResult] = useState<ResearchResponse | null>(null);
  const [displayedResult, setDisplayedResult] = useState<ResearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Graph state
  const [liveGraphData, setLiveGraphData] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({
    nodes: [],
    edges: [],
  });
  
  // Sources state
  const [sourcesCount, setSourcesCount] = useState(0);
  
  // Completion callback
  const [onResearchComplete, setOnResearchComplete] = useState<() => void>(() => {});
  
  /**
   * Set callback to run when research completes
   */
  const handleSetOnResearchComplete = useCallback((callback: () => void) => {
    setOnResearchComplete(() => callback);
  }, []);
  
  /**
   * Handle incoming stream events
   */
  const handleStreamEvent = useCallback((event: StreamEvent) => {
    switch (event.type) {
      case "stage": {
        const stageData = event.data as { status: string; message: string; detail?: string };
        setCurrentStatus(stageData.status);
        setStageMessage(stageData.message || "");
        setStageDetail(stageData.detail || "");
        break;
      }
      
      case "progress": {
        const progressData = event.data as { progress: number };
        setProgress(progressData.progress);
        break;
      }
      
      case "sources": {
        const sourcesData = event.data as { count: number; detail?: string };
        setSourcesCount(sourcesData.count);
        if (sourcesData.detail) setStageDetail(sourcesData.detail);
        break;
      }
      
      case "graph": {
        setLiveGraphData(event.data as { nodes: GraphNode[]; edges: GraphEdge[] });
        break;
      }
      
      case "complete":
      case "flow_complete": {
        const completeData = event.data as ResearchResponse;
        if (completeData.success) {
          setResult(completeData);
          setDisplayedResult(completeData);
          setCurrentStatus("complete");
          setProgress(100);
          onResearchComplete();
        } else {
          setError(completeData.error || "Research failed");
          setCurrentStatus("error");
        }
        setIsLoading(false);
        break;
      }
      
      case "error": {
        const errorData = event.data as { message: string };
        setError(errorData.message);
        setCurrentStatus("error");
        setIsLoading(false);
        break;
      }
    }
  }, []);
  
  /**
   * Run the research pipeline
   */
  const runResearchPipeline = useCallback(async () => {
    // Validation
    if (!query.trim()) {
      setValidationError("Please enter a research query");
      return;
    }
    if (query.length < 5) {
      setValidationError("Query must be at least 5 characters");
      return;
    }
    if (!session) {
      toast({ title: "Please sign in", description: "You need to be signed in to run research", variant: "warning" });
      return;
    }
    
    // Reset state
    setValidationError(null);
    setIsLoading(true);
    setError(null);
    setResult(null);
    setDisplayedResult(null);
    setCurrentStatus("planning");
    setProgress(5);
    setSourcesCount(0);
    setStageMessage("");
    setStageDetail("");
    setLiveGraphData({ nodes: [], edges: [] });
    
    try {
      const request: ResearchRequest = { query, depth, useCache: true };
      const response = await runResearch(request, handleStreamEvent);
      
      if (response.success) {
        setResult(response);
        setDisplayedResult(response);
        setCurrentStatus("complete");
        setProgress(100);
      } else {
        setError(response.error || "Research failed");
        setCurrentStatus("error");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setCurrentStatus("error");
    } finally {
      setIsLoading(false);
    }
  }, [query, depth, session, handleStreamEvent]);
  
  /**
   * Clear results
   */
  const clearResults = useCallback(() => {
    setResult(null);
    setDisplayedResult(null);
    setError(null);
    setProgress(0);
    setLiveGraphData({ nodes: [], edges: [] });
    setSourcesCount(0);
  }, []);
  
  return {
    // State
    query,
    depth,
    isLoading,
    currentStatus,
    progress,
    stageMessage,
    stageDetail,
    result,
    displayedResult,
    error,
    liveGraphData,
    sourcesCount,
    validationError,
    
    // Actions
    setQuery,
    setDepth,
    setValidationError,
    runResearchPipeline,
    clearResults,
    setDisplayedResult,
    setResult,
    setOnResearchComplete: handleSetOnResearchComplete,
  };
}