"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FileText, ChevronDown, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";

interface Section {
  title: string;
  content: string;
}

interface ExecutiveSummaryCardProps {
  title?: string;
  summary?: string;
  sections?: Section[];
}

const sectionIcons: Record<string, string> = {
  introduction: "intro",
  methodology: "methods",
  results: "results",
  discussion: "discussion",
  conclusion: "conclusion",
};

export function ExecutiveSummaryCard({
  title,
  summary,
  sections = [],
}: ExecutiveSummaryCardProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (index: number) => {
    const key = `section-${index}`;
    setExpandedSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const getSectionIcon = (sectionTitle: string) => {
    const key = sectionTitle.toLowerCase().replace(/\s+/g, "_");
    return sectionIcons[key] || "default";
  };

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <FileText className="w-4 h-4 text-violet-500" />
          Executive Summary
        </CardTitle>
        {title && (
          <p className="text-lg font-semibold mt-2">{title}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {summary && (
          <div className="p-4 rounded-lg bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {summary}
            </p>
          </div>
        )}

        {sections.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium">
              Detailed Sections ({sections.length})
            </p>
            {sections.slice(0, 6).map((section, index) => {
              const isExpanded = expandedSections[`section-${index}`] || false;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-lg border border-white/5 overflow-hidden"
                >
                  <button
                    onClick={() => toggleSection(index)}
                    className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors text-left"
                  >
                    <span className="text-sm font-medium">{section.title}</span>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    )}
                  </button>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-3 pt-0 text-sm text-muted-foreground whitespace-pre-wrap">
                          {section.content}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default ExecutiveSummaryCard;