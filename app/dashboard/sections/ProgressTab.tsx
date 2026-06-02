"use client";

import { Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { safeRender } from "@/lib/utils/formatting";
import { ResearchResult } from "@/lib/types/dashboard";

interface ProgressTabProps {
  result: ResearchResult;
  onGenerate?: () => void;
}

export function ProgressTab({ result, onGenerate }: ProgressTabProps) {
  const progressReports = result.progressReports;

  return (
    <Card className="bg-transparent md:bg-card border-0 md:border-white/10 shadow-none md:shadow-sm md:neon-card rounded-xl">
      <CardHeader className="p-3 md:p-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <CardTitle style={{ fontFamily: "var(--font-orbitron)" }}>
              <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">Progress Reports</span>
            </CardTitle>
            <CardDescription>
              Project timeline: {progressReports?.totalProgress || 0}% complete
            </CardDescription>
          </div>
          {!progressReports?.reports?.length && (
            <Button variant="outline" size="sm" onClick={onGenerate}
              className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
              Generate
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-3 pt-0 md:p-6 md:pt-0">
        <div className="mb-4">
          <Progress value={progressReports?.totalProgress || 0} className="h-2 bg-white/10"
            style={{ background: "rgba(255,255,255,0.1)" }} />
        </div>

        <Accordion type="single" collapsible className="w-full">
          {progressReports?.reports && progressReports.reports.length > 0 ? (
            progressReports.reports.map((report) => (
              <AccordionItem key={report.reportNumber} value={`report-${report.reportNumber}`}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      report.status === "COMPLETED" ? "bg-green-500/20 text-green-400" :
                      report.status === "IN PROGRESS" ? "bg-cyan-500/20 text-cyan-400" :
                      "bg-white/10 text-muted-foreground"
                    }`}>
                      {report.status}
                    </span>
                    <span>Report {report.reportNumber}: {report.title}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground"><strong>Period:</strong> {report.period}</p>
                    {report.sections?.map((section, i) => (
                      <div key={i}>
                        <h5 className="text-sm font-medium">{section?.heading || ""}</h5>
                        <p className="text-sm text-muted-foreground mt-1">{safeRender(section?.content)}</p>
                      </div>
                    ))}
                    {report.completedTasks?.length ? (
                      <div>
                        <h5 className="text-sm font-medium text-green-400">Completed Tasks</h5>
                        <ul className="mt-1 space-y-1">
                          {report.completedTasks.map((task, i) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                              <CheckCircle2 className="w-3 h-3 text-green-400 shrink-0" />
                              {safeRender(task)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No progress reports available</p>
              <p className="text-xs mt-1">Click Generate to create one</p>
            </div>
          )}
        </Accordion>
      </CardContent>
    </Card>
  );
}
