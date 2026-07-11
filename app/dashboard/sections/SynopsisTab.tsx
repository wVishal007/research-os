"use client";

import { Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { safeRender } from "@/lib/utils/formatting";
import { ResearchResult } from "@/lib/types/dashboard";
import { Markdown } from "@/components/ui/markdown";

interface SynopsisTabProps {
  result: ResearchResult;
}

export function SynopsisTab({ result }: SynopsisTabProps) {
  const synopsis = result.synopsis;

  return (
    <Card className="bg-transparent md:bg-card border-0 md:border-white/10 shadow-none md:shadow-sm md:neon-card rounded-xl">
      <CardHeader className="p-3 md:p-6">
        <CardTitle style={{ fontFamily: "var(--font-orbitron)" }}>
          <span className="bg-gradient-to-r from-pink-400 to-violet-400 bg-clip-text text-transparent">
            {synopsis?.title || "Research Synopsis"}
          </span>
        </CardTitle>
        <CardDescription>Concise overview of the dissertation</CardDescription>
      </CardHeader>
      <CardContent className="p-3 pt-0 md:p-6 md:pt-0 space-y-3 md:space-y-4">
        <div className="p-4 rounded-lg bg-gradient-to-r from-cyan-500/5 to-purple-500/5 border border-white/5">
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(0,245,255,0.6)]" />
            Introduction
          </h4>
          <Markdown content={synopsis?.introduction || "No introduction available"} className="text-sm" />
        </div>

        <div className="p-4 rounded-lg bg-gradient-to-r from-purple-500/5 to-pink-500/5 border border-white/5">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_6px_rgba(139,92,246,0.6)]" />
            Objectives
          </h4>
          <ul className="space-y-2">
            {synopsis?.objectives?.map((obj, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <Target className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
                {safeRender(obj)}
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 rounded-lg bg-gradient-to-r from-pink-500/5 to-cyan-500/5 border border-white/5">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-400 shadow-[0_0_6px_rgba(255,0,255,0.6)]" />
            Chapter Plan
          </h4>
          <div className="space-y-3">
            {synopsis?.chapterPlan?.map((ch, idx) => (
              <div key={idx} className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-all duration-200 border border-transparent hover:border-pink-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-pink-400 shrink-0">CH.{idx + 1}</span>
                  <p className="text-sm font-medium">{ch.title}</p>
                </div>
                <Markdown content={ch.description} className="text-xs text-muted-foreground ml-6" />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
