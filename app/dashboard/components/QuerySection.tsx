"use client";

import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2, Clock, Sparkles, Search } from "lucide-react";
import { ResearchDepth } from "@/lib/types/dashboard";

export interface QuerySectionProps {
  query: string;
  onQueryChange: (query: string) => void;
  depth: ResearchDepth;
  onDepthChange: (depth: ResearchDepth) => void;
  isLoading: boolean;
  validationError: string | null;
  onSearch: () => void;
}

const SUGGESTIONS = ["AI in healthcare", "Future of jobs", "Climate change"];

export function QuerySection({
  query,
  onQueryChange,
  depth,
  onDepthChange,
  isLoading,
  validationError,
  onSearch,
}: QuerySectionProps) {
  const getEstimatedTime = () => {
    if (depth === "deep") return "3-5";
    if (depth === "medium") return "2-3";
    return "1-2";
  };

  return (
    <div className="neon-card rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm" style={{ fontFamily: "var(--font-orbitron)" }}>
        <Sparkles className="w-4 h-4 text-cyan-400" />
        <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent font-semibold">
          Neural Query
        </span>
      </div>
      <p className="text-xs text-muted-foreground">Ask anything about AI, finance, health, science...</p>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        {validationError && <p className="text-xs text-red-400 mb-1">{validationError}</p>}
        <Input
          placeholder="Enter your research query..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !isLoading && onSearch()}
          className="neon-input pl-9 text-base py-5"
          disabled={isLoading}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((suggestion, idx) => (
          <motion.button
            key={idx}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onQueryChange(suggestion)}
            className="px-3 py-1.5 text-xs bg-white/5 hover:bg-violet-500/20 border border-white/10 rounded-full transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
          >
            {suggestion}
          </motion.button>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <div className="flex items-center gap-2">
          <Select value={depth} onValueChange={(v) => onDepthChange(v as ResearchDepth)} disabled={isLoading}>
            <SelectTrigger className="w-full sm:w-[120px] h-8 bg-white/5 border-white/10 text-xs">
              <SelectValue placeholder="Depth" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="basic">Basic</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="deep">Deep</SelectItem>
            </SelectContent>
          </Select>
          <Badge variant="outline" className="gap-1 h-8 text-xs border-cyan-500/30 text-cyan-400">
            <Clock className="w-3 h-3" />
            ~{getEstimatedTime()} min
          </Badge>
        </div>

        <Button
          size="sm"
          onClick={onSearch}
          disabled={isLoading || !query.trim()}
          className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              Search
              <ArrowRight className="w-4 h-4 ml-1" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
