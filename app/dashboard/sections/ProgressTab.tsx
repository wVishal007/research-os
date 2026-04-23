"use client";

import { Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { safeRender } from "@/lib/utils/formatting";
import { ResearchResult } from "@/lib/types/dashboard";

interface ProgressTabProps {
  result: ResearchResult;
  onGenerate?: () => void;
}

export function ProgressTab({ result, onGenerate }: ProgressTabProps) {
  const progressReports = result.progressReports;

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <CardTitle>Progress Reports</CardTitle>
            <CardDescription>
              Project timeline: {progressReports?.totalProgress || 0}% complete
            </CardDescription>
          </div>
          {!progressReports?.reports?.length && (
            <Button variant="outline" size="sm" onClick={onGenerate}>
              Generate
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <Progress value={progressReports?.totalProgress || 0} className="h-2" />
        </div>

        <Accordion type="single" collapsible className="w-full">
          {progressReports?.reports && progressReports.reports.length > 0 ? (
            progressReports.reports.map((report) => (
              <AccordionItem key={report.reportNumber} value={`report-${report.reportNumber}`}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        report.status === "COMPLETED"
                          ? "success"
                          : report.status === "IN PROGRESS"
                          ? "warning"
                          : "secondary"
                      }
                    >
                      {report.status}
                    </Badge>
                    <span>Report {report.reportNumber}: {report.title}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      <strong>Period:</strong> {report.period}
                    </p>
                    {report.sections?.map((section, i) => (
                      <div key={i}>
                        <h5 className="text-sm font-medium">{section?.heading || ""}</h5>
                        <p className="text-sm text-muted-foreground mt-1">
                          {safeRender(section?.content)}
                        </p>
                      </div>
                    ))}
                    {report.completedTasks?.length ? (
                      <div>
                        <h5 className="text-sm font-medium text-green-500">
                          Completed Tasks
                        </h5>
                        <ul className="mt-1 space-y-1">
                          {report.completedTasks.map((task, i) => (
                            <li
                              key={i}
                              className="text-sm text-muted-foreground flex items-center gap-2"
                            >
                              <CheckCircle2 className="w-3 h-3 text-green-500 shrink-0" />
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
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No progress reports available</p>
              <p className="text-xs mt-1">Click Generate to create one</p>
            </div>
          )}
        </Accordion>
      </CardContent>
    </Card>
  );
}