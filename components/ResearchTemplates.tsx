"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen, TrendingUp, Target, Cpu, Heart, Scale, Rocket, Leaf,
  ChevronRight, X, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RESEARCH_TEMPLATES, type ResearchTemplate } from "@/lib/templates";
import { ResearchDepth } from "@/lib/types/research";

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  BookOpen, TrendingUp, Target, Cpu, Heart, Scale, Rocket, Leaf,
};

const COLOR_MAP: Record<string, { bg: string; border: string; text: string; glow: string }> = {
  violet: { bg: "bg-violet-500/10", border: "border-violet-500/20", text: "text-violet-400", glow: "hover:shadow-violet-500/10" },
  emerald: { bg: "bg-emerald-500/10", border: "border-emerald-500/20", text: "text-emerald-400", glow: "hover:shadow-emerald-500/10" },
  amber: { bg: "bg-amber-500/10", border: "border-amber-500/20", text: "text-amber-400", glow: "hover:shadow-amber-500/10" },
  cyan: { bg: "bg-cyan-500/10", border: "border-cyan-500/20", text: "text-cyan-400", glow: "hover:shadow-cyan-500/10" },
  rose: { bg: "bg-rose-500/10", border: "border-rose-500/20", text: "text-rose-400", glow: "hover:shadow-rose-500/10" },
  orange: { bg: "bg-orange-500/10", border: "border-orange-500/20", text: "text-orange-400", glow: "hover:shadow-orange-500/10" },
  purple: { bg: "bg-purple-500/10", border: "border-purple-500/20", text: "text-purple-400", glow: "hover:shadow-purple-500/10" },
  green: { bg: "bg-green-500/10", border: "border-green-500/20", text: "text-green-400", glow: "hover:shadow-green-500/10" },
};

interface ResearchTemplatesProps {
  onSelectTemplate: (template: ResearchTemplate, query: string, depth: ResearchDepth) => void;
  isLoading: boolean;
}

export function ResearchTemplates({ onSelectTemplate, isLoading }: ResearchTemplatesProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [customQuery, setCustomQuery] = useState("");
  const expanded = RESEARCH_TEMPLATES.find((t) => t.id === expandedId);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm" style={{ fontFamily: "var(--font-orbitron)" }}>
        <Sparkles className="w-4 h-4 text-cyan-400" />
        <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent font-semibold">
          Quick Start Templates
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Pick a research template or start from scratch.
      </p>

      <div className="grid grid-cols-2 gap-2">
        {RESEARCH_TEMPLATES.map((template) => {
          const Icon = ICON_MAP[template.icon] || BookOpen;
          const colors = COLOR_MAP[template.color] || COLOR_MAP.violet;
          const isExpanded = expandedId === template.id;

          return (
            <motion.button
              key={template.id}
              layout
              onClick={() => {
                if (isLoading) return;
                setExpandedId(isExpanded ? null : template.id);
                setCustomQuery("");
              }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className={`relative p-3 rounded-lg border text-left transition-all duration-200 ${colors.glow} hover:shadow-lg ${
                isExpanded
                  ? `${colors.bg} ${colors.border} ring-1 ring-${template.color}-500/30`
                  : `bg-white/[0.02] border-white/5 hover:${colors.bg} hover:${colors.border}`
              }`}
              disabled={isLoading}
            >
              <div className="flex items-start gap-2.5">
                <div className={`p-1.5 rounded-md ${colors.bg} ${colors.border} border shrink-0`}>
                  <Icon className={`w-3.5 h-3.5 ${colors.text}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">{template.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                    {template.description}
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Expanded Template Panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{expanded.name}</h3>
                <button
                  onClick={() => setExpandedId(null)}
                  className="p-1 rounded-full hover:bg-white/10 text-muted-foreground"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>

              <p className="text-xs text-muted-foreground">{expanded.description}</p>

              <div className="flex flex-wrap gap-1.5">
                {expanded.tags.map((tag) => (
                  <span key={tag} className="px-2 py-0.5 text-[10px] rounded-full bg-white/5 text-muted-foreground border border-white/5">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Try these queries</p>
                {expanded.suggestedQueries.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setCustomQuery(q);
                    }}
                    className="w-full text-left px-3 py-2 text-xs rounded-lg bg-white/[0.03] border border-white/5 hover:bg-violet-500/10 hover:border-violet-500/20 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="Or type your own query..."
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && customQuery.trim().length >= 5) {
                      onSelectTemplate(expanded, customQuery, expanded.defaultDepth);
                    }
                  }}
                  className="neon-input text-xs h-9"
                  disabled={isLoading}
                />
                <Button
                  size="sm"
                  onClick={() => {
                    if (customQuery.trim().length >= 5) {
                      onSelectTemplate(expanded, customQuery, expanded.defaultDepth);
                    }
                  }}
                  disabled={isLoading || customQuery.trim().length < 5}
                  className="bg-gradient-to-r from-violet-600 to-purple-600 h-9 px-3"
                >
                  <ChevronRight className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
