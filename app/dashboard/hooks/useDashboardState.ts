"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import type { ResearchDepth, ResearchOutput, AgentStatus, GraphNode, GraphEdge, StreamEvent } from "@/lib/types/research";
import type { ResearchTemplate } from "@/lib/templates";
import { applyTemplateToQuery } from "@/lib/templates";

export interface StageEntry {
  status: string;
  message: string;
  detail?: string;
  timestamp: number;
}

export interface UseDashboardState {
  query: string;
  setQuery: (q: string) => void;
  depth: ResearchDepth;
  setDepth: (d: ResearchDepth) => void;
  isLoading: boolean;
  currentStatus: AgentStatus;
  progress: number;
  result: ResearchOutput | null;
  displayedResult: ResearchOutput | null;
  error: string | null;
  sourcesCount: number;
  stageMessage: string;
  stageDetail: string;
  stageHistory: StageEntry[];
  liveGraphData: { nodes: GraphNode[]; edges: GraphEdge[] };
  testMode: boolean;
  setTestMode: (b: boolean) => void;
  validationError: string | null;
  activeTemplate: ResearchTemplate | null;
  handleStartResearch: (template?: ResearchTemplate | null) => Promise<void>;
  submitFollowUp: (parentId: string, followUpQuery: string, followUpDepth: ResearchDepth) => Promise<void>;
  loadHistory: () => Promise<void>;
  loadSavedQueries: () => Promise<void>;
  loadAnalytics: () => Promise<void>;
  handleLoadHistory: (id: string) => Promise<void>;
  resetResearch: () => void;
  history: any[];
  savedQueries: any[];
}

export function useDashboardState(): UseDashboardState {
  const [query, setQuery] = useState("");
  const [depth, setDepth] = useState<ResearchDepth>("medium");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<AgentStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ResearchOutput | null>(null);
  const [displayedResult, setDisplayedResult] = useState<ResearchOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sourcesCount, setSourcesCount] = useState(0);
  const [stageMessage, setStageMessage] = useState("");
  const [stageDetail, setStageDetail] = useState("");
  const [liveGraphData, setLiveGraphData] = useState({ nodes: [] as GraphNode[], edges: [] as GraphEdge[] });
  const [testMode, setTestMode] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [savedQueries, setSavedQueries] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [stageHistory, setStageHistory] = useState<StageEntry[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<ResearchTemplate | null>(null);
  const [parentResearchId, setParentResearchId] = useState<string | null>(null);

  const handleStartResearch = useCallback(async (template?: ResearchTemplate | null) => {
    if (!query.trim()) { setValidationError("Please enter a research query"); return; }
    if (query.length < 5) { setValidationError("Query must be at least 5 characters"); return; }

    const effectiveTemplate = template || activeTemplate;
    const effectiveQuery = effectiveTemplate ? applyTemplateToQuery(effectiveTemplate, query) : query;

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
    setStageHistory([]);
    if (template) setActiveTemplate(template);

    // Build request body
    const requestBody: Record<string, any> = { query: effectiveQuery, depth, useCache: !testMode };
    if (parentResearchId) {
      requestBody.parentQueryId = parentResearchId;
      setParentResearchId(null);
    }

    try {
      const response = await fetch("/api/research/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      if (!response.headers.get("content-type")?.includes("text/event-stream")) {
        throw new Error("Expected SSE stream but got different content type");
      }
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const event = JSON.parse(line.slice(6)) as StreamEvent;

              switch (event.type) {
                case "stage": {
                  const d = event.data as any;
                  setCurrentStatus(d.status);
                  setStageMessage(d.message || "");
                  setStageDetail(d.detail || "");
                  setStageHistory((prev) => [
                    ...prev,
                    {
                      status: d.status,
                      message: d.message || "",
                      detail: d.detail,
                      timestamp: Date.now(),
                    },
                  ]);
                  break;
                }
                case "progress":
                  setProgress((event.data as any).progress);
                  break;
                case "sources":
                  setSourcesCount((event.data as any).count);
                  break;
                case "graph":
                  setLiveGraphData(event.data as any);
                  break;
                case "complete": {
                  const data = event.data as any;
                  if (data?.report) {
                    setResult(data as ResearchOutput);
                    setDisplayedResult(data as ResearchOutput);
                    setCurrentStatus("complete");
                    setProgress(100);
                  } else {
                    setError(data?.error || "Research failed");
                    setCurrentStatus("error");
                  }
                  setIsLoading(false);
                  break;
                }
                case "error":
                  setError((event.data as any).message);
                  setCurrentStatus("error");
                  setIsLoading(false);
                  break;
              }
            } catch (e) { console.error("Parse error:", e); }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setCurrentStatus("error");
    } finally {
      setIsLoading(false);
    }
  }, [query, depth, testMode, activeTemplate, parentResearchId]);

  const submitFollowUp = useCallback(async (parentId: string, followUpQuery: string, followUpDepth: ResearchDepth) => {
    if (!followUpQuery.trim()) { setValidationError("Please enter a follow-up query"); return; }
    if (followUpQuery.length < 5) { setValidationError("Query must be at least 5 characters"); return; }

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
    setStageHistory([]);
    setQuery(followUpQuery);
    setDepth(followUpDepth);

    try {
      const response = await fetch("/api/research/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: followUpQuery,
          depth: followUpDepth,
          useCache: !testMode,
          parentQueryId: parentId,
        }),
      });

      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      if (!response.headers.get("content-type")?.includes("text/event-stream")) {
        throw new Error("Expected SSE stream but got different content type");
      }
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const event = JSON.parse(line.slice(6)) as StreamEvent;

              switch (event.type) {
                case "stage": {
                  const d = event.data as any;
                  setCurrentStatus(d.status);
                  setStageMessage(d.message || "");
                  setStageDetail(d.detail || "");
                  setStageHistory((prev) => [
                    ...prev,
                    { status: d.status, message: d.message || "", detail: d.detail, timestamp: Date.now() },
                  ]);
                  break;
                }
                case "progress":
                  setProgress((event.data as any).progress);
                  break;
                case "sources":
                  setSourcesCount((event.data as any).count);
                  break;
                case "graph":
                  setLiveGraphData(event.data as any);
                  break;
                case "complete": {
                  const data = event.data as any;
                  if (data?.report) {
                    setResult(data as ResearchOutput);
                    setDisplayedResult(data as ResearchOutput);
                    setCurrentStatus("complete");
                    setProgress(100);
                  } else {
                    setError(data?.error || "Research failed");
                    setCurrentStatus("error");
                  }
                  setIsLoading(false);
                  break;
                }
                case "error":
                  setError((event.data as any).message);
                  setCurrentStatus("error");
                  setIsLoading(false);
                  break;
              }
            } catch (e) { console.error("Parse error:", e); }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setCurrentStatus("error");
    } finally {
      setIsLoading(false);
    }
  }, [testMode]);

  const resetResearch = useCallback(() => {
    setQuery("");
    setResult(null);
    setDisplayedResult(null);
    setIsLoading(false);
    setCurrentStatus("idle");
    setProgress(0);
    setError(null);
    setValidationError(null);
    setSourcesCount(0);
    setStageMessage("");
    setStageDetail("");
    setStageHistory([]);
    setLiveGraphData({ nodes: [], edges: [] });
    setActiveTemplate(null);
  }, []);

  const handleLoadHistory = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/research/history?id=${id}`);
      const data = await response.json();
      console.log("[Dashboard] History API response:", data);

      if (data.success && data.research) {
        const raw = data.research;

        // Check if already in canonical format
        if (raw.report && raw.sources) {
          const resultData: ResearchOutput = {
            id: raw._id || raw.id,
            report: raw.report,
            dissertation: raw.dissertation ?? null,
            synopsis: raw.synopsis ?? null,
            progressReports: raw.progressReports ?? null,
            debate: raw.debate ?? {
              pro: [], con: [],
              judge: { verdict: "", reasoning: "", winner: "neutral", score: { pro: 0, con: 0 }, keyInsights: [], confidence: 0 },
              balancedConclusion: "",
            },
            sources: Array.isArray(raw.sources) ? raw.sources.map((s: any) =>
              typeof s === "string" ? { title: s, url: s, snippet: "" } : s
            ) : [],
            graphData: raw.graphData || { nodes: [], edges: [] },
            confidenceScore: raw.confidenceScore ?? 0,
            trustScore: raw.trustScore ?? 0,
            plagiarismScore: raw.plagiarismScore ?? 0,
            sourceReliability: raw.sourceReliability ?? 0,
            contradictionCount: raw.contradictionCount ?? 0,
            executionTime: raw.executionTime ?? 0,
          };
          setResult(resultData);
          setDisplayedResult(resultData);
          setQuery(raw.query || "");
          setCurrentStatus("complete");
          setProgress(100);
          return;
        }

        // Legacy format — normalize it
        console.log("[Dashboard] Legacy format detected, normalizing...");
        const rawData = {
          query: raw.query,
          depth: raw.depth,
          reportResult: raw.reportResult,
          dissertationResult: raw.dissertationResult,
          synopsisResult: raw.synopsisResult,
          progressReports: raw.progressReports,
          debateResult: raw.debateResult,
          researchResult: raw.researchResult,
          factCheckResult: raw.factCheckResult,
          contradictionResult: raw.contradictionResult,
          executionTime: raw.executionTime,
          graphData: raw.graphData,
          trustScore: raw.trustScore,
          sourceReliability: raw.sourceReliability,
          plagiarismScore: raw.plagiarismScore,
          contradictionCount: raw.contradictionCount,
        };

        const normalized = await import("@/lib/normalizer/normalizeResearch").then((m) =>
          m.normalizeResearch(rawData),
        );
        setResult(normalized);
        setDisplayedResult(normalized);
        setQuery(normalized.query || raw.query || "");
        setCurrentStatus("complete");
        setProgress(100);
      }
    } catch (err) {
      console.error("[Dashboard] Load history error:", err);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const response = await fetch("/api/research/history?limit=50");
      const data = await response.json();
      if (data.success) setHistory(data.results || []);
    } catch (err) { console.error("Load history error:", err); }
  }, []);

  const loadSavedQueries = useCallback(async () => {
    try {
      const response = await fetch("/api/research/queries");
      const data = await response.json();
      if (data.success) setSavedQueries(data.queries || []);
    } catch (err) { console.error("Load queries error:", err); }
  }, []);

  const loadAnalytics = useCallback(async () => {
    try {
      const response = await fetch("/api/research/analytics");
      const data = await response.json();
      if (data.success) setAnalytics(data.stats);
    } catch (err) { console.error("Load analytics error:", err); }
  }, []);

  return {
    query, setQuery,
    depth, setDepth,
    isLoading, currentStatus, progress,
    result, displayedResult, error,
    sourcesCount, stageMessage, stageDetail,
    stageHistory,
    liveGraphData, testMode, setTestMode,
    validationError, activeTemplate, handleStartResearch, submitFollowUp,
    loadHistory, loadSavedQueries, loadAnalytics,
    handleLoadHistory,
    resetResearch,
    history, savedQueries
  };
}
