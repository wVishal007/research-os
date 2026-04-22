/**
 * useResearch - Research state management hook
 * 
 * This hook manages all research state in one place.
 * Keeps things simple and straightforward.
 */

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { runResearch } from "@/lib/services/researchService";
import { toast } from "@/components/Toast";

// Simple type for research response
interface ResearchResponse {
  success: boolean;
  output?: any;
  error?: string;
  executionTime?: number;
  state?: any;
  graphData?: any;
}

// Simple type for stream event from API
interface StreamEvent {
  type: string;
  data: any;
}

// Graph node and edge types
interface GraphNode {
  id: string;
  label: string;
  status: string;
  duration?: number;
}

interface GraphEdge {
  source: string;
  target: string;
}

// Map status codes to human messages
const STATUS_MESSAGES: Record<string, string> = {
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
 * Main research hook
 * Returns all state and actions for running research
 */
export function useResearch() {
  const { data: session } = useSession();
  
  // =====================
  // STATE
  // =====================
  
  // User input
  const [query, setQuery] = useState("");
  const [depth, setDepth] = useState<"basic" | "medium" | "deep">("medium");
  const [validationError, setValidationError] = useState<string | null>(null);
  
  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [stageMessage, setStageMessage] = useState("");
  const [stageDetail, setStageDetail] = useState("");
  
  // Results
  const [result, setResult] = useState<ResearchResponse | null>(null);
  const [displayedResult, setDisplayedResult] = useState<ResearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Graph data for visualization
  const [liveGraphData, setLiveGraphData] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({
    nodes: [],
    edges: [],
  });
  
  // Sources count
  const [sourcesCount, setSourcesCount] = useState(0);
  
  // Callback when research completes
  const [onResearchComplete, setOnResearchComplete] = useState<() => void>(() => {});

  // =====================
  // ACTIONS
  // =====================

  /**
   * Set callback to run when research completes
   */
  const handleSetOnResearchComplete = useCallback((callback: () => void) => {
    setOnResearchComplete(() => callback);
  }, []);

  /**
   * Handle events coming from the streaming API
   * This updates UI in real-time as research progresses
   */
  const handleStreamEvent = useCallback((event: StreamEvent) => {
    switch (event.type) {
      // Update stage message (e.g., "Searching...", "Writing report...")
      case "stage": {
        const stageData = event.data;
        setCurrentStatus(stageData.status || "idle");
        setStageMessage(stageData.message || "");
        setStageDetail(stageData.detail || "");
        break;
      }
      
      // Update progress bar
      case "progress": {
        const progressData = event.data;
        setProgress(progressData.progress || 0);
        break;
      }
      
      // Update sources count
      case "sources": {
        const sourcesData = event.data;
        setSourcesCount(sourcesData.count || 0);
        if (sourcesData.detail) setStageDetail(sourcesData.detail);
        break;
      }
      
      // Update graph visualization
      case "graph": {
        setLiveGraphData(event.data);
        break;
      }
      
      // Research completed successfully
      case "complete":
      case "flow_complete": {
        const completeData = event.data;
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
      
      // Error occurred
      case "error": {
        const errorData = event.data;
        setError(errorData.message);
        setCurrentStatus("error");
        setIsLoading(false);
        break;
      }
    }
  }, [onResearchComplete]);

  /**
   * Run the research pipeline
   * This is the main action users trigger
   */
  const runResearchPipeline = useCallback(async () => {
    // Validate input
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
    
    // Reset all states before starting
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
      // Call the research API
      const response = await runResearch(
        { query, depth, useCache: true },
        handleStreamEvent
      );
      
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
   * Clear all results
   */
  const clearResults = useCallback(() => {
    setResult(null);
    setDisplayedResult(null);
    setError(null);
    setProgress(0);
    setLiveGraphData({ nodes: [], edges: [] });
    setSourcesCount(0);
  }, []);

  // =====================
  // RETURN
  // =====================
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