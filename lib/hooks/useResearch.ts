/**
 * useResearch - Research hook that uses Zustand store
 * Now uses researchStore as single source of truth
 */
import { useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { runResearch } from "@/lib/services/researchService";
import { toast } from "@/components/Toast";
import { useResearchStore } from "@/lib/stores/researchStore";
import { ResearchResponse } from "@/types/api";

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
 * Now delegates state management to Zustand store
 */
export function useResearch() {
  const { data: session } = useSession();

  // Use Zustand store as single source of truth
  const {
    query, depth, validationError,
    isLoading, currentStatus, progress, stageMessage, stageDetail,
    result, displayedResult, error,
    liveGraphData, sourcesCount,
    abortController,
    setQuery, setDepth, setValidationError,
    setIsLoading, setAbortController, abortResearch,
    setCurrentStatus, setProgress, setStageMessage, setStageDetail,
    setResult, setDisplayedResult, setError,
    setLiveGraphData, setSourcesCount,
    resetResearch, clearResults,
  } = useResearchStore();

  // Track if research is already running to prevent race conditions
  const isRunningRef = useRef(false);

  /**
   * Handle events coming from the streaming API
   */
  const handleStreamEvent = useCallback((event: { type: string; data: unknown }) => {
    switch (event.type) {
      case "stage": {
        const stageData = event.data as { status?: string; message?: string; detail?: string };
        setCurrentStatus((stageData.status as any) || "idle");
        setStageMessage(stageData.message || "");
        setStageDetail(stageData.detail || "");
        break;
      }
      case "progress": {
        const progressData = event.data as { progress?: number };
        setProgress(progressData.progress || 0);
        break;
      }
      case "sources": {
        const sourcesData = event.data as { count?: number; detail?: string };
        setSourcesCount(sourcesData.count || 0);
        if (sourcesData.detail) setStageDetail(sourcesData.detail);
        break;
      }
      case "graph": {
        setLiveGraphData(event.data as { nodes: any[]; edges: any[] });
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
        } else {
          setError(completeData.error || "Research failed");
          setCurrentStatus("error");
        }
        setIsLoading(false);
        setAbortController(null);
        isRunningRef.current = false;
        break;
      }
      case "error": {
        const errorData = event.data as { message?: string };
        setError(errorData.message || "An error occurred");
        setCurrentStatus("error");
        setIsLoading(false);
        setAbortController(null);
        isRunningRef.current = false;
        break;
      }
    }
  }, [setCurrentStatus, setStageMessage, setStageDetail, setProgress, setSourcesCount, setLiveGraphData, setResult, setDisplayedResult, setError, setIsLoading, setAbortController]);

  /**
   * Run the research pipeline with race condition protection
   */
  const runResearchPipeline = useCallback(async () => {
    // Prevent double-clicks
    if (isRunningRef.current) return;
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

    // Set running flag and create abort controller
    isRunningRef.current = true;
    const controller = new AbortController();
    setAbortController(controller);

    // Reset states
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
      const response = await runResearch(
        { query, depth, useCache: true },
        handleStreamEvent,
        controller.signal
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
      if (err instanceof Error && err.name === "AbortError") {
        setError("Research cancelled");
      } else {
        setError(err instanceof Error ? err.message : "An error occurred");
      }
      setCurrentStatus("error");
    } finally {
      setIsLoading(false);
      setAbortController(null);
      isRunningRef.current = false;
    }
  }, [query, depth, session, handleStreamEvent, setValidationError, setIsLoading, setError, setResult, setDisplayedResult, setCurrentStatus, setProgress, setSourcesCount, setStageMessage, setStageDetail, setLiveGraphData, setAbortController]);

  return {
    // State from store
    query, depth, validationError,
    isLoading, currentStatus, progress, stageMessage, stageDetail,
    result, displayedResult, error,
    liveGraphData, sourcesCount,

    // Actions
    setQuery, setDepth, setValidationError,
    runResearchPipeline, clearResults, resetResearch,
    abortResearch,
    setDisplayedResult, setResult,
  };
}