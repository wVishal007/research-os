"use client";

import { Database, BookOpen, ExternalLink } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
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
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-500" />
          Sources & References
        </CardTitle>
        <CardDescription>{sources.length} sources analyzed</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {sources.length > 0 ? (
          <div className="space-y-3">
            {sources.map((source, i) => {
              const title = getSourceTitle(source);
              const url = getSourceUrl(source);
              const snippet = getSourceSnippet(source);

              return (
                <div
                  key={i}
                  className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground shrink-0">[{i + 1}]</span>
                        {url ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-400 font-medium hover:text-blue-300 hover:underline transition-colors truncate inline-flex items-center gap-1"
                          >
                            {title || url}
                            <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                          </a>
                        ) : (
                          <span className="text-sm text-blue-400 font-medium truncate">
                            {title}
                          </span>
                        )}
                      </div>
                      {url && (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-muted-foreground hover:text-blue-400 transition-colors block mt-0.5 truncate"
                        >
                          {url}
                        </a>
                      )}
                      {snippet && (
                        <p className="text-xs text-muted-foreground/70 mt-1 line-clamp-2">
                          {snippet}
                        </p>
                      )}
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {getCredibilityBadge(result.sourceReliability ?? 50).label}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Database className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No sources available</p>
            <p className="text-xs mt-1">Sources will appear after research completes</p>
          </div>
        )}

        {result.report?.references && result.report.references.length > 0 && (
          <div className="pt-4 border-t border-white/10">
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              References
            </h4>
            <ul className="space-y-2">
              {result.report.references.map((ref, i) => (
                <li key={i} className="text-sm text-muted-foreground">
                  {safeRender(ref)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
