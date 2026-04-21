"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, BookOpen, Calendar, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Source {
  id?: number;
  title?: string;
  url?: string;
  authors?: string[];
  year?: number;
  reliability?: number;
}

interface SourcesListProps {
  sources?: Source[];
  maxDisplay?: number;
}

export function SourcesList({ sources = [], maxDisplay = 10 }: SourcesListProps) {
  const displaySources = sources.slice(0, maxDisplay);
  const remainingCount = sources.length - maxDisplay;

  const getDomain = (url?: string) => {
    if (!url) return "";
    try {
      const domain = new URL(url).hostname;
      return domain.replace("www.", "");
    } catch {
      return "";
    }
  };

  const getReliabilityColor = (score?: number) => {
    if (!score) return "outline";
    if (score >= 80) return "success";
    if (score >= 60) return "warning";
    return "destructive";
  };

  const getReliabilityLabel = (score?: number) => {
    if (!score) return "N/A";
    if (score >= 80) return "High";
    if (score >= 60) return "Medium";
    return "Low";
  };

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <BookOpen className="w-4 h-4 text-blue-500" />
          Sources ({sources.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {displaySources.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No sources available</p>
          </div>
        ) : (
          <div className="space-y-2">
            {displaySources.map((source, index) => {
              const domain = getDomain(source.url);
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-muted-foreground">
                          {index + 1}.
                        </span>
                        {source.reliability !== undefined && (
                          <Badge variant={getReliabilityColor(source.reliability) as "default" | "success" | "warning" | "destructive" | "outline"}>
                            {getReliabilityLabel(source.reliability)}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm font-medium line-clamp-2">{source.title}</p>
                      {source.authors && source.authors.length > 0 && (
                        <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                          <User className="w-3 h-3" />
                          <span className="truncate">
                            {source.authors.join(", ")}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        {source.year && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>{source.year}</span>
                          </div>
                        )}
                        {domain && (
                          <span className="truncate">{domain}</span>
                        )}
                      </div>
                    </div>
                    {source.url && (
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 p-2 rounded-lg hover:bg-white/10 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <ExternalLink className="w-4 h-4 text-muted-foreground" />
                      </a>
                    )}
                  </div>
                </motion.div>
              );
            })}
            {remainingCount > 0 && (
              <div className="text-center py-2 text-sm text-muted-foreground">
                +{remainingCount} more sources
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default SourcesList;