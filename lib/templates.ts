import { ResearchDepth } from "./types/research";

export interface ResearchTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: "academic" | "business" | "technical" | "health" | "general";
  defaultDepth: ResearchDepth;
  promptPrefix: string;
  suggestedQueries: string[];
  tags: string[];
  color: string;
}

export const RESEARCH_TEMPLATES: ResearchTemplate[] = [
  {
    id: "literature-review",
    name: "Literature Review",
    description: "Systematic review of existing research and academic publications on a topic",
    icon: "BookOpen",
    category: "academic",
    defaultDepth: "deep",
    promptPrefix: "Conduct a comprehensive academic literature review covering key findings, methodologies, gaps, and future directions. ",
    suggestedQueries: [
      "Impact of transformer architectures on NLP",
      "CRISPR gene therapy clinical trials 2024",
      "Meta-analysis of remote work productivity",
    ],
    tags: ["academic", "systematic", "peer-reviewed"],
    color: "violet",
  },
  {
    id: "market-analysis",
    name: "Market Analysis",
    description: "Industry trends, market size, key players, and growth opportunities",
    icon: "TrendingUp",
    category: "business",
    defaultDepth: "medium",
    promptPrefix: "Analyze the current market landscape including size, growth trends, key players, competitive dynamics, and emerging opportunities. ",
    suggestedQueries: [
      "Global EV market forecast 2025-2030",
      "AI SaaS market competitive landscape",
      "India's semiconductor manufacturing opportunity",
    ],
    tags: ["business", "market", "industry"],
    color: "emerald",
  },
  {
    id: "competitive-intel",
    name: "Competitive Intelligence",
    description: "Deep analysis of competitors, their strategies, strengths, and weaknesses",
    icon: "Target",
    category: "business",
    defaultDepth: "medium",
    promptPrefix: "Provide competitive intelligence analysis covering major players, their strategies, market positioning, strengths, weaknesses, and competitive advantages. ",
    suggestedQueries: [
      "Tesla vs BYD competitive analysis",
      "Cloud infrastructure: AWS vs Azure vs GCP",
      "ChatGPT vs Gemini vs Claude capabilities",
    ],
    tags: ["competition", "strategy", "positioning"],
    color: "amber",
  },
  {
    id: "technical-deep-dive",
    name: "Technical Deep Dive",
    description: "Engineering-focused research on technologies, architectures, and implementations",
    icon: "Cpu",
    category: "technical",
    defaultDepth: "deep",
    promptPrefix: "Provide a technical deep-dive analysis covering architecture, implementation details, performance characteristics, trade-offs, and real-world adoption. ",
    suggestedQueries: [
      "RISC-V vs ARM architecture comparison",
      "WebSocket vs SSE vs HTTP/3 for real-time",
      "Vector database indexing algorithms",
    ],
    tags: ["engineering", "architecture", "implementation"],
    color: "cyan",
  },
  {
    id: "health-medical",
    name: "Health & Medical",
    description: "Medical research, clinical findings, treatment efficacy, and health policy",
    icon: "Heart",
    category: "health",
    defaultDepth: "deep",
    promptPrefix: "Analyze current medical and health research including clinical evidence, treatment efficacy, safety profiles, and public health implications. ",
    suggestedQueries: [
      "GLP-1 agonists for weight management efficacy",
      "AI diagnostics accuracy vs radiologists",
      "Long COVID treatment options 2024",
    ],
    tags: ["medical", "clinical", "health"],
    color: "rose",
  },
  {
    id: "policy-regulation",
    name: "Policy & Regulation",
    description: "Government policies, regulatory frameworks, compliance, and legal implications",
    icon: "Scale",
    category: "general",
    defaultDepth: "medium",
    promptPrefix: "Analyze the regulatory and policy landscape including current frameworks, recent changes, compliance requirements, and policy implications. ",
    suggestedQueries: [
      "EU AI Act implications for tech companies",
      "Global data privacy regulations comparison",
      "Carbon credit market regulatory framework",
    ],
    tags: ["policy", "regulation", "compliance"],
    color: "orange",
  },
  {
    id: "startup-intelligence",
    name: "Startup Intelligence",
    description: "Funding trends, emerging startups, investment landscape, and ecosystem analysis",
    icon: "Rocket",
    category: "business",
    defaultDepth: "medium",
    promptPrefix: "Analyze the startup ecosystem including funding trends, emerging companies, venture capital activity, and entrepreneurial opportunities. ",
    suggestedQueries: [
      "AI agent startup funding landscape 2024",
      "Climate tech unicorns and growth potential",
      "India SaaS startup ecosystem analysis",
    ],
    tags: ["startup", "funding", "venture"],
    color: "purple",
  },
  {
    id: "climate-environment",
    name: "Climate & Environment",
    description: "Climate science, sustainability research, environmental policy, and green technology",
    icon: "Leaf",
    category: "general",
    defaultDepth: "deep",
    promptPrefix: "Analyze climate and environmental research including scientific findings, sustainability solutions, policy effectiveness, and technological innovations. ",
    suggestedQueries: [
      "Direct air capture technology viability",
      "Renewable energy grid storage solutions",
      "Biodiversity loss economic impact",
    ],
    tags: ["climate", "sustainability", "environment"],
    color: "green",
  },
];

export function getTemplateById(id: string): ResearchTemplate | undefined {
  return RESEARCH_TEMPLATES.find((t) => t.id === id);
}

export function getTemplatesByCategory(category: ResearchTemplate["category"]): ResearchTemplate[] {
  return RESEARCH_TEMPLATES.filter((t) => t.category === category);
}

export function applyTemplateToQuery(template: ResearchTemplate, userQuery: string): string {
  return template.promptPrefix + userQuery;
}
