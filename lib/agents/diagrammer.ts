import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";
import type { SynthesisResult } from "./synthesis";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.5);
  }
  return model;
}

const diagrammerPrompt = ChatPromptTemplate.fromTemplate(
  `You are a data visualization expert. Given a research synthesis, create 2-3 Mermaid.js diagrams that visualize the key findings, relationships, processes, or timelines.

RESEARCH TITLE: {title}
QUERY: {query}
EXECUTIVE SUMMARY: {executiveSummary}
KEY INSIGHTS:
{keyInsights}
SECTIONS:
{sections}
CONCLUSION: {conclusion}

Choose the most appropriate Mermaid diagram types:
- **graph** — cause-effect, concept maps, hierarchies (preferred)
- **flowchart** — processes, methodologies, step-by-step flows
- **timeline** — chronological events, historical progression
- **classDiagram** — taxonomies, classifications, hierarchies
- **sequenceDiagram** — interaction flows, sequential processes
- **pie** — quantitative distributions (only if specific numeric data exists)

Output ONLY the markdown below, with no extra text before or after. Each diagram block must follow this exact format:

## Research Visualizations

### Brief Title
> One-line description of what this diagram shows

\`\`\`mermaid
<valid mermaid syntax>
\`\`\`

### Next Title
> Description

\`\`\`mermaid
<valid mermaid syntax>
\`\`\`

IMPORTANT RULES:
- Output NOTHING before "## Research Visualizations" and NOTHING after the last diagram
- Each mermaid block must contain valid, renderable Mermaid syntax
- Use clean labels (no special characters that break Mermaid)
- Keep flowcharts/graphs to 6-12 nodes
- Use round () for nodes, square [] for rectangles, curly {{}} for shapes
- Use --> for directed edges, --- for undirected
- Always include a "---" separator between diagrams`
);

export interface DiagrammerOutput {
  markdownAppend: string;
}

export async function diagrammerAgent(
  query: string,
  synthesisResult: SynthesisResult,
): Promise<DiagrammerOutput> {
  try {
    const chatModel = getModel();
    const chain = diagrammerPrompt.pipe(chatModel).pipe(new StringOutputParser());

    const sectionsText = synthesisResult.sections
      .slice(0, 4)
      .map(s => `[${s.heading}]\n${s.content.slice(0, 500)}`)
      .join("\n\n");

    const keyInsightsText = synthesisResult.keyInsights
      .slice(0, 6)
      .map((k, i) => `${i + 1}. ${k}`)
      .join("\n");

    const result = await chain.invoke({
      title: synthesisResult.title || query,
      query,
      executiveSummary: (synthesisResult.executiveSummary || "").slice(0, 600),
      keyInsights: keyInsightsText,
      sections: sectionsText,
      conclusion: (synthesisResult.conclusion || "").slice(0, 400),
    });

    const trimmed = result.trim();

    if (!trimmed || !trimmed.includes("```mermaid")) {
      return { markdownAppend: "" };
    }

    const markdownAppend = "\n\n" + trimmed;

    return { markdownAppend };
  } catch (error) {
    console.error("[Diagrammer] Agent error:", error);
    return { markdownAppend: "" };
  }
}
