import { NextRequest, NextResponse } from 'next/server';
import { runResearchFlow, StreamEvent, ProgressCallback } from '@/lib/langgraph/flow';
import { saveResearchResult, saveCachedResearch, getCachedResearch, getResearchResult } from '@/lib/db/mongodb';
import { isTestMode } from '@/lib/config';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { normalizeResearch } from '@/lib/normalizer/normalizeResearch';

const EMPTY_REPORT = {
  title: '', executiveSummary: '', introduction: '', keyFindings: [] as string[],
  detailedAnalysis: '', implications: '', limitations: '', conclusion: '',
  references: [] as string[], markdown: '', sections: [] as { heading: string; content: string }[],
};

const EMPTY_DEBATE = {
  pro: [] as { claim: string; evidence: string; source?: string }[],
  con: [] as { claim: string; evidence: string; source?: string }[],
  judge: { winner: 'neutral' as const, verdict: '', reasoning: '', confidence: 0, score: { pro: 0, con: 0 }, keyInsights: [] as string[] },
  balancedConclusion: '',
};

// Detect whether data is already in normalized ResearchOutput format
// (has report/debate/sources) vs raw agent output (has reportResult/debateResult)
function isNormalized(data: unknown): data is Record<string, unknown> {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  return 'report' in obj && 'debate' in obj && 'sources' in obj && !('reportResult' in obj);
}

// Guarantee stable output shape — never send undefined/null sections
function ensureShape(data: Record<string, unknown>): void {
  const d = data as any;
  d.report = d.report ?? EMPTY_REPORT;
  d.debate = d.debate ?? EMPTY_DEBATE;
  d.sources = Array.isArray(d.sources) ? d.sources : [];
  d.trustScore = typeof d.trustScore === 'number' ? d.trustScore : 0;
  d.confidenceScore = typeof d.confidenceScore === 'number' ? d.confidenceScore : 0;
  d.plagiarismScore = typeof d.plagiarismScore === 'number' ? d.plagiarismScore : 0;
  d.sourceReliability = typeof d.sourceReliability === 'number' ? d.sourceReliability : 0;
  d.contradictionCount = typeof d.contradictionCount === 'number' ? d.contradictionCount : 0;
}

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
  parentQueryId?: string;
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const body: ResearchRequest = await request.json();

    if (!body.query || typeof body.query !== 'string') {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const depth = body.depth || 'medium';
    if (!['basic', 'medium', 'deep'].includes(depth)) {
      return NextResponse.json({ error: 'Invalid depth. Must be basic, medium, or deep' }, { status: 400 });
    }

    const session = await getServerSession(authOptions) as { user?: { id?: string } } | null;
    const userId = session?.user?.id || 'guest';
    const useCache = body.useCache !== false && !isTestMode();

    const normalizedQuery = body.query.toLowerCase().trim();

    // ── Check cache ──────────────────────────────────────────
    if (useCache) {
      const cached = await getCachedResearch(normalizedQuery, depth);
      if (cached) {
        console.log('[SSE] Cache hit for:', body.query);
        // Cache already stores normalized ResearchOutput — use directly
        const reNormalized = isNormalized(cached) ? cached : normalizeResearch(cached);
        const cacheResultData = {
          success: true,
          query: body.query,
          id: (cached as any)?.id,
          report: reNormalized.report,
          dissertation: reNormalized.dissertation,
          synopsis: reNormalized.synopsis,
          progressReports: reNormalized.progressReports,
          debate: reNormalized.debate,
          confidenceScore: reNormalized.confidenceScore,
          trustScore: reNormalized.trustScore,
          plagiarismScore: reNormalized.plagiarismScore,
          sourceReliability: reNormalized.sourceReliability,
          contradictionCount: reNormalized.contradictionCount,
          sources: reNormalized.sources,
          graphData: reNormalized.graphData,
          executionTime: reNormalized.executionTime,
        };
        ensureShape(cacheResultData);

        const cachedOut = reNormalized as any;
        console.log('[SSE] Cache hit — using cached ResearchOutput:', {
          hasReport: !!cachedOut.report?.title,
          sourcesCount: cachedOut.sources?.length,
          trustScore: cachedOut.trustScore,
        });

        const encoder = new TextEncoder();
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode('data: {"type":"stage","data":{"status":"complete","message":"Using cached result"}}\n\n'));
            controller.enqueue(encoder.encode(`data: {"type":"complete","data":${JSON.stringify(cacheResultData)}}\n\n`));
            controller.close();
          },
        });
        return new NextResponse(stream, {
          headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
        });
      }
      console.log('[SSE] Cache miss for:', body.query);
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
          // Trace non-complete events
          if (event.type !== 'complete') {
            console.log('[SSE] Event:', event.type, typeof event.data === 'object' ? JSON.stringify(event.data).slice(0, 100) : event.data);
          }
        };

        try {
          // ── Build query with follow-up context ──────────────
          let effectiveQuery = body.query;
          let followUpIndex = 0;
          if (body.parentQueryId) {
            try {
              const parentResult = await getResearchResult(body.parentQueryId);
              if (parentResult) {
                const parentSummary = parentResult.report?.executiveSummary || parentResult.report?.title || '';
                const parentQuery = parentResult.query || '';
                effectiveQuery = `Previous research context (query: "${parentQuery}"):\n${parentSummary.slice(0, 1500)}\n\nFollow-up research question: ${body.query}`;
                followUpIndex = (parentResult.followUpIndex || 0) + 1;
              }
            } catch (ctxErr) {
              console.error('[SSE] Failed to load parent context:', ctxErr);
            }
          }

          sendEvent({ type: 'stage', data: { status: 'planning', message: 'Planning research strategy...' } });

          const researchResult = await runResearchFlow(effectiveQuery, depth, onProgress);

          if (!researchResult.success) {
            sendEvent({ type: 'error', data: { message: researchResult.state.error || 'Research failed' } });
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
            trustScore: researchResult.state.trustScore,
            sourceReliability: researchResult.state.sourceReliability,
            plagiarismScore: researchResult.state.plagiarismScore,
            contradictionCount: researchResult.state.contradictionCount,
          };

          const normalized = normalizeResearch(rawData as any);

          console.log('[SSE] Normalized output:', {
            reportTitle: normalized.report.title?.slice(0, 50),
            debatePro: normalized.debate.pro.length,
            debateCon: normalized.debate.con.length,
            sourcesCount: normalized.sources.length,
            trustScore: normalized.trustScore,
            confidenceScore: normalized.confidenceScore,
          });

          // ── Save to MongoDB ────────────────────────────────
          let savedId: string | undefined;
          try {
            savedId = await saveResearchResult({
              userId,
              id: crypto.randomUUID(),
              query: body.query,
              depth,
              status: 'completed',
              ...normalized,
              plannerOutput: researchResult.state.plannerOutput,
              executionTime: researchResult.executionTime,
              parentQueryId: body.parentQueryId || null,
              followUpIndex,
            });
            console.log('[SSE] Saved to MongoDB, id:', savedId);
          } catch (dbError) {
            console.error('[SSE] Failed to save to database:', dbError);
          }

          // ── Build debate data ──────────────────────────────
          const debateData = normalized.debate ? {
            pro: normalized.debate.pro.slice(0, 5),
            con: normalized.debate.con.slice(0, 5),
            judge: normalized.debate.judge,
            balancedConclusion: normalized.debate.balancedConclusion,
          } : null;

          // ── Build complete result ─────────────────────────
          const resultData = {
            success: true,
            query: body.query,
            id: savedId,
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

          // ── Cache the result ──────────────────────────────
          if (useCache) {
            try {
              await saveCachedResearch(normalizedQuery, depth, resultData);
              console.log('[SSE] Saved to cache');
            } catch (cacheError) {
              console.error('[SSE] Failed to save cache:', cacheError);
            }
          }

          ensureShape(resultData);
          sendEvent({ type: 'complete', data: resultData });

          console.log('[SSE] Sent complete event:', {
            hasReport: !!normalized.report.title,
            hasDebate: !!normalized.debate.pro.length,
            sourcesCount: normalized.sources.length,
          });

        } catch (error) {
          console.error('[SSE] Research flow error:', error);
          try {
            sendEvent({ type: 'error', data: { message: error instanceof Error ? error.message : 'Internal server error' } });
          } catch (sendError) {
            console.error('[SSE] Failed to send error event:', sendError);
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
    console.error('[SSE] Research API error:', error);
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
        body: { query: 'string (required)', depth: 'basic | medium | deep', useCache: 'boolean (optional, default true)' },
        response: 'Server-Sent Events (SSE) stream',
      },
    },
  });
}
