/**
 * researchStore - Zustand store for research state
 * Single source of truth for research state with persistence
 */
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { ResearchResponse } from "@/types/api";
import { GraphNode, GraphEdge } from "@/lib/types/dashboard";

export type ResearchDepth = "basic" | "medium" | "deep";
export type AgentStatus =
  | "idle"
  | "planning"
  | "researching"
  | "fact_checking"
  | "analyzing_contradictions"
  | "reflecting"
  | "synthesizing"
  | "generating_report"
  | "complete"
  | "error";

interface ResearchState {
  // User input
  query: string;
  depth: ResearchDepth;
  validationError: string | null;

  // Loading states
  isLoading: boolean;
  abortController: AbortController | null;
  currentStatus: AgentStatus;
  progress: number;
  stageMessage: string;
  stageDetail: string;

  // Results
  result: ResearchResponse | null;
  displayedResult: ResearchResponse | null;
  error: string | null;

  // Graph data
  liveGraphData: { nodes: GraphNode[]; edges: GraphEdge[] };

  // Sources
  sourcesCount: number;

  // Actions
  setQuery: (query: string) => void;
  setDepth: (depth: ResearchDepth) => void;
  setValidationError: (error: string | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setAbortController: (controller: AbortController | null) => void;
  abortResearch: () => void;
  setCurrentStatus: (status: AgentStatus) => void;
  setProgress: (progress: number) => void;
  setStageMessage: (message: string) => void;
  setStageDetail: (detail: string) => void;
  setResult: (result: ResearchResponse | null) => void;
  setDisplayedResult: (result: ResearchResponse | null) => void;
  setError: (error: string | null) => void;
  setLiveGraphData: (data: { nodes: GraphNode[]; edges: GraphEdge[] }) => void;
  setSourcesCount: (count: number) => void;
  resetResearch: () => void;
  clearResults: () => void;
}

const initialGraphData = { nodes: [] as GraphNode[], edges: [] as GraphEdge[] };

export const useResearchStore = create<ResearchState>()(
  persist(
    (set, get) => ({
      query: "",
      depth: "medium",
      validationError: null,

      isLoading: false,
      abortController: null,
      currentStatus: "idle",
      progress: 0,
      stageMessage: "",
      stageDetail: "",

      result: null,
      displayedResult: null,
      error: null,

      liveGraphData: initialGraphData,
      sourcesCount: 0,

      setQuery: (query) => set({ query }),
      setDepth: (depth) => set({ depth }),
      setValidationError: (validationError) => set({ validationError }),
      setIsLoading: (isLoading) => set({ isLoading }),
      setAbortController: (abortController) => set({ abortController }),
      abortResearch: () => {
        const { abortController } = get();
        if (abortController) {
          abortController.abort();
          set({ abortController: null });
        }
      },
      setCurrentStatus: (currentStatus) => set({ currentStatus }),
      setProgress: (progress) => set({ progress }),
      setStageMessage: (stageMessage) => set({ stageMessage }),
      setStageDetail: (stageDetail) => set({ stageDetail }),
      setResult: (result) => set({ result }),
      setDisplayedResult: (displayedResult) => set({ displayedResult }),
      setError: (error) => set({ error }),
      setLiveGraphData: (liveGraphData) => set({ liveGraphData }),
      setSourcesCount: (sourcesCount) => set({ sourcesCount }),

      resetResearch: () =>
        set({
          query: "",
          depth: "medium",
          validationError: null,
          isLoading: false,
          abortController: null,
          currentStatus: "idle",
          progress: 0,
          stageMessage: "",
          stageDetail: "",
          result: null,
          displayedResult: null,
          error: null,
          liveGraphData: initialGraphData,
          sourcesCount: 0,
        }),

      clearResults: () =>
        set({
          result: null,
          displayedResult: null,
          error: null,
          progress: 0,
          liveGraphData: initialGraphData,
          sourcesCount: 0,
        }),
    }),
    {
      name: "research-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        query: state.query,
        depth: state.depth,
        result: state.result,
        displayedResult: state.displayedResult,
      }),
    }
  )
);
