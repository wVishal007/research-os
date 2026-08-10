"use client";

import { memo, useState } from "react";
import { History, Globe, Clock, Search, ChevronLeft, ChevronRight } from "lucide-react";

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

const PAGE_SIZE = 5;

export const HistoryList = memo(function HistoryList({ history, onLoad }: HistorySectionProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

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

  const normalizedSearch = search.trim().toLowerCase();
  const filtered = normalizedSearch
    ? history.filter((item) => item.query.toLowerCase().includes(normalizedSearch))
    : history;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="neon-card rounded-xl p-4">
      <div className="flex items-center gap-2 text-sm mb-3" style={{ fontFamily: "var(--font-orbitron)" }}>
        <History className="w-4 h-4 text-violet-400" />
        <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent font-semibold">
          Research History
        </span>
      </div>
      <div className="relative mb-2">
        <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search history..."
          className="w-full pl-8 pr-2 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-violet-500/40 placeholder:text-muted-foreground"
        />
      </div>
      <div className="space-y-2 max-h-48 md:max-h-60 overflow-auto pr-1">
        {visible.length === 0 ? (
          <p className="text-center text-xs text-muted-foreground py-4">No matches found.</p>
        ) : (
          visible.map((item) => (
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
          ))
        )}
      </div>
      {filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-between mt-3">
          <span className="text-[10px] text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "item" : "items"}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="p-1 rounded-md bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] text-muted-foreground">{safePage}/{totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="p-1 rounded-md bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-colors"
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
HistoryList.displayName = "HistoryList";
