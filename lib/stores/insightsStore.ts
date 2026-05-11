/**
 * insightsStore - Zustand store for unified insights state
 * Manages CSV data, ML results, AI insights, charts, and history with persistence
 */
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { ColumnInfo, DatasetAnalysis } from "@/lib/ml/analyzer";
import { CorrelationResult, DataSummary } from "@/types/insights";

// CSV data state
export interface CSVData {
  fileName: string;
  fileSize: number;
  rowCount: number;
  columnCount: number;
  headers: string[];
  rows: string[][];
  rawText: string;
}

// Parsed dataset analysis
export interface ParsedData {
  analysis: DatasetAnalysis | null;
  targetColumn: string | null;
}

// ML analysis results
export interface MLModel {
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  useCases: string[];
  complexity: "low" | "medium" | "high";
  suitableFor: string[];
}

export interface ProblemAnalysis {
  type: "classification" | "regression" | "clustering" | "unsupervised";
  subType: string;
  reasoning: string[];
  recommendedModels: MLModel[];
  preprocessingNotes: string[];
  evaluationMetrics: string[];
}

export interface ExplanationStep {
  step: string;
  description: string;
  codeSnippet?: string;
  importance: "required" | "recommended" | "optional";
}

export interface GeneratedCode {
  code: string;
  explanation: ExplanationStep[];
  requirements: string[];
  fileName: string;
}

export interface MLResult {
  id: string;
  fileName: string;
  analysis: DatasetAnalysis;
  problemType: string;
  subType: string;
  reasoning: string[];
  models: MLModel[];
  preprocessingNotes: string[];
  evaluationMetrics: string[];
  code: string;
  explanation: ExplanationStep[];
  requirements: string[];
  createdAt: string;
}

// AI-generated insights
export interface AIInsight {
  id: string;
  type: "pattern" | "trend" | "anomaly" | "summary" | "recommendation";
  title: string;
  description: string;
  confidence: number;
  relatedColumns: string[];
}

// Chart configuration
export interface ChartConfig {
  id: string;
  type: "bar" | "line" | "scatter" | "area" | "pie" | "histogram";
  title: string;
  description?: string;
  data: any[];
  config: Record<string, any>;
}

// History entry
export interface InsightsHistoryEntry {
  _id: string;
  id: string;
  fileName: string;
  problemType: string;
  createdAt: string;
  rowCount: number;
  columnCount: number;
}

interface InsightsState {
  // CSV data
  csvData: CSVData | null;
  parsedData: ParsedData;

  // Results
  mlResults: MLResult | null;
  problemAnalysis: ProblemAnalysis | null;
  generatedCode: GeneratedCode | null;
  aiInsights: AIInsight[];
  charts: ChartConfig[];

  // Correlations & Summary
  correlations: CorrelationResult[];
  dataSummary: DataSummary | null;

  // History
  history: InsightsHistoryEntry[];

  // UI state
  isLoading: boolean;
  error: string | null;
  activeTab: "summary" | "upload" | "overview" | "visualizations" | "insights" | "patterns";

  // Actions
  setCSVData: (data: CSVData | null) => void;
  setParsedData: (data: ParsedData) => void;
  setMLResults: (results: MLResult | null) => void;
  setProblemAnalysis: (analysis: ProblemAnalysis | null) => void;
  setGeneratedCode: (code: GeneratedCode | null) => void;
  setAIInsights: (insights: AIInsight[]) => void;
  addAIInsight: (insight: AIInsight) => void;
  setCharts: (charts: ChartConfig[]) => void;
  addChart: (chart: ChartConfig) => void;
  setHistory: (history: InsightsHistoryEntry[]) => void;
  addToHistory: (entry: InsightsHistoryEntry) => void;
  removeFromHistory: (id: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setActiveTab: (tab: InsightsState["activeTab"]) => void;
  setCorrelations: (correlations: CorrelationResult[]) => void;
  setDataSummary: (summary: DataSummary | null) => void;
  resetInsights: () => void;
  clearResults: () => void;

  /** Batch-set all analysis results in a single state update to avoid cascading re-renders */
  setAllResults: (results: {
    mlResults?: MLResult | null;
    problemAnalysis?: ProblemAnalysis | null;
    generatedCode?: GeneratedCode | null;
    aiInsights?: AIInsight[];
    charts?: ChartConfig[];
    correlations?: CorrelationResult[];
    dataSummary?: DataSummary | null;
  }) => void;
}

const initialParsedData: ParsedData = {
  analysis: null,
  targetColumn: null,
};

export const useInsightsStore = create<InsightsState>()(
  persist(
    (set) => ({
      csvData: null,
      parsedData: initialParsedData,
      mlResults: null,
      problemAnalysis: null,
      generatedCode: null,
      aiInsights: [],
      charts: [],
      correlations: [],
      dataSummary: null,
      history: [],

      isLoading: false,
      error: null,
      activeTab: "summary",

      setCSVData: (csvData) => set({ csvData }),
      setParsedData: (parsedData) => set({ parsedData }),
      setMLResults: (mlResults) => set({ mlResults }),
      setProblemAnalysis: (problemAnalysis) => set({ problemAnalysis }),
      setGeneratedCode: (generatedCode) => set({ generatedCode }),
      setAIInsights: (aiInsights) => set({ aiInsights }),
      addAIInsight: (insight) =>
        set((state) => ({ aiInsights: [...state.aiInsights, insight] })),
      setCharts: (charts) => set({ charts }),
      addChart: (chart) =>
        set((state) => ({ charts: [...state.charts, chart] })),
      setHistory: (history) => set({ history }),
      addToHistory: (entry) =>
        set((state) => ({ history: [entry, ...state.history] })),
      removeFromHistory: (id) =>
        set((state) => ({
          history: state.history.filter((h) => h.id !== id && h._id !== id),
        })),
      setIsLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      setActiveTab: (activeTab) => set({ activeTab }),
      setCorrelations: (correlations) => set({ correlations }),
      setDataSummary: (dataSummary) => set({ dataSummary }),

      resetInsights: () =>
        set({
          csvData: null,
          parsedData: initialParsedData,
          mlResults: null,
          problemAnalysis: null,
          generatedCode: null,
          aiInsights: [],
          charts: [],
          correlations: [],
          dataSummary: null,
          isLoading: false,
          error: null,
          activeTab: "summary",
        }),

      clearResults: () =>
        set({
          mlResults: null,
          problemAnalysis: null,
          generatedCode: null,
          aiInsights: [],
          charts: [],
          correlations: [],
          dataSummary: null,
          error: null,
        }),

      setAllResults: (results) =>
        set({
          ...(results.mlResults !== undefined && { mlResults: results.mlResults }),
          ...(results.problemAnalysis !== undefined && { problemAnalysis: results.problemAnalysis }),
          ...(results.generatedCode !== undefined && { generatedCode: results.generatedCode }),
          ...(results.aiInsights !== undefined && { aiInsights: results.aiInsights }),
          ...(results.charts !== undefined && { charts: results.charts }),
          ...(results.correlations !== undefined && { correlations: results.correlations }),
          ...(results.dataSummary !== undefined && { dataSummary: results.dataSummary }),
        }),
    }),
    {
      name: "insights-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        history: state.history,
        activeTab: state.activeTab,
      }),
    }
  )
);
