"use client";

import { Target } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { safeRender } from "@/lib/utils/formatting";
import { ResearchResult } from "@/lib/types/dashboard";

interface SynopsisTabProps {
  result: ResearchResult;
}

export function SynopsisTab({ result }: SynopsisTabProps) {
  const synopsis = result.synopsis;

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle>{synopsis?.title || "Research Synopsis"}</CardTitle>
        <CardDescription>Concise overview of the dissertation</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="font-medium mb-2">Introduction</h4>
          <p className="text-muted-foreground text-sm">
            {synopsis?.introduction || "No introduction available"}
          </p>
        </div>

        <div>
          <h4 className="font-medium mb-2">Objectives</h4>
          <ul className="space-y-1">
            {synopsis?.objectives?.map((obj, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <Target className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
                {safeRender(obj)}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-medium mb-2">Chapter Plan</h4>
          <div className="space-y-2">
            {synopsis?.chapterPlan?.map((ch, idx) => (
              <div key={ch?.chapter || idx} className="p-3 bg-white/5 rounded-lg">
                <span className="text-violet-500 font-medium">
                  {ch?.chapter || `Chapter ${idx + 1}`}:{" "}
                </span>
                <span className="text-sm">{ch?.title || "Untitled"}</span>
                <p className="text-xs text-muted-foreground mt-1">
                  {ch?.description || ""}
                </p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}