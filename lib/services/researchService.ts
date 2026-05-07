/**
 * Research Service - API communication layer
 *
 * Simple functions to call the research API.
 * Uses Server-Sent Events (SSE) for real-time updates.
 */
import { ResearchResponse as APIResearchResponse, ResearchRequest as APIResearchRequest, GraphNode, GraphEdge } from "@/types/api";

// Re-export types for backward compatibility
export type ResearchRequest = APIResearchRequest;
export type ResearchResponse = APIResearchResponse;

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
 * Supports AbortController for cancellation
 */
export async function runResearch(
  request: ResearchRequest,
  onEvent: EventCallback,
  signal?: AbortSignal
): Promise<APIResearchResponse> {
  const response = await fetch("/api/research/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal,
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
    // Check if aborted
    if (signal?.aborted) {
      reader.cancel();
      throw new DOMException("Aborted", "AbortError");
    }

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
            return event.data as APIResearchResponse;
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