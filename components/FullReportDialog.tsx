"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Download, FileText, Clock, BookOpen, Target, AlertTriangle,
  ChevronUp, ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResearchResult } from "@/lib/types/dashboard";
import { safeRender } from "@/lib/utils/formatting";
import { markdownToHtml } from "@/lib/utils/markdownToHtml";
import { composeMarkdownReport } from "@/lib/report/markdown";
import { dissertationSection, synopsisSection } from "@/lib/report/html";
import "./full-report-doc.css";

interface FullReportDialogProps {
  open: boolean;
  onClose: () => void;
  result: ResearchResult;
  onDownloadPdf: () => void;
  onExportMarkdown: () => void;
  onViewHtml: () => void;
}

export function FullReportDialog({
  open,
  onClose,
  result,
  onDownloadPdf,
  onExportMarkdown,
  onViewHtml,
}: FullReportDialogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [viewMode, setViewMode] = useState<"structured" | "agent">("structured");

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

  const report = result?.report;
  const hasMarkdown = !!report?.markdown?.trim();

  const agentMarkdown = useMemo(() => (report?.markdown || "").trim(), [report]);
  const composedMarkdown = useMemo(
    () =>
      composeMarkdownReport({
        title: report?.title || "",
        executiveSummary: report?.executiveSummary || "",
        introduction: report?.introduction || "",
        keyFindings: report?.keyFindings || [],
        detailedAnalysis: report?.detailedAnalysis || "",
        implications: report?.implications || "",
        limitations: report?.limitations || "",
        conclusion: report?.conclusion || "",
        references: report?.references || [],
      }),
    [report],
  );
  const previewMarkdown = useMemo(
    () => (agentMarkdown.length >= composedMarkdown.length ? agentMarkdown : composedMarkdown),
    [agentMarkdown, composedMarkdown],
  );
  const appendicesHtml = useMemo(
    () =>
      [dissertationSection(result?.dissertation ?? null), synopsisSection(result?.synopsis ?? null)]
        .filter(Boolean)
        .join("\n"),
    [result],
  );

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!report) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-white text-gray-900"
        >
          {/* Header */}
          <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
            <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4 md:px-8 lg:px-10">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={onClose}
                  className="shrink-0 p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
                <h1 className="text-sm font-semibold text-gray-900 truncate">
                  {safeRender(report.title) || "Research Report"}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onExportMarkdown}
                  className="text-gray-500 hover:text-gray-900 hidden sm:flex"
                >
                  <FileText className="h-4 w-4 mr-1.5" />
                  Export MD
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onViewHtml}
                  className="text-gray-500 hover:text-gray-900"
                >
                  <ExternalLink className="h-4 w-4 mr-1.5" />
                  <span className="hidden sm:inline">Open Web Report</span>
                  <span className="sm:hidden">Web</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDownloadPdf}
                  className="text-gray-500 hover:text-gray-900"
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
            <article className="doc-shell mx-auto w-full max-w-7xl px-4 py-8 md:px-8 lg:px-10 md:py-12 space-y-10">
              {/* Title */}
              <div className="space-y-3">
                <h1 className="text-[#2e74b5] text-[16pt] leading-snug font-bold tracking-tight">
                  {safeRender(report.title) || "Research Report"}
                </h1>
                {result.query && (
                  <p className="text-gray-600 text-sm md:text-base">
                    {result.query}
                  </p>
                )}
              </div>

              {/* Metadata bar */}
              <div className="flex flex-wrap gap-4 text-xs text-gray-500">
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

              <hr className="border-gray-200" />

              {/* Mode toggle */}
              {hasMarkdown && (
                <div className="flex justify-center">
                  <div className="inline-flex rounded-lg border border-gray-300 bg-gray-100 p-1">
                    <button
                      onClick={() => setViewMode("structured")}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        viewMode === "structured"
                          ? "bg-[#2e74b5] text-white shadow"
                          : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      Structured
                    </button>
                    <button
                      onClick={() => setViewMode("agent")}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        viewMode === "agent"
                          ? "bg-[#2e74b5] text-white shadow"
                          : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      Agent Preview
                    </button>
                  </div>
                </div>
              )}

              {viewMode === "agent" && hasMarkdown ? (
                <div className="space-y-6">
                  <div className="rounded-lg border border-[#2e74b5]/30 bg-[#eaf2fb] px-4 py-3 text-xs text-gray-600">
                    Full report preview rendered from the generated research markdown.
                  </div>
                  <div
                    className="doc-article"
                    dangerouslySetInnerHTML={{ __html: markdownToHtml(previewMarkdown) }}
                  />
                </div>
              ) : (
                <>
              {/* Executive Summary */}
              {report.executiveSummary && (
                <Section heading="Executive Summary">
                  <DocHtml html={markdownToHtml(report.executiveSummary)} />
                </Section>
              )}

              {/* Key Takeaways */}
              {report.keyFindings?.length > 0 && (
                <div className="rounded-xl border border-[#2e74b5]/30 bg-[#eaf2fb] p-5 md:p-6 space-y-3">
                  <h2 className="text-[#1f4d78] text-[12pt] font-bold flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-[#2e74b5]/10">
                      <Target className="h-4 w-4 text-[#2e74b5]" />
                    </span>
                    Key Takeaways
                  </h2>
                  <ol className="space-y-2.5 ml-1">
                    {report.keyFindings.map((finding, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm leading-relaxed"
                      >
                        <span className="font-mono text-xs text-[#2e74b5] mt-0.5 shrink-0">
                          {i + 1}.
                        </span>
                        <span className="text-gray-900">{safeRender(finding)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Introduction */}
              {report.introduction && (
                <Section heading="Introduction">
                  <DocHtml html={markdownToHtml(report.introduction)} />
                </Section>
              )}

              {/* Key Findings (detailed) */}
              {report.keyFindings?.length > 0 && (
                <Section heading={`Key Findings (${report.keyFindings.length})`}>
                  <div className="space-y-3">
                    {report.keyFindings.map((finding, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 border border-gray-200"
                      >
                        <span className="shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-[#2e74b5]/10 text-[#2e74b5] text-xs font-semibold mt-0.5">
                          {i + 1}
                        </span>
                        <p className="text-sm leading-relaxed text-gray-900">{safeRender(finding)}</p>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {/* Detailed Analysis */}
              {report.detailedAnalysis && (
                <Section heading="Detailed Analysis">
                  <DocHtml html={markdownToHtml(report.detailedAnalysis)} />
                </Section>
              )}

              {/* Implications */}
              {report.implications && (
                <Section heading="Implications">
                  <DocHtml html={markdownToHtml(report.implications)} />
                </Section>
              )}

              {/* Limitations */}
              {report.limitations && (
                <Section heading="Limitations">
                  <div className="rounded-lg border border-yellow-400/40 bg-yellow-50 p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle className="h-4 w-4 text-yellow-700" />
                      <span className="text-sm font-medium text-gray-900">Research Limitations</span>
                    </div>
                    <DocHtml html={markdownToHtml(report.limitations)} />
                  </div>
                </Section>
              )}

              {/* Conclusion */}
              {report.conclusion && (
                <Section heading="Conclusion">
                  <DocHtml html={markdownToHtml(report.conclusion)} />
                </Section>
              )}

              {/* References */}
              {report.references?.length > 0 && (
                <Section heading={`References (${report.references.length})`}>
                  <ol className="space-y-2">
                    {report.references.map((ref, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-gray-600"
                      >
                        <span className="font-mono text-xs text-gray-400 mt-0.5 shrink-0">
                          [{i + 1}]
                        </span>
                        <span>{safeRender(ref)}</span>
                      </li>
                    ))}
                  </ol>
                </Section>
              )}

                </>
              )}

              {/* Dissertation + Synopsis appendices */}
              {appendicesHtml && (
                <>
                  <hr className="border-gray-300 my-8" />
                  <div
                    className="doc-article"
                    dangerouslySetInnerHTML={{ __html: appendicesHtml }}
                  />
                </>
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
                className="fixed bottom-6 right-6 z-20 p-2.5 rounded-full bg-[#2e74b5] text-white shadow-lg hover:bg-[#1f4d78] transition-colors"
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
      <h2 className="text-[#1f4d78] text-[12pt] font-bold tracking-tight">{heading}</h2>
      {children}
    </section>
  );
}

function DocHtml({ html }: { html: string }) {
  return (
    <div
      className="doc-article"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
