"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, ArrowRight, Clock, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface CommandInputProps {
  query: string;
  onQueryChange: (query: string) => void;
  depth: string;
  onDepthChange: (depth: string) => void;
  isLoading: boolean;
  onSubmit: () => void;
  validationError?: string | null;
}

const SUGGESTIONS = [
  "AI in healthcare",
  "Future of jobs",
  "Climate change solutions",
  "Blockchain technology",
  "Quantum computing",
];

export function CommandInput({
  query,
  onQueryChange,
  depth,
  onDepthChange,
  isLoading,
  onSubmit,
  validationError,
}: CommandInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !isLoading) {
      e.preventDefault();
      onSubmit();
    }
  };

  const estimateTime = (d: string) => {
    switch (d) {
      case "deep": return "3-5";
      case "medium": return "2-3";
      default: return "1-2";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto"
    >
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 mb-4"
        >
          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
          <span className="text-xs font-medium text-violet-400">AI-Powered Research</span>
        </motion.div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
          What do you want to research today?
        </h2>
        <p className="text-sm text-[var(--muted-foreground)]">
          Ask anything about AI, finance, health, science...
        </p>
      </div>

      {/* Input Container */}
      <motion.div
        className={`relative rounded-2xl border transition-all duration-300 ${
          isFocused
            ? "border-violet-500/50 shadow-lg shadow-violet-500/10"
            : "border-[var(--border)]"
        } bg-[var(--card)]`}
        animate={isFocused ? { scale: 1.01 } : { scale: 1 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
      >
        {/* Gradient border effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-violet-500/20 via-purple-500/20 to-violet-500/20 opacity-0 transition-opacity duration-300 pointer-events-none" />

        <div className="p-4 md:p-6 space-y-4">
          {/* Main Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted-foreground)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about AI, finance, health..."
              disabled={isLoading}
              className="w-full pl-12 pr-32 py-4 md:py-5 bg-transparent text-base md:text-lg placeholder:text-[var(--muted-foreground)] focus:outline-none disabled:opacity-50"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <Button
                onClick={onSubmit}
                disabled={isLoading || !query.trim()}
                size="sm"
                className="bg-violet-600 hover:bg-violet-500"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Start</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Validation Error */}
          <AnimatePresence>
            {validationError && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="text-xs text-red-500 px-1"
              >
                {validationError}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-[var(--border)]" />
            <span className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-widest">
              Suggestions
            </span>
            <div className="flex-1 h-px bg-[var(--border)]" />
          </div>

          {/* Suggestion Chips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-2"
          >
            {SUGGESTIONS.map((suggestion, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onQueryChange(suggestion)}
                disabled={isLoading}
                className="px-3 py-1.5 text-xs font-medium rounded-full border border-[var(--border)] bg-[var(--muted)]/50 text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-violet-500/30 hover:bg-violet-500/10 transition-all duration-200 disabled:opacity-50"
              >
                {suggestion}
              </motion.button>
            ))}
          </motion.div>

          {/* Options Row */}
          <div className="flex items-center gap-3 pt-2">
            <Select value={depth} onValueChange={onDepthChange} disabled={isLoading}>
              <SelectTrigger className="w-full sm:w-[130px] bg-[var(--muted)]/50 border-[var(--border)]">
                <SelectValue placeholder="Depth" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="deep">Deep</SelectItem>
              </SelectContent>
            </Select>

            <Badge variant="outline" className="gap-1.5 py-1 px-2">
              <Clock className="w-3 h-3" />
              <span className="text-xs">~{estimateTime(depth)} min</span>
            </Badge>
          </div>
        </div>
      </motion.div>

      {/* Keyboard Hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-center text-[10px] text-[var(--muted-foreground)] mt-4"
      >
        Press <kbd className="px-1.5 py-0.5 rounded bg-[var(--muted)] text-[var(--foreground)]">Enter</kbd> to start
      </motion.p>
    </motion.div>
  );
}