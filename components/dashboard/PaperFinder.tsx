"use client";

import { useState } from "react";
import { Search, FileText, ExternalLink, Loader2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface Paper {
  title: string;
  authors: string;
  source: string;
  year: string;
  url: string;
  snippet: string;
  relevanceScore: number;
}

export function PaperFinder() {
  const [query, setQuery] = useState("");
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState("");
  const [totalFound, setTotalFound] = useState(0);
  const [filteredCount, setFilteredCount] = useState(0);

  const searchPapers = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setPapers([]);
    setNote("");
    
    try {
      const response = await fetch("/api/research-papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, maxResults: 10 }),
      });
      
      const data = await response.json();
      setPapers(data.papers || []);
      setNote(data.note || "");
      setTotalFound(data.totalFound || 0);
      setFilteredCount(data.filteredCount || 0);
    } catch (error) {
      console.error("Search error:", error);
      setNote("Failed to search papers");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-violet-500" />
          Research Paper Finder
        </CardTitle>
        <CardDescription>
          Find real academic papers from arXiv, IEEE, Springer, Nature, PubMed and more
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="Enter research topic (e.g., machine learning healthcare)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && searchPapers()}
            className="bg-white/5 border-white/10 flex-1"
          />
          <Button onClick={searchPapers} disabled={loading} className="w-full sm:w-auto">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </Button>
        </div>

        {note && (
          <p className="text-sm text-muted-foreground">{note}</p>
        )}

        {totalFound > 0 && (
          <p className="text-xs text-muted-foreground">
            Found {totalFound} results → {filteredCount} academic papers
          </p>
        )}

        <div className="space-y-3 max-h-[400px] overflow-y-auto">
          {papers.map((paper, i) => (
            <div
              key={i}
              className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm line-clamp-2">{paper.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {paper.authors} • {paper.source} • {paper.year}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {paper.snippet}
                  </p>
                </div>
                <a
                  href={paper.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0"
                >
                  <ExternalLink className="w-4 h-4 text-violet-500" />
                </a>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-xs px-2 py-0.5 rounded ${
                  paper.relevanceScore >= 70 ? 'bg-green-500/20 text-green-400' :
                  paper.relevanceScore >= 50 ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {paper.relevanceScore}% relevance
                </span>
              </div>
            </div>
          ))}

          {papers.length === 0 && !loading && query && (
            <p className="text-center text-muted-foreground py-8">
              No papers found. Try a different search term.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
