import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.7);
  }
  return model;
}

const progressPrompt =
  ChatPromptTemplate.fromTemplate(`You are an expert project manager and academic writer. Generate progress reports for a dissertation project based on the research.

Research Topic: {query}
Research Report:
{reportContent}

Generate 4 progress reports representing different stages of the dissertation:

---
PROGRESS REPORT 1: PLANNING & RESEARCH PHASE
Report Period: Week 1-4
Status: COMPLETED

1.1 Executive Summary
[Overview of initial planning phase]

1.2 Activities Completed
[List of completed tasks]

1.3 Research Conducted
[Summary of research activities]

1.4 Challenges Encountered
[Any difficulties faced]

1.5 Next Steps
[Planned activities for next phase]

---

PROGRESS REPORT 2: DEVELOPMENT PHASE
Report Period: Week 5-10
Status: IN PROGRESS

2.1 Executive Summary
[Overview of development activities]

2.2 Framework Development
[Progress on theoretical/conceptual framework]

2.3 Literature Review Progress
[Status of literature review]

2.4 Methodology Finalization
[Research methodology details]

2.5 Challenges and Solutions
[Any issues and how they were addressed]

2.6 Next Steps
[Planned activities]

---

PROGRESS REPORT 3: TESTING PHASE
Report Period: Week 11-14
Status: IN PROGRESS

3.1 Executive Summary
[Overview of testing activities]

3.2 Data Collection Status
[Progress on data collection]

3.3 Analysis In Progress
[Current analysis activities]

3.4 Preliminary Findings
[Any initial results]

3.5 Quality Assurance
[Validation activities]

3.6 Next Steps

---

PROGRESS REPORT 4: FINALIZATION PHASE
Report Period: Week 15-16+
Status: UPCOMING

4.1 Executive Summary
[Overview of finalization plans]

4.2 Final Results
[Summary of complete findings]

4.3 Conclusions and Recommendations
[Final conclusions]

4.4 Documentation Status
[Dissertation writing progress]

4.5 Final Review Plan
[Quality check activities]

4.6 Submission Preparation
[Preparation for final submission]
---`);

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
  reportContent: string,
  query: string,
): Promise<ProgressReports> {
  try {
    const chatModel = getModel();
    const chain = progressPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({ reportContent, query });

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
          sections: [
            { heading: "Summary", content: "Report unavailable due to error." },
          ],
          completedTasks: [],
          pendingTasks: ["Research phase"],
          overallProgress: 25,
        },
        {
          reportNumber: 2,
          title: "Development Phase",
          period: "Week 5-10",
          status: "IN PROGRESS",
          sections: [
            { heading: "Summary", content: "Report unavailable due to error." },
          ],
          completedTasks: [],
          pendingTasks: ["Development phase"],
          overallProgress: 50,
        },
        {
          reportNumber: 3,
          title: "Testing Phase",
          period: "Week 11-14",
          status: "IN PROGRESS",
          sections: [
            { heading: "Summary", content: "Report unavailable due to error." },
          ],
          completedTasks: [],
          pendingTasks: ["Testing phase"],
          overallProgress: 75,
        },
        {
          reportNumber: 4,
          title: "Finalization Phase",
          period: "Week 15-16+",
          status: "UPCOMING",
          sections: [
            { heading: "Summary", content: "Report unavailable due to error." },
          ],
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
  const reports: ProgressReport[] = [];

  for (let i = 1; i <= 4; i++) {
    const reportRegex = new RegExp(
      `PROGRESS\\s*REPORT\\s*${i}[:\\s]*([^\\n]+)\\s*Report\\s*Period[:\\s]*([^\\n]+)\\s*Status[:\\s]*(\\w+)([\\s\\S]*?)(?=PROGRESS\\s*REPORT\\s*${i + 1}|$$)`,
      "i",
    );
    const match = text.match(reportRegex);

    if (match) {
      const statusMatch = match[3].toUpperCase();
      const validStatuses = ["COMPLETED", "IN PROGRESS", "UPCOMING"] as const;
      const status = validStatuses.includes(statusMatch as any)
        ? (statusMatch as (typeof validStatuses)[number])
        : "UPCOMING";

      const sectionRegex = /\d+\.\d+\s+([^\n]+)\n([\s\S]*?)(?=\d+\.\d+\s+|$)/gi;
      const sections: Array<{ heading: string; content: string }> = [];
      let sectionMatch;
      while ((sectionMatch = sectionRegex.exec(match[4])) !== null) {
        sections.push({
          heading: sectionMatch[1].trim(),
          content: sectionMatch[2].trim(),
        });
      }

      reports.push({
        reportNumber: i,
        title: match[1].trim(),
        period: match[2].trim(),
        status,
        sections,
        completedTasks: extractTasks(match[4], "completed"),
        pendingTasks: extractTasks(match[4], "pending"),
        overallProgress: i * 25,
      });
    }
  }

  const totalProgress = Math.round(
    reports.reduce((sum, r) => sum + r.overallProgress, 0) / reports.length,
  );

  return {
    reports,
    totalProgress,
    currentPhase:
      reports.find((r) => r.status === "IN PROGRESS")?.title || "Unknown",
    estimatedCompletion: calculateEstimatedCompletion(totalProgress),
  };
}

function extractTasks(text: string, type: "completed" | "pending"): string[] {
  const patterns = {
    completed:
      /(?:Activities Completed|Tasks Completed|Completed Tasks)[:\s]*\n([\s\S]*?)(?=Challenges|Next Steps|2\.)/i,
    pending: /(?:Next Steps|Pending Tasks)[:\s]*\n([\s\S]*?)(?=$|PROGRESS)/i,
  };

  const match = text.match(patterns[type]);
  if (!match) return [];

  return match[1]
    .split("\n")
    .filter((l) => l.trim().startsWith("-") || l.trim().match(/^\d+\./))
    .map((l) => l.replace(/^[-\d.]\s*/, "").trim())
    .filter(Boolean);
}

function calculateEstimatedCompletion(currentProgress: number): string {
  const remaining = 100 - currentProgress;
  const weeksRemaining = Math.ceil(remaining / 12.5);
  return `${weeksRemaining} week${weeksRemaining !== 1 ? "s" : ""}`;
}