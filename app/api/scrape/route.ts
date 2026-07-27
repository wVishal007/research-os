import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { scrapeUrl, searchAndScrape } from "@/lib/scraper";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { url, query, maxResults = 5 } = body;

    if (query) {
      const results = await searchAndScrape(query, Math.min(maxResults, 10));
      return NextResponse.json({ success: true, results, mode: "search", query });
    }

    if (!url) {
      return NextResponse.json(
        { success: false, error: "URL or query is required" },
        { status: 400 },
      );
    }

    const result = await scrapeUrl(url);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 422 },
      );
    }

    return NextResponse.json({ success: true, data: result.data, mode: "single", url });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 },
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    message: "Web Scraper API",
    version: "1.0.0",
    endpoints: {
      "single": { method: "POST", path: "/api/scrape", body: { url: "string", format: '"markdown"|"json"' } },
      "search": { method: "POST", path: "/api/scrape", body: { query: "string", maxResults: "number (default 5)" } },
    },
  });
}
