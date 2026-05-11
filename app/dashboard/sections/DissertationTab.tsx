"use client";

import { useState } from "react";
import { FileText, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    } catch (err) {
      console.error("Failed to generate dissertation:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <CardTitle>{dissertation?.title || "Academic Dissertation"}</CardTitle>
            <CardDescription>
              {dissertation?.totalChapters || 6} Chapters | ~{dissertation?.wordCount || 0} words
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {dissertation ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Regenerate
              </>
            ) : (
              <>
                <FileText className="w-4 h-4 mr-2" />
                Generate
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {dissertation?.chapters && dissertation.chapters.length > 0 ? (
            dissertation.chapters.map((chapter) => (
              <AccordionItem key={chapter.number} value={`chapter-${chapter.number}`}>
                <AccordionTrigger>
                  Chapter {chapter.number}: {chapter.title || "Untitled"}
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {safeRender(chapter.content) || "No content available"}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No dissertation available</p>
              <p className="text-xs mt-1">Click Generate to create one</p>
            </div>
          )}
        </Accordion>
      </CardContent>
    </Card>
  );
}