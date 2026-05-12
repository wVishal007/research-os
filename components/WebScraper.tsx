"use client";

import { useState } from "react";
import {
  Globe,
  Search,
  Loader2,
  FileText,
  Copy,
  Check,
  Download,
  ExternalLink,
  Terminal,
  ListTree,
  FileCode,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ScrapedHeading {
  level: number;
  text: string;
}

interface ScrapedLink {
  text: string;
  href: string;
  isInternal: boolean;
}

interface ScrapedImage {
  src: string;
  alt: string;
}

interface ScrapedPage {
  url: string;
  title: string;
  metaDescription: string;
  headings: ScrapedHeading[];
  paragraphs: string[];
  links: ScrapedLink[];
  images: ScrapedImage[];
  textContent: string;
  markdown: string;
  wordCount: number;
  fetchTimeMs: number;
}

interface SearchResultItem {
  success: boolean;
  data?: ScrapedPage;
  error?: string;
  searchQuery: string;
}

type FormatMode = "markdown" | "json";

export function WebScraper() {
  const [url, setUrl] = useState("");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"url" | "search">("url");
  const [format, setFormat] = useState<FormatMode>("markdown");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ScrapedPage | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [copied, setCopied] = useState(false);

  const handleScrape = async () => {
    if (mode === "url" && !url.trim()) return;
    if (mode === "search" && !query.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);
    setSearchResults([]);

    try {
      const body =
        mode === "url" ? { url: url.trim() } : { query: query.trim(), maxResults: 5 };

      const response = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!data.success) {
        setError(data.error || "Scraping failed");
        return;
      }

      if (data.mode === "search") {
        setSearchResults(data.results || []);
      } else {
        setResult(data.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleDownload = (content: string, filename: string, ext: string) => {
    const blob = new Blob([content], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${filename}.${ext}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const formatContent = (page: ScrapedPage): string => {
    if (format === "json") {
      return JSON.stringify(page, null, 2);
    }
    return page.markdown;
  };

  const getFilename = (page: ScrapedPage): string => {
    const base = page.title
      ? page.title.replace(/[^a-zA-Z0-9]/g, "_").slice(0, 50)
      : new URL(page.url).hostname;
    return base;
  };

  const renderResult = (page: ScrapedPage, isSearchItem: boolean = false) => {
    const content = formatContent(page);
    const ext = format === "json" ? "json" : "md";

    return (
      <div
        className={`${isSearchItem ? "p-4 bg-white/5 rounded-lg border border-white/10" : "space-y-4"}`}
      >
        {!isSearchItem && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-base truncate">
                {page.title || "Untitled"}
              </h3>
              <a
                href={page.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-violet-400 hover:underline inline-flex items-center gap-1 mt-0.5"
              >
                {page.url.slice(0, 80)}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex bg-white/5 rounded-lg border border-white/10 p-0.5">
                <button
                  onClick={() => setFormat("markdown")}
                  className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                    format === "markdown"
                      ? "bg-violet-500/20 text-violet-400"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <FileText className="w-3 h-3 inline mr-1" />
                  MD
                </button>
                <button
                  onClick={() => setFormat("json")}
                  className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                    format === "json"
                      ? "bg-violet-500/20 text-violet-400"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <FileCode className="w-3 h-3 inline mr-1" />
                  JSON
                </button>
              </div>
              <button
                onClick={() => handleCopy(content)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                title="Copy to clipboard"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4 text-muted-foreground" />
                )}
              </button>
              <button
                onClick={() => handleDownload(content, getFilename(page), ext)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                title={`Download as .${ext}`}
              >
                <Download className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        )}

        {isSearchItem && (
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="min-w-0 flex-1">
              <h4 className="font-medium text-sm truncate">
                {page.title || "Untitled"}
              </h4>
              <a
                href={page.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-violet-400 hover:underline inline-flex items-center gap-1"
              >
                {page.url.slice(0, 60)}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => handleCopy(content)}
                className="p-1.5 rounded hover:bg-white/10 transition-colors"
                title="Copy"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-green-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                )}
              </button>
              <button
                onClick={() =>
                  handleDownload(content, getFilename(page), ext)
                }
                className="p-1.5 rounded hover:bg-white/10 transition-colors"
                title={`Download as .${ext}`}
              >
                <Download className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </div>
          </div>
        )}

        {!isSearchItem && page.metaDescription && (
          <p className="text-sm text-muted-foreground bg-white/5 rounded-lg p-3 border border-white/5">
            {page.metaDescription}
          </p>
        )}

        {!isSearchItem && (
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <FileText className="w-3 h-3" />
              {page.wordCount.toLocaleString()} words
            </span>
            <span className="flex items-center gap-1">
              <Terminal className="w-3 h-3" />
              {page.fetchTimeMs}ms
            </span>
            <span className="flex items-center gap-1">
              <ListTree className="w-3 h-3" />
              {page.headings.length} headings
            </span>
            <span className="flex items-center gap-1">
              <ExternalLink className="w-3 h-3" />
              {page.links.length} links
            </span>
          </div>
        )}

        <div className="max-h-[500px] overflow-y-auto rounded-lg border border-white/10 bg-black/20 p-4">
          {format === "markdown" ? (
            <pre className="text-sm text-foreground whitespace-pre-wrap font-mono leading-relaxed">
              {content.slice(0, 50_000)}
            </pre>
          ) : (
            <pre className="text-sm text-foreground font-mono leading-relaxed">
              {content.slice(0, 50_000)}
            </pre>
          )}
        </div>

        {!isSearchItem && page.paragraphs.length > 0 && (
          <details className="text-sm">
            <summary className="cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
              Show paragraph preview ({page.paragraphs.length} paragraphs)
            </summary>
            <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
              {page.paragraphs.slice(0, 20).map((p, i) => (
                <p key={i} className="text-muted-foreground text-xs p-2 bg-white/5 rounded">
                  {p.slice(0, 300)}
                  {p.length > 300 ? "..." : ""}
                </p>
              ))}
            </div>
          </details>
        )}
      </div>
    );
  };

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-violet-500" />
          Web Scraper
        </CardTitle>
        <CardDescription>
          Scrape any webpage as Markdown or JSON &mdash; no LLM required
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs
          value={mode}
          onValueChange={(v) => setMode(v as "url" | "search")}
          className="w-full"
        >
          <TabsList className="bg-white/5 border border-white/10">
            <TabsTrigger
              value="url"
              className="data-[state=active]:bg-violet-500/20 data-[state=active]:text-violet-400"
            >
              Single URL
            </TabsTrigger>
            <TabsTrigger
              value="search"
              className="data-[state=active]:bg-violet-500/20 data-[state=active]:text-violet-400"
            >
              Search &amp; Scrape
            </TabsTrigger>
          </TabsList>

          <TabsContent value="url" className="mt-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="https://example.com/article"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleScrape()}
                className="bg-white/5 border-white/10 flex-1 font-mono text-sm"
              />
              <Button
                onClick={handleScrape}
                disabled={loading || !url.trim()}
                className="w-full sm:w-auto"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Globe className="w-4 h-4" />
                )}
                Scrape
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="search" className="mt-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="Search topic to find and scrape pages..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleScrape()}
                className="bg-white/5 border-white/10 flex-1"
              />
              <Button
                onClick={handleScrape}
                disabled={loading || !query.trim()}
                className="w-full sm:w-auto"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                Search &amp; Scrape
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            {mode === "search" ? "Searching and scraping pages..." : "Scraping page..."}
          </div>
        )}

        {result && !loading && renderResult(result)}

        {searchResults.length > 0 && !loading && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Scraped {searchResults.filter((r) => r.success).length} of{" "}
              {searchResults.length} results
            </p>
            {searchResults
              .filter((r) => r.success)
              .map((r, i) => (
                <div key={i}>{r.data && renderResult(r.data, true)}</div>
              ))}
            {searchResults.filter((r) => !r.success).length > 0 && (
              <details className="text-sm">
                <summary className="cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
                  Failed scrapes ({searchResults.filter((r) => !r.success).length})
                </summary>
                <div className="mt-2 space-y-1">
                  {searchResults
                    .filter((r) => !r.success)
                    .map((r, i) => (
                      <p key={i} className="text-xs text-red-400">
                        {r.searchQuery}: {r.error}
                      </p>
                    ))}
                </div>
              </details>
            )}
          </div>
        )}

        {!result && searchResults.length === 0 && !loading && !error && (
          <div className="text-center py-12 text-muted-foreground">
            <Globe className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>
              {mode === "url"
                ? "Enter a URL above to scrape its content"
                : "Enter a search query to find and scrape pages"}
            </p>
            <p className="text-xs mt-1">
              Results come as {format === "markdown" ? "Markdown" : "JSON"} &mdash;
              no LLM used
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
