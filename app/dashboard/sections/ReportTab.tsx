"use client";

import { useState } from "react";
import { FileText, Download, Globe } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, BookOpen, Loader2 } from "lucide-react";
import { safeRender } from "@/lib/utils/formatting";
import { ResearchResult } from "@/lib/types/dashboard";
import { SUPPORTED_LANGUAGES, type LanguageCode } from "@/lib/translation/translate";

interface ReportTabProps {
  result: ResearchResult;
  onOpenReport: () => void;
  onDownload: () => void;
  onExportMarkdown: () => void;
}

export function ReportTab({ result, onOpenReport, onDownload, onExportMarkdown }: ReportTabProps) {
  const [targetLang, setTargetLang] = useState<LanguageCode>("hi");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translation, setTranslation] = useState<{
    summary: string;
    findings: string[];
    analysis: string;
    conclusion: string;
  } | null>(null);

  const getTextToTranslate = () => {
    return {
      summary: result.report?.executiveSummary || "",
      findings: result.report?.keyFindings?.slice(0, 6).join("\n") || "",
      analysis: result.report?.detailedAnalysis || "",
      conclusion: result.report?.conclusion || "",
    };
  };

  const handleTranslate = async () => {
    const textData = getTextToTranslate();
    const combinedText = `${textData.summary}\n\n${textData.findings}\n\n${textData.analysis}\n\n${textData.conclusion}`;
    
    setIsTranslating(true);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: combinedText,
          targetLang,
          sourceLang: "en",
        }),
      });

      const data = await response.json();

      if (data.success) {
        const parts = data.translatedText.split("\n\n");
        setTranslation({
          summary: parts[0] || "",
          findings: parts[1]?.split("\n").filter(Boolean) || [],
          analysis: parts[2] || "",
          conclusion: parts[3] || "",
        });
      }
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <CardTitle>{result.report?.title || "Research Report"}</CardTitle>
            <CardDescription>Comprehensive research findings</CardDescription>
          </div>
          <div className="flex gap-2 items-center">
            <Select
              value={targetLang}
              onValueChange={(value) => {
                setTargetLang(value as LanguageCode);
                setTranslation(null);
              }}
            >
              <SelectTrigger className="w-full sm:w-[130px] h-8">
                <Globe className="w-3 h-3 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_LANGUAGES.filter((l) => l.code !== "en").map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>
                    {lang.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={handleTranslate}
              disabled={isTranslating}
            >
              {isTranslating ? (
                <Loader2 className="w-3 h-3 mr-2 animate-spin" />
              ) : (
                <Globe className="w-3 h-3 mr-2" />
              )}
              Translate
            </Button>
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
                {translation?.summary || result.report?.executiveSummary || "No summary available"}
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="findings">
            <AccordionTrigger>
              Key Findings ({result.report?.keyFindings?.length || 0})
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(translation?.findings?.length ? translation.findings : result.report?.keyFindings?.slice(0, 6) || []).map((finding: string, i: number) => (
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
                {translation?.analysis || result.report?.detailedAnalysis || "No analysis available"}
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="conclusion">
            <AccordionTrigger>Conclusion</AccordionTrigger>
            <AccordionContent>
              <p className="text-muted-foreground leading-relaxed">
                {translation?.conclusion || result.report?.conclusion || "No conclusion available"}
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