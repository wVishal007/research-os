"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { ResearchDepth, AgentStatus, GraphNode, GraphEdge, ResearchResult, DebateData } from "@/lib/types/dashboard";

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
                case "progress": setProgress(event.data.progress); break;
                case "sources": setSourcesCount(event.data.count); break;
                case "graph": setLiveGraphData(event.data); break;
                case "complete":
                case "flow_complete":
                  const resultData = event.data?.state || event.data;
                  if (event.data?.success || resultData?.reportResult || resultData?.query) {
                    setResult(resultData);
                    setDisplayedResult(resultData);
                    setCurrentStatus("complete");
                    setProgress(100);
                  } else {
                    setError(event.data?.error || "Research failed");
                    setCurrentStatus("error");
                  }
                  setIsLoading(false);
                  break;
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
      console.log("History API response:", data);
      if (data.success && data.research) {
        const raw = data.research;
        const hasNewFormat = raw.report && raw.debate && raw.sources;
        let normalized = raw;
        
        if (!hasNewFormat) {
          console.log("Legacy format detected, applying backward compatibility...");
          normalized = {
            query: raw.query,
            report: raw.reportResult ? {
              title: raw.reportResult.title || "",
              executiveSummary: raw.reportResult.executiveSummary || "",
              introduction: raw.reportResult.introduction || "",
              keyFindings: (raw.reportResult.keyFindings || []).map((f: any) => f.finding || f),
              detailedAnalysis: typeof raw.reportResult.detailedAnalysis === 'object' ? JSON.stringify(raw.reportResult.detailedAnalysis) : (raw.reportResult.detailedAnalysis || ""),
              implications: typeof raw.reportResult.implications === 'object' ? JSON.stringify(raw.reportResult.implications) : (raw.reportResult.implications || ""),
              limitations: typeof raw.reportResult.limitations === 'object' ? JSON.stringify(raw.reportResult.limitations) : (raw.reportResult.limitations || ""),
              conclusion: raw.reportResult.conclusion || "",
              references: (raw.reportResult.references || []).map((r: any) => r.title || r || ""),
              markdown: raw.reportResult.markdown || "",
              sections: [],
            } : null,
            dissertation: raw.dissertationResult ? {
              title: raw.dissertationResult.title || "",
              chapters: raw.dissertationResult.chapters || [],
              references: raw.dissertationResult.references || [],
              totalChapters: raw.dissertationResult.totalChapters || 0,
              wordCount: raw.dissertationResult.wordCount || 0,
            } : null,
            synopsis: raw.synopsisResult ? {
              title: raw.synopsisResult.title || "",
              introduction: raw.synopsisResult.introduction || "",
              objectives: raw.synopsisResult.objectives || [],
              methodology: raw.synopsisResult.methodology || "",
              chapterPlan: raw.synopsisResult.chapterPlan || [],
              expectedOutcomes: raw.synopsisResult.expectedOutcomes || [],
              references: raw.synopsisResult.references || [],
            } : null,
            progressReports: raw.progressReports || null,
            debate: raw.debateResult ? {
              pro: (raw.debateResult.forPosition?.arguments || raw.debateResult.pro || []).map((a: any) => ({ claim: a.claim || "", evidence: a.evidence || "" })),
              con: (raw.debateResult.againstPosition?.arguments || raw.debateResult.con || []).map((a: any) => ({ claim: a.claim || "", evidence: a.evidence || "" })),
              judge: { 
                winner: raw.debateResult.judgeAnalysis?.winner === "tie" ? "neutral" : (raw.debateResult.judgeAnalysis?.winner || "neutral"), 
                verdict: raw.debateResult.judgeAnalysis?.reasoning || "", 
                reasoning: raw.debateResult.judgeAnalysis?.reasoning || "", 
                confidence: 0,
                score: raw.debateResult.judgeAnalysis?.score || { pro: 0, con: 0 },
                keyInsights: raw.debateResult.judgeAnalysis?.keyInsights || [],
              },
            } : null,
            sources: (raw.researchResult?.webResults || []).map((s: any) => ({ title: s.title || "", url: s.url || "" })),
            confidenceScore: raw.confidenceScore || 0,
            trustScore: raw.factCheckResult?.overallReliability || 0,
            plagiarismScore: raw.reportResult?.originalityScore || 0,
            sourceReliability: raw.factCheckResult?.overallReliability || 0,
            contradictionCount: raw.contradictionResult?.contradictions?.length || 0,
            graphData: raw.graphData || { nodes: [], edges: [] },
            executionTime: raw.executionTime || 0,
          };
        }
        
        const resultData = {
          report: normalized.report || { title: "", executiveSummary: "", introduction: "", keyFindings: [], detailedAnalysis: "", implications: "", limitations: "", conclusion: "", references: [], markdown: "" },
          dissertation: normalized.dissertation || null,
          synopsis: normalized.synopsis || null,
          progressReports: normalized.progressReports || null,
          debate: normalized.debate || null,
          confidenceScore: normalized.confidenceScore || 0,
          trustScore: normalized.trustScore || 0,
          plagiarismScore: normalized.plagiarismScore || 0,
          sourceReliability: normalized.sourceReliability || 0,
          contradictionCount: normalized.contradictionCount || 0,
          sources: Array.isArray(normalized.sources) ? normalized.sources.map((s: any) => s.title || s) : [],
          graphData: normalized.graphData || { nodes: [], edges: [] },
          executionTime: normalized.executionTime || 0,
        };
        console.log("Final history result:", resultData);
        setResult(resultData);
        setDisplayedResult(resultData);
        setQuery(normalized.query || "");
        setCurrentStatus("complete");
        setProgress(100);
      }
    } catch (err) { console.error("Load history error:", err); }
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