"use client";

import { FileText, Download } from "lucide-react";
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
import { CheckCircle2, BookOpen } from "lucide-react";
import { safeRender } from "@/lib/utils/formatting";
import { ResearchResult } from "@/lib/types/dashboard";

interface ReportTabProps {
  result: ResearchResult;
  onOpenReport: () => void;
  onDownload: () => void;
  onExportMarkdown: () => void;
}

export function ReportTab({ result, onOpenReport, onDownload, onExportMarkdown }: ReportTabProps) {
  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <CardTitle>{result.report?.title || "Research Report"}</CardTitle>
            <CardDescription>Comprehensive research findings</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onOpenReport}>
              <FileText className="w-4 h-4 mr-2" />
              View Full Report
            </Button>
            <Button variant="outline" size="sm" onClick={onDownload}>
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button variant="outline" size="sm" onClick={onExportMarkdown}>
              <Download className="w-4 h-4 mr-2" />
              Markdown
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="summary">
            <AccordionTrigger>Executive Summary</AccordionTrigger>
            <AccordionContent>
              <p className="text-muted-foreground leading-relaxed">
                {result.report?.executiveSummary || "No summary available"}
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="findings">
            <AccordionTrigger>
              Key Findings ({result.report?.keyFindings?.length || 0})
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.report?.keyFindings?.slice(0, 6).map((finding, i) => (
                  <div
                    key={i}
                    className="p-4 bg-gradient-to-br from-white/5 to-white/10 rounded-lg border border-white/10"
                  >
                    <div className="flex items-start gap-2">
                      <div className="p-1.5 rounded-full bg-green-500/20 text-green-500 shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                      </div>
                      <p className="text-sm text-muted-foreground">{safeRender(finding)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="analysis">
            <AccordionTrigger>Detailed Analysis</AccordionTrigger>
            <AccordionContent>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {result.report?.detailedAnalysis || "No analysis available"}
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="conclusion">
            <AccordionTrigger>Conclusion</AccordionTrigger>
            <AccordionContent>
              <p className="text-muted-foreground leading-relaxed">
                {result.report?.conclusion || "No conclusion available"}
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="references">
            <AccordionTrigger>
              References ({result.report?.references?.length || 0})
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-1">
                {result.report?.references?.map((ref, i) => (
                  <li key={i} className="text-sm text-muted-foreground">
                    {safeRender(ref)}
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}