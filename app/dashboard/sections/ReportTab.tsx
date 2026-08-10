"use client";

import { useState } from "react";
import { FileText, Download, Globe, Bookmark, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, BookOpen, Loader2, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { safeRender } from "@/lib/utils/formatting";
import { ResearchResult } from "@/lib/types/dashboard";
import { SUPPORTED_LANGUAGES, type LanguageCode } from "@/lib/translation/translate";
import { Markdown } from "@/components/ui/markdown";

interface ReportTabProps {
  result: ResearchResult;
  onOpenReport: () => void;
  onDownload: () => void;
  onExportMarkdown: () => void;
  onViewHtml: () => void;
  onSaveQuery: () => Promise<void>;
}

export function ReportTab({ result, onOpenReport, onDownload, onExportMarkdown, onViewHtml, onSaveQuery }: ReportTabProps) {
  const [targetLang, setTargetLang] = useState<LanguageCode>("hi");
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [translation, setTranslation] = useState<{
    summary: string; findings: string[]; analysis: string; conclusion: string;
  } | null>(null);

  const handleSaveQuery = async () => {
    if (saved || isSaving) return;
    setIsSaving(true);
    try {
      await onSaveQuery();
      setSaved(true);
    } finally {
      setIsSaving(false);
    }
  };

  const getTextToTranslate = () => ({
    summary: result.report?.executiveSummary || "",
    findings: result.report?.keyFindings?.slice(0, 6).join("\n") || "",
    analysis: result.report?.detailedAnalysis || "",
    conclusion: result.report?.conclusion || "",
  });

  const handleTranslate = async () => {
    const textData = getTextToTranslate();
    const combinedText = `${textData.summary}\n\n${textData.findings}\n\n${textData.analysis}\n\n${textData.conclusion}`;
    setIsTranslating(true);
    try {
      const response = await fetch("/api/translate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: combinedText, targetLang, sourceLang: "en" }),
      });
      const data = await response.json();
      if (data.success) {
        const parts = data.translatedText.split("\n\n");
        setTranslation({ summary: parts[0] || "", findings: parts[1]?.split("\n").filter(Boolean) || [], analysis: parts[2] || "", conclusion: parts[3] || "" });
      }
    } catch (error) { console.error("Translation error:", error); }
    finally { setIsTranslating(false); }
  };

  return (
    <Card className="bg-transparent md:bg-card border-0 md:border-white/10 shadow-none md:shadow-sm md:neon-card rounded-xl">
      <CardHeader className="p-3 md:p-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <CardTitle className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent" style={{ fontFamily: "var(--font-orbitron)" }}>
              {result.report?.title || "Research Report"}
            </CardTitle>
            <CardDescription className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Comprehensive research findings
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Select value={targetLang} onValueChange={(value) => { setTargetLang(value as LanguageCode); setTranslation(null); }}>
              <SelectTrigger className="w-full sm:w-[130px] h-8">
                <Globe className="w-3 h-3 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_LANGUAGES.filter((l) => l.code !== "en").map((lang) => (
                  <SelectItem key={lang.code} value={lang.code}>{lang.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={handleTranslate} disabled={isTranslating}
              className="hover:border-cyan-400/30 hover:bg-cyan-500/5 transition-all">
              {isTranslating ? <Loader2 className="w-3 h-3 md:mr-2 animate-spin" /> : <Globe className="w-3 h-3 md:mr-2" />}
              <span className="hidden md:inline">Translate</span>
            </Button>
            <Button variant="outline" size="sm" onClick={onOpenReport} className="hover:border-violet-400/30 hover:bg-violet-500/5 transition-all">
              <FileText className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">View Full Report</span>
              <span className="sm:hidden">Report</span>
            </Button>
            <Button variant="outline" size="sm" onClick={onDownload} className="hover:border-violet-400/30 hover:bg-violet-500/5 transition-all">
              <Download className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Download</span>
              <span className="sm:hidden">PDF</span>
            </Button>
            <Button variant="outline" size="sm" onClick={onViewHtml} className="hover:border-violet-400/30 hover:bg-violet-500/5 transition-all">
              <Globe className="w-4 h-4 md:mr-1" />
              <span className="hidden md:inline">HTML</span>
            </Button>
            <Button variant="outline" size="sm" onClick={onExportMarkdown} className="hover:border-violet-400/30 hover:bg-violet-500/5 transition-all">
              <Download className="w-4 h-4 md:mr-1" />
              <span className="hidden md:inline">Markdown</span>
            </Button>
            <Button variant="outline" size="sm" onClick={handleSaveQuery} disabled={saved || isSaving}
              className={saved ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400" : "hover:border-cyan-400/30 hover:bg-cyan-500/5 transition-all"}>
              {saved ? <Check className="w-4 h-4 mr-1 md:mr-2" /> : <Bookmark className="w-4 h-4 mr-1 md:mr-2" />}
              <span className="hidden md:inline">{saved ? "Saved" : "Save Query"}</span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-3 pt-0 md:p-6 md:pt-0 space-y-3 md:space-y-4">
        {(result.trustScore || result.confidenceScore) && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0, duration: 0.35 }} className="neon-card rounded-xl p-3 md:p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest" style={{ fontFamily: "var(--font-orbitron)" }}>Report Balance</span>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <RadarChart data={[
                { metric: "Confidence", value: result.confidenceScore || 0 },
                { metric: "Trust", value: result.trustScore || 0 },
                { metric: "Reliability", value: result.sourceReliability || 0 },
                { metric: "Sources", value: Math.min((result.report?.references?.length || 0) * 20, 100) },
              ]}>
                <PolarGrid stroke="rgba(0,245,255,0.15)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="value" stroke="#00f5ff" fill="#00f5ff" fillOpacity={0.2} strokeWidth={2} isAnimationActive={false} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {result.report?.keyFindings && result.report.keyFindings.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.35 }} className="rounded-xl border border-primary/20 bg-primary/5 p-3 md:p-4">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">Key Takeaways</span>
            </div>
            <ul className="space-y-2">
              {result.report.keyFindings.slice(0, 3).map((finding, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="font-mono text-xs text-primary mt-0.5">{i + 1}.</span>
                  <span>{safeRender(finding)}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="summary" className="border-l-2 border-primary/20">
            <AccordionTrigger className="pl-3 text-left hover:text-primary transition-colors">Executive Summary</AccordionTrigger>
            <AccordionContent>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <Markdown content={translation?.summary || result.report?.executiveSummary || "No summary available"} />
              </motion.div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="findings" className="border-l-2 border-primary/20">
            <AccordionTrigger className="pl-3 text-left hover:text-primary transition-colors">
              Key Findings ({result.report?.keyFindings?.length || 0})
            </AccordionTrigger>
            <AccordionContent>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
                  {(translation?.findings?.length ? translation.findings : result.report?.keyFindings?.slice(0, 6) || []).map((finding: string, i: number) => (
                    <div key={i} className="p-3 md:p-4 bg-gradient-to-br from-white/5 to-white/10 rounded-lg border border-white/10 hover:border-cyan-400/20 transition-all duration-300 hover:scale-[1.02]">
                      <div className="flex items-start gap-2">
                        <div className="p-1.5 rounded-full bg-green-500/20 text-green-500 shrink-0">
                          <CheckCircle2 className="w-3 h-3" />
                        </div>
                        <p className="text-sm text-muted-foreground">{safeRender(finding)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="analysis" className="border-l-2 border-primary/20">
            <AccordionTrigger className="pl-3 text-left hover:text-primary transition-colors">Detailed Analysis</AccordionTrigger>
            <AccordionContent>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <Markdown content={translation?.analysis || result.report?.detailedAnalysis || "No analysis available"} />
              </motion.div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="conclusion" className="border-l-2 border-primary/20">
            <AccordionTrigger className="pl-3 text-left hover:text-primary transition-colors">Conclusion</AccordionTrigger>
            <AccordionContent>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <Markdown content={translation?.conclusion || result.report?.conclusion || "No conclusion available"} />
              </motion.div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="references" className="border-l-2 border-primary/20">
            <AccordionTrigger className="pl-3 text-left hover:text-primary transition-colors">
              References ({result.report?.references?.length || 0})
            </AccordionTrigger>
            <AccordionContent>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <ul className="space-y-1">
                  {result.report?.references?.map((ref, i) => (
                    <li key={i} className="text-sm text-muted-foreground">{safeRender(ref)}</li>
                  ))}
                </ul>
              </motion.div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
