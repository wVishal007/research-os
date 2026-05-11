"use client";

import { useCallback, useRef } from 'react';

export interface StreamingEvent {
  type: string;
  data: any;
}

export interface UseStreamingOptions {
  onStage?: (data: { status: string; message: string; detail?: string }) => void;
  onProgress?: (data: { progress: number }) => void;
  onSources?: (data: { count: number; detail?: string }) => void;
  onGraph?: (data: { nodes: any[]; edges: any[] }) => void;
  onComplete?: (data: any) => void;
  onError?: (data: { message: string }) => void;
  onDone?: () => void;
}

export interface UseStreamingReturn {
  processEvent: (event: StreamingEvent) => void;
}

export function useStreaming(options: UseStreamingOptions): UseStreamingReturn {
  const processEvent = useCallback((event: StreamingEvent) => {
    switch (event.type) {
      case 'stage':
        options.onStage?.(event.data);
        break;
      case 'progress':
        options.onProgress?.(event.data);
        break;
      case 'sources':
        options.onSources?.(event.data);
        break;
      case 'graph':
        options.onGraph?.(event.data);
        break;
      case 'complete':
        options.onComplete?.(event.data);
        break;
      case 'flow_complete':
        // Intermediary event — use complete event for final data
        break;
      case 'error':
        options.onError?.(event.data);
        break;
    }
  }, [options]);

  return { processEvent };
}

export function parseSSELine(line: string): StreamingEvent | null {
  if (!line.startsWith('data: ')) return null;
  
  try {
    const data = line.slice(6);
    return JSON.parse(data) as StreamingEvent;
  } catch {
    return null;
  }
}

export class SSEReader {
  private reader: ReadableStreamDefaultReader | null = null;
  private decoder = new TextDecoder();
  private buffer = '';

  async read(
    reader: ReadableStreamDefaultReader,
    onEvent: (event: StreamingEvent) => void,
    onDone?: () => void
  ): Promise<void> {
    this.reader = reader;
    this.buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      this.buffer += this.decoder.decode(value, { stream: true });
      const lines = this.buffer.split('\n');
      this.buffer = lines.pop() || '';

      for (const line of lines) {
        const event = parseSSELine(line);
        if (event) {
          onEvent(event);
          if (event.type === 'complete') {
            onDone?.();
            return;
          }
        }
      }
    }
  }

  cancel(): void {
    this.reader?.cancel();
  }
}