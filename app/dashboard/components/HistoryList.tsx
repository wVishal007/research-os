"use client";

import { History, Globe, Clock } from "lucide-react";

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
      <div className="neon-card rounded-xl p-4">
        <div className="flex items-center gap-2 text-sm mb-3" style={{ fontFamily: "var(--font-orbitron)" }}>
          <History className="w-4 h-4 text-violet-400" />
          <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent font-semibold">
            Research History
          </span>
        </div>
        <div className="text-center py-6 text-muted-foreground text-sm">
          <History className="w-8 h-8 mx-auto mb-2 opacity-30" />
          No history yet.
        </div>
      </div>
    );
  }

  return (
    <div className="neon-card rounded-xl p-4">
      <div className="flex items-center gap-2 text-sm mb-3" style={{ fontFamily: "var(--font-orbitron)" }}>
        <History className="w-4 h-4 text-violet-400" />
        <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent font-semibold">
          Research History
        </span>
      </div>
      <div className="space-y-2 max-h-48 md:max-h-60 overflow-auto pr-1">
        {history.map((item) => (
          <div
            key={item._id}
            className="p-2.5 bg-white/5 rounded-lg hover:bg-violet-500/10 cursor-pointer transition-all duration-200 border border-transparent hover:border-violet-500/30 group"
            onClick={() => onLoad?.(item._id)}
          >
            <p className="text-sm truncate group-hover:text-violet-300 transition-colors">{item.query}</p>
            <div className="flex items-center gap-2 mt-1">
              <Clock className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleDateString()}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded ${
                item.confidenceScore >= 70
                  ? "bg-green-500/20 text-green-400 neon-glow-green"
                  : "bg-yellow-500/20 text-yellow-400"
              }`}>
                {item.confidenceScore}%
              </span>
              {item.published && <Globe className="w-3 h-3 text-cyan-400" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
