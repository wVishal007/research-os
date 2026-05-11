"use client";

import { History, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface HistoryItem {
  _id: string;
  query: string;
  createdAt: string;
  confidenceScore: number;
  published?: boolean;
}

interface HistorySectionProps {
  history: HistoryItem[];
  onLoad?: (id: string) => void;
}

export function HistoryList({ history, onLoad }: HistorySectionProps) {
  if (!history || history.length === 0) {
    return (
      <Card className="glass-card border-white/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-violet-500" />
            Research History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground text-sm">
            No history yet. Complete a research to see it here.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5 text-violet-500" />
          Research History
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 max-h-48 overflow-auto">
        {history.map((item) => (
          <div
            key={item._id}
            className="p-2 bg-white/5 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
            onClick={() => onLoad?.(item._id)}
          >
            <p className="text-sm truncate">{item.query}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-muted-foreground">
                {new Date(item.createdAt).toLocaleDateString()}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded ${item.confidenceScore >= 70 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                {item.confidenceScore}%
              </span>
              {item.published && (
                <Globe className="w-3 h-3 text-blue-400" />
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}