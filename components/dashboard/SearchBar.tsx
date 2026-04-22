"use client";

import { Search, Loader2, Zap, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { ResearchDepth } from "@/lib/types/dashboard";

interface SearchBarProps {
  query: string;
  depth: ResearchDepth;
  isLoading: boolean;
  validationError: string | null;
  onQueryChange: (query: string) => void;
  onDepthChange: (depth: ResearchDepth) => void;
  onSubmit: () => void;
}

export function SearchBar({
  query,
  depth,
  isLoading,
  validationError,
  onQueryChange,
  onDepthChange,
  onSubmit,
}: SearchBarProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isLoading) onSubmit();
  };

  const getEstimatedTime = () => {
    if (depth === "deep") return "3-5";
    if (depth === "medium") return "2-3";
    return "1-2";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="What would you like to research?"
            value={query}
            onChange={(e) => {
              onQueryChange(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            className="pl-10 h-12 text-lg bg-white/5 border-white/10 focus:border-violet-500/50"
          />
        </div>

        <Select value={depth} onValueChange={(v) => onDepthChange(v as ResearchDepth)} disabled={isLoading}>
          <SelectTrigger className="w-full sm:w-[180px] h-12 bg-white/5 border-white/10">
            <Zap className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="basic">Basic (1 iteration)</SelectItem>
            <SelectItem value="medium">Medium (2 iterations)</SelectItem>
            <SelectItem value="deep">Deep (3 iterations)</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={onSubmit} disabled={isLoading} size="lg" className="h-12 px-8">
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Researching...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              Research
            </>
          )}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant="outline" className="gap-1">
          <Clock className="w-3 h-3" />~{getEstimatedTime()} min
        </Badge>
      </div>

      {validationError && (
        <p className="text-sm text-red-500">{validationError}</p>
      )}
    </div>
  );
}
