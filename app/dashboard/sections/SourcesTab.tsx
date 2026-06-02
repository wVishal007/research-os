"use client";

import { Database, BookOpen, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { safeRender, getCredibilityBadge } from "@/lib/utils/formatting";
import { ResearchResult } from "@/lib/types/dashboard";

interface SourcesTabProps {
  result: ResearchResult;
}

export function SourcesTab({ result }: SourcesTabProps) {
  const sources = result.sources || [];

  const getSourceTitle = (source: any): string => {
    if (typeof source === "string") return source;
    return source?.title || source?.name || "";
  };

  const getSourceUrl = (source: any): string | null => {
    if (typeof source === "string") {
      const match = source.match(/(https?:\/\/[^\s]+)/);
      return match?.[1] || null;
    }
    return source?.url || null;
  };

  const getSourceSnippet = (source: any): string | null => {
    if (typeof source === "string") return null;
    return source?.snippet || source?.description || null;
  };

  return (
    <Card className="bg-transparent md:bg-card border-0 md:border-white/10 shadow-none md:shadow-sm md:neon-card rounded-xl">
      <CardHeader className="p-3 md:p-6">
        <CardTitle className="flex items-center gap-2" style={{ fontFamily: "var(--font-orbitron)" }}>
          <Database className="w-5 h-5 text-cyan-400" />
          <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Sources & References</span>
        </CardTitle>
        <CardDescription>{sources.length} sources analyzed</CardDescription>
      </CardHeader>
      <CardContent className="p-3 pt-0 md:p-6 md:pt-0 space-y-3 md:space-y-4">
        {sources.length > 0 ? (
          <div className="space-y-3">
            {sources.map((source, i) => {
              const title = getSourceTitle(source);
              const url = getSourceUrl(source);
              const snippet = getSourceSnippet(source);

              return (
                <div key={i} className="p-2 md:p-3 bg-white/5 rounded-lg hover:bg-violet-500/10 transition-all duration-200 border border-transparent hover:border-violet-500/30">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground shrink-0 font-mono">[{i + 1}]</span>
                        {url ? (
                          <a href={url} target="_blank" rel="noopener noreferrer"
                            className="text-sm text-cyan-400 font-medium hover:text-cyan-300 hover:underline transition-colors truncate inline-flex items-center gap-1">
                            {title || url}
                            <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                          </a>
                        ) : (
                          <span className="text-sm text-cyan-400 font-medium truncate">{title}</span>
                        )}
                      </div>
                      {url && (
                        <a href={url} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-muted-foreground hover:text-cyan-400 transition-colors block mt-0.5 truncate">
                          {url}
                        </a>
                      )}
                      {snippet && <p className="text-xs text-muted-foreground/70 mt-1 line-clamp-2">{snippet}</p>}
                    </div>
                    <Badge variant="outline" className={`text-xs shrink-0 ${
                      getCredibilityBadge(result.sourceReliability ?? 50).label === "HIGH" ? "border-green-500/50 text-green-400" :
                      getCredibilityBadge(result.sourceReliability ?? 50).label === "MEDIUM" ? "border-yellow-500/50 text-yellow-400" :
                      "border-red-500/50 text-red-400"
                    }`}>
                      {getCredibilityBadge(result.sourceReliability ?? 50).label}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Database className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No sources available</p>
            <p className="text-xs mt-1">Sources will appear after research completes</p>
          </div>
        )}

        {result.report?.references && result.report.references.length > 0 && (
          <div className="pt-3 md:pt-4 border-t border-white/5">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-purple-400" />
              References
            </h4>
            <ul className="space-y-2">
              {result.report.references.map((ref, i) => (
                <li key={i} className="text-sm text-muted-foreground">{safeRender(ref)}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
