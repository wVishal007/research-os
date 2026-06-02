"use client";

import { useState } from "react";
import { FileText, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { safeRender } from "@/lib/utils/formatting";
import { ResearchResult } from "@/lib/types/dashboard";

interface DissertationTabProps {
  result: ResearchResult;
  query?: string;
  onResultUpdate?: (result: ResearchResult) => void;
}

export function DissertationTab({ result, query, onResultUpdate }: DissertationTabProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const dissertation = result.dissertation;

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/dissertation", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          synthesisData: JSON.stringify({
            title: result.report?.title || query,
            executiveSummary: result.report?.executiveSummary || "",
            keyInsights: result.report?.keyFindings || [],
            sections: result.report?.detailedAnalysis ? [{ heading: "Analysis", content: result.report.detailedAnalysis }] : [],
          }),
          query,
        }),
      });
      const data = await response.json();
      if (data.success && data.dissertation) {
        onResultUpdate?.({ ...result, dissertation: data.dissertation });
      }
    } catch (error) { console.error("Generation error:", error); }
    finally { setIsGenerating(false); }
  };

  return (
    <Card className="bg-transparent md:bg-card border-0 md:border-white/10 shadow-none md:shadow-sm md:neon-card rounded-xl">
      <CardHeader className="p-3 md:p-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <CardTitle className="flex items-center gap-2" style={{ fontFamily: "var(--font-orbitron)" }}>
              <FileText className="w-5 h-5 text-purple-400" />
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Dissertation</span>
            </CardTitle>
            <CardDescription>Academic paper generated from research</CardDescription>
          </div>
          {!dissertation && (
            <Button variant="outline" size="sm" onClick={handleGenerate} disabled={isGenerating}
              className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10">
              <RefreshCw className={`w-4 h-4 mr-2 ${isGenerating ? "animate-spin" : ""}`} />
              {isGenerating ? "Generating..." : "Generate"}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-3 pt-0 md:p-6 md:pt-0">
        {dissertation ? (
          <Accordion type="single" collapsible className="w-full">
            {dissertation.title && (
              <div className="mb-4 p-3 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                <p className="text-sm font-medium">{dissertation.title}</p>
              </div>
            )}
            {dissertation.abstract && (
              <AccordionItem value="abstract">
                <AccordionTrigger className="border-l-2 border-purple-500/30 pl-3 text-left hover:text-purple-400 transition-colors">Abstract</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{safeRender(dissertation.abstract)}</p>
                </AccordionContent>
              </AccordionItem>
            )}
            {dissertation.introduction && (
              <AccordionItem value="introduction">
                <AccordionTrigger className="border-l-2 border-purple-500/30 pl-3 text-left hover:text-purple-400 transition-colors">Introduction</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{safeRender(dissertation.introduction)}</p>
                </AccordionContent>
              </AccordionItem>
            )}
            {dissertation.literatureReview && (
              <AccordionItem value="literature">
                <AccordionTrigger className="border-l-2 border-purple-500/30 pl-3 text-left hover:text-purple-400 transition-colors">Literature Review</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{safeRender(dissertation.literatureReview)}</p>
                </AccordionContent>
              </AccordionItem>
            )}
            {dissertation.methodology && (
              <AccordionItem value="methodology">
                <AccordionTrigger className="border-l-2 border-purple-500/30 pl-3 text-left hover:text-purple-400 transition-colors">Methodology</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{safeRender(dissertation.methodology)}</p>
                </AccordionContent>
              </AccordionItem>
            )}
            {dissertation.results && (
              <AccordionItem value="results">
                <AccordionTrigger className="border-l-2 border-purple-500/30 pl-3 text-left hover:text-purple-400 transition-colors">Results</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{safeRender(dissertation.results)}</p>
                </AccordionContent>
              </AccordionItem>
            )}
            {dissertation.discussion && (
              <AccordionItem value="discussion">
                <AccordionTrigger className="border-l-2 border-purple-500/30 pl-3 text-left hover:text-purple-400 transition-colors">Discussion</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{safeRender(dissertation.discussion)}</p>
                </AccordionContent>
              </AccordionItem>
            )}
            {dissertation.conclusion && (
              <AccordionItem value="conclusion">
                <AccordionTrigger className="border-l-2 border-purple-500/30 pl-3 text-left hover:text-purple-400 transition-colors">Conclusion</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{safeRender(dissertation.conclusion)}</p>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No dissertation generated yet</p>
            <p className="text-xs mt-1">Click Generate to create one from your research</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
