import { useCallback, useEffect, useRef } from 'react';
import { useState } from 'react';
import {
  ResearchDepth,
  AgentStatus,
  GraphNode,
  GraphEdge,
  ResearchResult,
} from '@/lib/types/dashboard';
import { toResearchResult } from '@/lib/types/dashboard';

export interface UseResearchOptions {
  query: string;
  depth: ResearchDepth;
  useCache?: boolean;
}

export interface UseResearchReturn {
  query: string;
  setQuery: (query: string) => void;
  depth: ResearchDepth;
  setDepth: (depth: ResearchDepth) => void;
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
  validationError: string | null;
  handleStartResearch: () => Promise<void>;
}

export function useResearch(): UseResearchReturn {
  const [query, setQuery] = useState('');
  const [depth, setDepth] = useState<ResearchDepth>('medium');
  const [isLoading, setIsLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<AgentStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [displayedResult, setDisplayedResult] = useState<ResearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sourcesCount, setSourcesCount] = useState(0);
  const [stageMessage, setStageMessage] = useState('');
  const [stageDetail, setStageDetail] = useState('');
  const [liveGraphData, setLiveGraphData] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({ nodes: [], edges: [] });
  const [validationError, setValidationError] = useState<string | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleStartResearch = useCallback(async () => {
    if (!query.trim()) {
      setValidationError('Please enter a research query');
      return;
    }
    if (query.length < 5) {
      setValidationError('Query must be at least 5 characters');
      return;
    }

    setValidationError(null);
    setIsLoading(true);
    setError(null);
    setResult(null);
    setDisplayedResult(null);
    setCurrentStatus('planning');
    setProgress(5);
    setSourcesCount(0);
    setStageMessage('');
    setStageDetail('');
    setLiveGraphData({ nodes: [], edges: [] });

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/research/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({ query, depth, useCache: true }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Request failed: ${response.status} - ${errorText}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType?.includes('text/event-stream')) {
        const text = await response.text();
        throw new Error('Invalid response type - expected streaming');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');
      readerRef.current = reader;

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6));

              switch (event.type) {
                case 'stage': {
                  const stageData = event.data as { status: string; message: string; detail?: string };
                  setCurrentStatus(stageData.status as AgentStatus);
                  setStageMessage(stageData.message || '');
                  setStageDetail(stageData.detail || '');
                  break;
                }
                case 'progress': {
                  const progressData = event.data as { progress: number };
                  setProgress(progressData.progress);
                  break;
                }
                case 'sources': {
                  const sourcesData = event.data as { count: number; detail?: string };
                  setSourcesCount(sourcesData.count);
                  if (sourcesData.detail) setStageDetail(sourcesData.detail);
                  break;
                }
                case 'graph': {
                  setLiveGraphData(event.data as { nodes: GraphNode[]; edges: GraphEdge[] });
                  break;
                }
                case 'flow_complete':
                  // Intermediary event — wait for complete
                  break;
                case 'complete': {
                  const completeData = event.data as any;
                  if (completeData && (completeData.success === true || completeData.report)) {
                    const converted = toResearchResult(completeData);
                    setResult(converted);
                    setDisplayedResult(converted);
                    setCurrentStatus('complete');
                    setProgress(100);
                    setError(null);
                  } else {
                    setError(completeData?.error || 'Research failed. Please try again.');
                    setCurrentStatus('error');
                  }
                  setIsLoading(false);
                  break;
                }
                case 'error': {
                  setError(event.data.message);
                  setCurrentStatus('error');
                  setIsLoading(false);
                  break;
                }
              }
            } catch (e) {
              console.error('Failed to parse event:', e);
            }
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setCurrentStatus('error');
      }
    } finally {
      setIsLoading(false);
    }
  }, [query, depth]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      readerRef.current?.cancel();
    };
  }, []);

  return {
    query,
    setQuery,
    depth,
    setDepth,
    isLoading,
    currentStatus,
    progress,
    result,
    displayedResult,
    error,
    sourcesCount,
    stageMessage,
    stageDetail,
    liveGraphData,
    validationError,
    handleStartResearch,
  };
}
