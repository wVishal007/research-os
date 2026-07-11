import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { findResearchPapers } from "@/lib/research-paper-finder";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { query, maxResults = 10 } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const result = await findResearchPapers(query.trim(), maxResults);
    return NextResponse.json(result);

  } catch (error) {
    console.error('Research Papers API Error:', error);
    return NextResponse.json(
      { 
        papers: [],
        note: 'Failed to process request',
        query: '',
        totalFound: 0,
        filteredCount: 0
      },
      { status: 500 }
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    message: 'Research Paper Finder API',
    version: '1.0.0',
    endpoints: {
      POST: {
        path: '/api/research-papers',
        description: 'Find academic research papers',
        body: {
          query: 'string (required)',
          maxResults: 'number (optional, default: 10)'
        }
      }
    }
  });
}