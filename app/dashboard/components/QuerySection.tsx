"use client";

import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2, Clock, Sparkles } from "lucide-react";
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
    <div className="glass-card border-white/5 bg-gradient-to-b from-white/5 to-transparent">
      <div className="pb-2">
        <div className="flex items-center gap-2 text-lg">
          <Sparkles className="w-5 h-5 text-violet-500" />
          Research
        </div>
        <p className="text-sm text-muted-foreground">
          Ask anything about AI, finance, health, science...
        </p>
      </div>
      <div className="space-y-4">
        <div className="relative">
          {validationError && (
            <p className="text-xs text-red-500 mb-2">{validationError}</p>
          )}
          <Input
            placeholder="Ask anything..."
            value={query}
            onChange={(e) => {
              onQueryChange(e.target.value);
            }}
            onKeyDown={(e) => e.key === "Enter" && !isLoading && onSearch()}
            className="bg-white/5 border-white/10 focus:border-violet-500/50 text-base py-5"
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

        <div className="flex items-center justify-between pt-2 border-t border-white/05">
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

            <Badge variant="outline" className="gap-1 h-8 text-xs">
              <Clock className="w-3 h-3" />
              ~{getEstimatedTime()} min
            </Badge>
          </div>

          <Button
            size="sm"
            className="bg-violet-600 hover:bg-violet-500"
            onClick={onSearch}
            disabled={isLoading || !query.trim()}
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
    </div>
  );
}