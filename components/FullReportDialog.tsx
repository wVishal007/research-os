"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Download, FileText, Clock, BookOpen, Target, AlertTriangle,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { ResearchResult } from "@/lib/types/dashboard";
import { safeRender } from "@/lib/utils/formatting";

interface FullReportDialogProps {
  open: boolean;
  onClose: () => void;
  result: ResearchResult;
  onDownloadPdf: () => void;
  onExportMarkdown: () => void;
}

export function FullReportDialog({
  open,
  onClose,
  result,
  onDownloadPdf,
  onExportMarkdown,
}: FullReportDialogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    if (!open) return;
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => setShowScrollTop(el.scrollTop > 400);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const report = result?.report;
  if (!report) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-background"
        >
          {/* Header */}
          <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
            <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 md:px-6">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={onClose}
                  className="shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
                <h1 className="text-sm font-semibold truncate">
                  {safeRender(report.title) || "Research Report"}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onExportMarkdown}
                  className="text-muted-foreground hover:text-foreground hidden sm:flex"
                >
                  <FileText className="h-4 w-4 mr-1.5" />
                  Export MD
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDownloadPdf}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Download className="h-4 w-4 mr-1.5" />
                  <span className="hidden sm:inline">Download PDF</span>
                  <span className="sm:hidden">PDF</span>
                </Button>
              </div>
            </div>
          </header>

          {/* Body */}
          <div
            ref={scrollRef}
            className="h-[calc(100vh-3.5rem)] overflow-y-auto"
          >
            <article className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-12 space-y-10">
              {/* Title */}
              <div className="space-y-3">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                  {safeRender(report.title) || "Research Report"}
                </h1>
                {result.query && (
                  <p className="text-muted-foreground text-sm md:text-base">
                    {result.query}
                  </p>
                )}
              </div>

              {/* Metadata bar */}
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                {result.confidenceScore > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Target className="h-3.5 w-3.5" />
                    <span>{result.confidenceScore}% confidence</span>
                  </div>
                )}
                {result.sources?.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{result.sources.length} sources</span>
                  </div>
                )}
                {result.executionTime > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{(result.executionTime / 1000).toFixed(1)}s</span>
                  </div>
                )}
              </div>

              <hr className="border-border" />

              {/* Executive Summary */}
              {report.executiveSummary && (
                <Section heading="Executive Summary">
                  <Markdown content={report.executiveSummary} />
                </Section>
              )}

              {/* Key Takeaways */}
              {report.keyFindings?.length > 0 && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 md:p-6 space-y-3">
                  <h2 className="text-base font-semibold flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-primary/10">
                      <Target className="h-4 w-4 text-primary" />
                    </span>
                    Key Takeaways
                  </h2>
                  <ol className="space-y-2.5 ml-1">
                    {report.keyFindings.map((finding, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm leading-relaxed"
                      >
                        <span className="font-mono text-xs text-primary mt-0.5 shrink-0">
                          {i + 1}.
                        </span>
                        <span className="text-foreground">{safeRender(finding)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Introduction */}
              {report.introduction && (
                <Section heading="Introduction">
                  <Markdown content={report.introduction} />
                </Section>
              )}

              {/* Key Findings (detailed) */}
              {report.keyFindings?.length > 0 && (
                <Section heading={`Key Findings (${report.keyFindings.length})`}>
                  <div className="space-y-3">
                    {report.keyFindings.map((finding, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 p-4 rounded-lg bg-muted/30 border border-border"
                      >
                        <span className="shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold mt-0.5">
                          {i + 1}
                        </span>
                        <p className="text-sm leading-relaxed">{safeRender(finding)}</p>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {/* Detailed Analysis */}
              {report.detailedAnalysis && (
                <Section heading="Detailed Analysis">
                  <Markdown content={report.detailedAnalysis} />
                </Section>
              )}

              {/* Implications */}
              {report.implications && (
                <Section heading="Implications">
                  <Markdown content={report.implications} />
                </Section>
              )}

              {/* Limitations */}
              {report.limitations && (
                <Section heading="Limitations">
                  <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                      <span className="text-sm font-medium">Research Limitations</span>
                    </div>
                    <Markdown content={report.limitations} />
                  </div>
                </Section>
              )}

              {/* Conclusion */}
              {report.conclusion && (
                <Section heading="Conclusion">
                  <Markdown content={report.conclusion} />
                </Section>
              )}

              {/* References */}
              {report.references?.length > 0 && (
                <Section heading={`References (${report.references.length})`}>
                  <ol className="space-y-2">
                    {report.references.map((ref, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-muted-foreground"
                      >
                        <span className="font-mono text-xs text-muted-foreground/60 mt-0.5 shrink-0">
                          [{i + 1}]
                        </span>
                        <span>{safeRender(ref)}</span>
                      </li>
                    ))}
                  </ol>
                </Section>
              )}

              {/* Bottom padding */}
              <div className="h-8" />
            </article>
          </div>

          {/* Scroll to top */}
          <AnimatePresence>
            {showScrollTop && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={scrollToTop}
                className="fixed bottom-6 right-6 z-20 p-2.5 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors"
              >
                <ChevronUp className="h-5 w-5" />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold tracking-tight">{heading}</h2>
      {children}
    </section>
  );
}
