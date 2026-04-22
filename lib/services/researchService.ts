/**
 * Research Service - API communication layer
 * 
 * Simple functions to call the research API.
 * Uses Server-Sent Events (SSE) for real-time updates.
 */

// Request to start research
export interface ResearchRequest {
  query: string;
  depth: "basic" | "medium" | "deep";
  useCache?: boolean;
}

// Graph node for visualization
export interface GraphNode {
  id: string;
  label: string;
  status: "pending" | "active" | "complete" | "error" | "skipped";
  duration?: number;
}

// Graph edge for visualization
export interface GraphEdge {
  source: string;
  target: string;
}

// Full research result
export interface ResearchResponse {
  success: boolean;
  report?: any;
  debate?: any;
  confidenceScore?: number;
  trustScore?: number;
  plagiarismScore?: number;
  sourceReliability?: number;
  contradictionCount?: number;
  sources?: string[];
  graphData?: any;
  executionTime?: number;
  error?: string;
  state?: any;
  output?: any;
}

// Stream event types
export type StreamEventType = "stage" | "progress" | "sources" | "graph" | "complete" | "flow_complete" | "error";

// Stream event from server
export interface StreamEvent {
  type: StreamEventType;
  data: any;
}

// Callback for stream events
type EventCallback = (event: StreamEvent) => void;

/**
 * Run research with streaming updates
 * Uses Server-Sent Events (SSE) to get real-time progress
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

  // Read events from the stream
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
          
          // Send event to callback
          onEvent(event);

          // If complete, return the data
          if (event.type === "complete" || event.type === "flow_complete") {
            return event.data as ResearchResponse;
          }
        } catch {
          // Skip invalid JSON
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