/**
 * Research Service - API communication layer
 * Handles all research-related API calls
 */

export interface ResearchRequest {
  query: string;
  depth: "basic" | "medium" | "deep";
  useCache?: boolean;
}

export interface GraphNode {
  id: string;
  label: string;
  status: "pending" | "active" | "complete" | "error" | "skipped";
  duration?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface ResearchResponse {
  success: boolean;
  report: {
    title: string;
    executiveSummary: string;
    introduction: string;
    keyFindings: string[];
    detailedAnalysis: string;
    implications: string;
    limitations: string;
    conclusion: string;
    references: string[];
    markdown: string;
  } | null;
  debate: {
    pro: Array<{ claim: string; evidence: string; source?: string }>;
    con: Array<{ claim: string; evidence: string; source?: string }>;
    judge: {
      verdict: string;
      reasoning: string;
      winner: "pro" | "con" | "neutral";
      score: { pro: number; con: number };
      keyInsights: string[];
    };
    balancedConclusion: string;
  } | null;
  confidenceScore: number;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  sources: string[];
  graphData: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
  executionTime: number;
  error?: string;
}

export interface StageEvent {
  status: string;
  message: string;
  detail?: string;
}

export interface ProgressEvent {
  progress: number;
}

export interface SourcesEvent {
  count: number;
  detail?: string;
}

export interface CompleteEvent extends ResearchResponse {
  success: true;
}

export type StreamEventType = "stage" | "progress" | "sources" | "graph" | "complete" | "flow_complete" | "error";

export interface StreamEvent {
  type: StreamEventType;
  data: unknown;
}

type EventCallback = (event: StreamEvent) => void;

/**
 * Run research with streaming updates
 */
export async function runResearch(
  request: ResearchRequest,
  onEvent: EventCallback
): Promise<ResearchResponse> {
  const response = await fetch("/api/research/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Request failed: ${response.status} - ${errorText}`);
  }

  const contentType = response.headers.get("content-type");
  if (!contentType?.includes("text/event-stream")) {
    const text = await response.text();
    throw new Error("Invalid response type - expected streaming");
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("No response body");
  }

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
          onEvent(event);

          if (event.type === "complete" || event.type === "flow_complete") {
            return event.data as ResearchResponse;
          }
        } catch {
          // Skip parse errors
        }
      }
    }
  }

  throw new Error("Research incomplete - no final event received");
}

/**
 * Fetch research history for current user
 */
export async function fetchHistory(): Promise<ResearchResponse[]> {
  const response = await fetch("/api/research/history");
  
  if (!response.ok) {
    throw new Error("Failed to fetch history");
  }

  return response.json();
}

/**
 * Save a query for later
 */
export async function saveQuery(query: string, result: ResearchResponse): Promise<void> {
  const response = await fetch("/api/research/queries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, result }),
  });

  if (!response.ok) {
    throw new Error("Failed to save query");
  }
}

/**
 * Delete a saved query
 */
export async function deleteQuery(id: string): Promise<void> {
  const response = await fetch(`/api/research/queries/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete query");
  }
}