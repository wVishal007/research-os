import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";
import { validateAndCleanOutput } from "../utils";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.7);
  }
  return model;
}

const progressPrompt = ChatPromptTemplate.fromTemplate(
  "Write detailed progress reports for a dissertation project about: {query}. " +
  "Use this research data: {synthesisData}. " +
  "Return ONLY JSON format with reports array, totalProgress, currentPhase, and estimatedCompletion."
);

export interface ProgressReport {
  reportNumber: number;
  title: string;
  period: string;
  status: "COMPLETED" | "IN PROGRESS" | "UPCOMING";
  sections: Array<{
    heading: string;
    content: string;
  }>;
  completedTasks: string[];
  pendingTasks: string[];
  overallProgress: number;
}

export interface ProgressReports {
  reports: ProgressReport[];
  totalProgress: number;
  currentPhase: string;
  estimatedCompletion: string;
}

export async function generateProgressReports(
  synthesisData: string,
  query: string,
): Promise<ProgressReports> {
  try {
    const chatModel = getModel();
    const chain = progressPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({ synthesisData, query });

    return parseProgressReports(result);
  } catch (error) {
    console.error("Progress report generation error:", error);
    return {
      reports: [
        {
          reportNumber: 1,
          title: "Planning & Research Phase",
          period: "Week 1-4",
          status: "COMPLETED",
          sections: [{ heading: "Summary", content: "Report unavailable due to error." }],
          completedTasks: [],
          pendingTasks: ["Research phase"],
          overallProgress: 25,
        },
        {
          reportNumber: 2,
          title: "Development Phase",
          period: "Week 5-10",
          status: "IN PROGRESS",
          sections: [{ heading: "Summary", content: "Report unavailable due to error." }],
          completedTasks: [],
          pendingTasks: ["Development phase"],
          overallProgress: 50,
        },
        {
          reportNumber: 3,
          title: "Testing Phase",
          period: "Week 11-14",
          status: "UPCOMING",
          sections: [{ heading: "Summary", content: "Report unavailable due to error." }],
          completedTasks: [],
          pendingTasks: ["Testing phase"],
          overallProgress: 75,
        },
        {
          reportNumber: 4,
          title: "Finalization Phase",
          period: "Week 15-16+",
          status: "UPCOMING",
          sections: [{ heading: "Summary", content: "Report unavailable due to error." }],
          completedTasks: [],
          pendingTasks: ["Finalization phase"],
          overallProgress: 100,
        },
      ],
      totalProgress: 50,
      currentPhase: "Development",
      estimatedCompletion: "8-10 weeks",
    };
  }
}

function parseProgressReports(text: string): ProgressReports {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const cleaned = validateAndCleanOutput(parsed as Record<string, unknown>) as Record<string, unknown>;
      return {
        reports: Array.isArray(cleaned.reports) ? cleaned.reports as any[] : [],
        totalProgress: typeof cleaned.totalProgress === "number" ? cleaned.totalProgress : 50,
        currentPhase: (cleaned.currentPhase as string) || "Unknown",
        estimatedCompletion: (cleaned.estimatedCompletion as string) || "8-10 weeks",
      };
    }
  } catch (e) {
    // Fall through to markdown parser
  }

  // Fallback: parse markdown format
  const reports: ProgressReport[] = [];

  for (let i = 1; i <= 4; i++) {
    const reportRegex = new RegExp(
      "PROGRESS\\s*REPORT\\s*" + i + "[:\\s]*([^\\n]+)\\s*Report\\s*Period[:\\s]*([^\\n]+)\\s*Status[:\\s]*(\\w+)([\\s\\S]*?)(?=PROGRESS\\s*REPORT\\s*" + (i + 1) + "|$$)",
      "i",
    );
    const match = text.match(reportRegex);

    if (match) {
      const statusMatch = match[3].toUpperCase();
      const validStatuses = ["COMPLETED", "IN PROGRESS", "UPCOMING"] as const;
      const status = validStatuses.includes(statusMatch as any)
        ? (statusMatch as (typeof validStatuses)[number])
        : "UPCOMING";

      reports.push({
        reportNumber: i,
        title: match[1].trim(),
        period: match[2].trim(),
        status,
        sections: [{ heading: "Content", content: match[4].trim() }],
        completedTasks: [],
        pendingTasks: [],
        overallProgress: i * 25,
      });
    }
  }

  return {
    reports,
    totalProgress: Math.round(reports.reduce((sum, r) => sum + r.overallProgress, 0) / reports.length),
    currentPhase: reports.find((r) => r.status === "IN PROGRESS")?.title || "Unknown",
    estimatedCompletion: "8-10 weeks",
  };
}