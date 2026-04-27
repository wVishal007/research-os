import { NextRequest, NextResponse } from 'next/server';
import { runResearchFlow, StreamEvent, ProgressCallback } from '@/lib/langgraph/flow';
import { saveResearchResult, saveCachedResearch, getCachedResearch } from '@/lib/db/mongodb';
import { isTestMode } from '@/lib/config';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { normalizeResearch } from '@/lib/normalizer/normalizeResearch';

function sanitizeValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) {
    return value.map(sanitizeValue).join(' ');
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const text = obj.text || obj.content || obj.title || obj.summary || obj.description || obj.main || obj.body;
    if (text) return String(text);
    const keys = Object.keys(obj).slice(0, 5);
    return keys.map(k => sanitizeValue(obj[k])).join(' | ');
  }
  return String(value);
}

function sanitizeTextField(value: unknown): string {
  const result = sanitizeValue(value);
  return typeof result === 'string' ? result : String(result);
}

function sanitizeArrayItem(item: unknown): string {
  return sanitizeTextField(item);
}

function sanitizeFindings(findings: unknown[]): string[] {
  if (!Array.isArray(findings)) return [];
  return findings.map(item => {
    const result = sanitizeTextField(item);
    return result.length > 0 ? result : "Data unavailable";
  });
}

function sanitizeNestedValues(obj: unknown): unknown {
  if (obj === null || obj === undefined) return null;
  if (typeof obj === 'string' || typeof obj === 'number' || typeof obj === 'boolean') return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeNestedValues(item));
  }
  
  if (typeof obj === 'object') {
    const record = obj as Record<string, unknown>;
    const sanitized: Record<string, unknown> = {};
    
    for (const key of Object.keys(record)) {
      const value = record[key];
      if (typeof value === 'string') {
        sanitized[key] = value;
      } else if (typeof value === 'number' || typeof value === 'boolean') {
        sanitized[key] = value;
      } else if (Array.isArray(value)) {
        sanitized[key] = value.map(item => sanitizeNestedValues(item));
      } else if (typeof value === 'object' && value !== null) {
        const nestedStr = sanitizeTextField(value);
        if (typeof nestedStr === 'string' && nestedStr.length > 200) {
          sanitized[key] = nestedStr;
        } else {
          sanitized[key] = sanitizeNestedValues(value);
        }
      } else {
        sanitized[key] = String(value);
      }
    }
    return sanitized;
  }
  
  return obj;
}

interface ResearchRequest {
  query: string;
  depth: 'basic' | 'medium' | 'deep';
  useCache?: boolean;
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const body: ResearchRequest = await request.json();

    if (!body.query || typeof body.query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 },
      );
    }

    const depth = body.depth || 'medium';
    if (!['basic', 'medium', 'deep'].includes(depth)) {
      return NextResponse.json(
        { error: 'Invalid depth. Must be basic, medium, or deep' },
        { status: 400 },
      );
    }

    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    const userId = session?.user?.id || 'guest';
    const useCache = body.useCache !== false && !isTestMode();
    
    const normalizedQuery = body.query.toLowerCase().trim();

    if (useCache) {
      const cached = await getCachedResearch(normalizedQuery, depth);
      if (cached) {
        console.log('Using cached research result for:', body.query);
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode('data: {\"type\":\"stage\",\"data\":{\"status\":\"complete\",\"message\":\"Using cached result\"}}\n\n'));
            controller.enqueue(encoder.encode(`data: {\"type\":\"complete\",\"data\":${JSON.stringify({ ...cached, success: true })}}\n\n`));
            controller.close();
          },
        });
        return new NextResponse(stream, {
          headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
          },
        });
      }
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (event: StreamEvent) => {
          const data = `data: ${JSON.stringify(event)}\n\n`;
          controller.enqueue(encoder.encode(data));
        };

        const onProgress: ProgressCallback = (event) => {
          sendEvent(event);
        };

        try {
          sendEvent({ type: 'stage', data: { status: 'planning', message: '🧠 Planning research strategy...' } });

          const researchResult = await runResearchFlow(body.query, depth, onProgress);

          if (!researchResult.success) {
            sendEvent({ 
              type: 'error', 
              data: { message: researchResult.state.error || 'Research failed' } 
            });
            controller.close();
            return;
          }

          const rawData = {
            query: body.query,
            depth,
            reportResult: researchResult.state.reportResult!,
            dissertationResult: researchResult.state.dissertationResult,
            synopsisResult: researchResult.state.synopsisResult,
            progressReports: researchResult.state.progressReports,
            debateResult: researchResult.state.debateResult,
            researchResult: researchResult.state.researchResult,
            factCheckResult: researchResult.state.factCheckResult,
            contradictionResult: researchResult.state.contradictionResult,
            confidenceScore: researchResult.state.confidenceScore,
            executionTime: researchResult.executionTime,
            graphData: researchResult.graphData,
          };

          const normalized = normalizeResearch(rawData as any);
          
          try {
            await saveResearchResult({
              userId,
              id: Math.random().toString(36).substring(2, 15),
              query: body.query,
              depth,
              status: 'completed',
              ...normalized,
              plannerOutput: researchResult.state.plannerOutput,
              executionTime: researchResult.executionTime,
            });
          } catch (dbError) {
            console.error('Failed to save to database:', dbError);
          }

          const debateData = normalized.debate ? {
            pro: normalized.debate.pro.slice(0, 5),
            con: normalized.debate.con.slice(0, 5),
            judge: normalized.debate.judge,
            balancedConclusion: researchResult.state.debateResult?.balancedConclusion || "",
          } : null;

          const resultData = {
            success: true,
            report: normalized.report,
            dissertation: normalized.dissertation,
            synopsis: normalized.synopsis,
            progressReports: normalized.progressReports,
            debate: debateData,
            confidenceScore: normalized.confidenceScore,
            trustScore: normalized.trustScore,
            plagiarismScore: normalized.plagiarismScore,
            sourceReliability: normalized.sourceReliability,
            contradictionCount: normalized.contradictionCount,
            sources: normalized.sources,
            graphData: normalized.graphData,
            executionTime: normalized.executionTime,
          };

          if (useCache) {
            try {
              await saveCachedResearch(normalizedQuery, depth, resultData);
            } catch (cacheError) {
              console.error('Failed to save cache:', cacheError);
            }
          }

          sendEvent({
            type: 'complete',
            data: resultData,
          });

        } catch (error) {
          console.error('Research flow error:', error);
          try {
            sendEvent({ 
              type: 'error', 
              data: { message: error instanceof Error ? error.message : 'Internal server error' } 
            });
          } catch (sendError) {
            console.error('Failed to send error event:', sendError);
          }
        }

        controller.close();
      },
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Research API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 },
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    message: 'ResearchOS Streaming API',
    version: '1.0.0',
    testMode: isTestMode(),
    endpoints: {
      POST: {
        path: '/api/research/stream',
        description: 'Run autonomous research with streaming updates',
        body: {
          query: 'string (required)',
          depth: 'basic | medium | deep',
          useCache: 'boolean (optional, default true)',
        },
        response: 'Server-Sent Events (SSE) stream',
      },
    },
  });
}