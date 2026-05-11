"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Loader2,
  ArrowRight,
  Clock,
  Zap,
  X,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface QueryInputProps {
  onSubmit: (query: string, depth: string) => void;
  isLoading?: boolean;
  testMode?: boolean;
  onTestModeToggle?: (enabled: boolean) => void;
}

const depthOptions = [
  { value: "basic", label: "Basic", description: "Quick overview", time: "~1 min" },
  { value: "medium", label: "Medium", description: "Standard analysis", time: "~2-3 min" },
  { value: "deep", label: "Deep", description: "Comprehensive", time: "~3-5 min" },
];

export function QueryInput({
  onSubmit,
  isLoading = false,
  testMode = false,
  onTestModeToggle,
}: QueryInputProps) {
  const [query, setQuery] = useState("");
  const [depth, setDepth] = useState("medium");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(() => {
    if (!query.trim()) {
      setError("Please enter a research question");
      return;
    }
    if (query.length < 5) {
      setError("Question must be at least 5 characters");
      return;
    }
    setError(null);
    onSubmit(query, depth);
  }, [query, depth, onSubmit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !isLoading) {
        handleSubmit();
      }
    },
    [handleSubmit, isLoading],
  );

  const selectedDepth = depthOptions.find((d) => d.value === depth);

  return (
    <Card className="glass-card border-white/5">
      <CardContent className="p-4">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute -top-6 left-0 text-xs text-red-500"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="What would you like to research?"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setError(null);
                  }}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  className="pl-10 pr-10 bg-white/5 border-white/10 focus:border-violet-500/50 h-12 text-base"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    disabled={isLoading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/10"
                  >
                    <X className="w-3 h-3 text-muted-foreground" />
                  </button>
                )}
              </div>
            </div>
            <Button
              onClick={handleSubmit}
              disabled={isLoading || !query.trim()}
              size="lg"
              className="h-12 px-6 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Research</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Select value={depth} onValueChange={setDepth} disabled={isLoading}>
                <SelectTrigger className="w-full sm:w-[140px] bg-white/5 border-white/10">
                  <SelectValue placeholder="Depth" />
                </SelectTrigger>
                <SelectContent>
                  {depthOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center justify-between w-full gap-4">
                        <span>{option.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {option.time}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedDepth && (
                <div className="text-xs text-muted-foreground">
                  {selectedDepth.description} • ~{selectedDepth.time}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onTestModeToggle?.(!testMode)}
                className={`gap-2 ${testMode ? "text-green-500 border-green-500/50" : ""}`}
              >
                <Zap className={`w-3 h-3 ${testMode ? "text-green-500" : ""}`} />
                {testMode ? "Test ON" : "Test OFF"}
              </Button>
            </div>
          </div>

          <AnimatePresence>
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="pt-2"
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Analyzing: "{query}"</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}

export default QueryInput;