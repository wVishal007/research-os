"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { ResearchDepth, AgentStatus, GraphNode, GraphEdge, ResearchResult, toResearchResult } from "@/lib/types/dashboard";
import { normalizeResearch } from "@/lib/normalizer/normalizeResearch";
import type { ResearchOutput } from "@/lib/types/schema";

export interface UseDashboardState {
  query: string;
  setQuery: (q: string) => void;
  depth: ResearchDepth;
  setDepth: (d: ResearchDepth) => void;
  isLoading: boolean;
  currentStatus: AgentStatus;
  progress: number;
  result: ResearchResult | null;
  displayedResult: ResearchResult | null;
  error: string | null;
  sourcesCount: number;
  stageMessage: string;
  stageDetail: string;
  liveGraphData: { nodes: GraphNode[]; edges: GraphEdge[] };
  testMode: boolean;
  setTestMode: (b: boolean) => void;
  validationError: string | null;
  handleStartResearch: () => Promise<void>;
  loadHistory: () => Promise<void>;
  loadSavedQueries: () => Promise<void>;
  loadAnalytics: () => Promise<void>;
  handleLoadHistory: (id: string) => Promise<void>;
  history: any[];
  savedQueries: any[];
}

export function useDashboardState(): UseDashboardState {
  const [query, setQuery] = useState("");
  const [depth, setDepth] = useState<ResearchDepth>("medium");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<AgentStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [displayedResult, setDisplayedResult] = useState<ResearchResult | null>(null);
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

  const handleStartResearch = useCallback(async () => {
    if (!query.trim()) { setValidationError("Please enter a research query"); return; }
    if (query.length < 5) { setValidationError("Query must be at least 5 characters"); return; }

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
      const response = await fetch("/api/research/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, depth, useCache: !testMode }),
      });

      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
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
              const event = JSON.parse(line.slice(6));

              switch (event.type) {
                case "stage":
                  setCurrentStatus(event.data.status);
                  setStageMessage(event.data.message || "");
                  setStageDetail(event.data.detail || "");
                  break;
                case "progress":
                  setProgress(event.data.progress);
                  break;
                case "sources":
                  setSourcesCount(event.data.count);
                  break;
                case "graph":
                  setLiveGraphData(event.data);
                  break;
                case "flow_complete":
                  // flow_complete is intermediary; we wait for the complete event
                  // which contains the normalized output.
                  // Do NOT set result from raw flow_complete data.
                  break;
                case "complete": {
                  const resultData = event.data;
                  if (resultData?.success || resultData?.report) {
                    // Convert the normalized output to ResearchResult for frontend
                    const converted: ResearchResult = {
                      report: resultData.report || null,
                      dissertation: resultData.dissertation || null,
                      synopsis: resultData.synopsis || null,
                      progressReports: resultData.progressReports || null,
                      debate: resultData.debate || null,
                      confidenceScore: resultData.confidenceScore || 0,
                      trustScore: resultData.trustScore || 0,
                      plagiarismScore: resultData.plagiarismScore || 0,
                      sourceReliability: resultData.sourceReliability || 0,
                      contradictionCount: resultData.contradictionCount || 0,
                      sources: Array.isArray(resultData.sources) ? resultData.sources.map((s: any) =>
                        typeof s === "string" ? { title: s, url: s } : s
                      ) : [],
                      graphData: resultData.graphData || { nodes: [], edges: [] },
                      executionTime: resultData.executionTime || 0,
                    };
                    setResult(converted);
                    setDisplayedResult(converted);
                    setCurrentStatus("complete");
                    setProgress(100);
                  } else {
                    setError(event.data?.error || "Research failed");
                    setCurrentStatus("error");
                  }
                  setIsLoading(false);
                  break;
                }
                case "error":
                  setError(event.data.message);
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
  }, [query, depth, testMode]);

  const handleLoadHistory = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/research/history?id=${id}`);
      const data = await response.json();
      console.log("[Dashboard] History API response:", data);

      if (data.success && data.research) {
        const raw = data.research;

        // Check if already in canonical format
        if (raw.report && raw.sources) {
          // Build result data from canonical format
          const resultData: ResearchResult = {
            report: raw.report || null,
            dissertation: raw.dissertation || null,
            synopsis: raw.synopsis || null,
            progressReports: raw.progressReports || null,
            debate: raw.debate || null,
            confidenceScore: raw.confidenceScore ?? 0,
            trustScore: raw.trustScore ?? 0,
            plagiarismScore: raw.plagiarismScore ?? 0,
            sourceReliability: raw.sourceReliability ?? 0,
            contradictionCount: raw.contradictionCount ?? 0,
            sources: Array.isArray(raw.sources) ? raw.sources.map((s: any) =>
              typeof s === "string" ? { title: s, url: s } : s
            ) : [],
            graphData: raw.graphData || { nodes: [], edges: [] },
            executionTime: raw.executionTime || 0,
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

        const normalized = normalizeResearch(rawData);
        const resultData: ResearchResult = {
          report: normalized.report,
          dissertation: normalized.dissertation as ResearchResult["dissertation"],
          synopsis: normalized.synopsis as ResearchResult["synopsis"],
          progressReports: normalized.progressReports as ResearchResult["progressReports"],
          debate: normalized.debate ? {
            pro: normalized.debate.pro,
            con: normalized.debate.con,
            judge: normalized.debate.judge,
            balancedConclusion: normalized.debate.balancedConclusion || "",
          } : null,
          confidenceScore: normalized.confidenceScore,
          trustScore: normalized.trustScore,
          plagiarismScore: normalized.plagiarismScore,
          sourceReliability: normalized.sourceReliability,
          contradictionCount: normalized.contradictionCount,
          sources: normalized.sources,
          graphData: normalized.graphData,
          executionTime: normalized.executionTime,
        };

        setResult(resultData);
        setDisplayedResult(resultData);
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
      const response = await fetch("/api/research/history");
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
    liveGraphData, testMode, setTestMode,
    validationError, handleStartResearch,
    loadHistory, loadSavedQueries, loadAnalytics,
    handleLoadHistory,
    history, savedQueries
  };
}
