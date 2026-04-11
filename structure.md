# ResearchOS - Project Architecture

## Overview

ResearchOS is an autonomous AI research system that orchestrates multiple AI agents to conduct comprehensive research on any topic. It uses a sequential multi-agent pipeline to plan, research, fact-check, analyze contradictions, reflect, synthesize, and generate reports.

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **AI/LLM**: LangChain with Mistral AI
- **Database**: MongoDB
- **UI**: Tailwind CSS, shadcn/ui components, Framer Motion
- **Vector Store**: Custom embeddings with cosine similarity

---

## Project Structure

```
ros/
├── app/                          # Next.js App Router pages
│   ├── page.tsx                  # Main UI component
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Global styles
│   └── api/                      # API Routes
│       ├── research/
│       │   ├── route.ts          # Main research endpoint
│       │   └── queries/
│       │       ├── route.ts      # Save/load queries
│       │       └── [id]/route.ts # Delete query by ID
│       └── report/
│           └── route.ts          # Report generation/export
│
├── lib/                          # Core library code
│   ├── config.ts                 # Configuration (API keys, DB URI)
│   ├── model.ts                 # LLM model factory (Mistral)
│   ├── utils.ts                 # Utility functions
│   │
│   ├── agents/                  # AI Agent implementations
│   │   ├── index.ts             # Agent exports
│   │   ├── planner.ts           # Query planning agent
│   │   ├── researcher.ts        # Research execution agent
│   │   ├── factChecker.ts       # Fact validation agent
│   │   ├── contradiction.ts     # Contradiction detection agent
│   │   ├── reflection.ts        # Reflection/improvement agent
│   │   ├── synthesis.ts         # Content synthesis agent
│   │   └── report.ts            # Report generation agent
│   │
│   ├── generator/               # Content generators
│   │   ├── dissertation.ts      # Academic dissertation generator
│   │   ├── synopsis.ts         # Research synopsis generator
│   │   └── progress.ts         # Progress report generator
│   │
│   ├── langgraph/               # Agent orchestration
│   │   └── flow.ts              # Sequential agent pipeline
│   │
│   ├── db/                      # Database layer
│   │   └── mongodb.ts           # MongoDB operations
│   │
│   └── rag/                     # Retrieval-Augmented Generation
│       ├── embeddings.ts        # Text embeddings & vector store
│       └── retriever.ts         # Multi-hop & simple retriever
│
├── components/                   # React components
│   ├── AgentGraph.tsx           # Agent flow visualization
│   ├── AnalyticsCharts.tsx      # Analytics dashboard
│   └── ui/                      # shadcn/ui components
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── select.tsx
│       ├── tabs.tsx
│       ├── accordion.tsx
│       ├── progress.tsx
│       └── badge.tsx
│
└── public/                      # Static assets
```

---

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER INTERFACE                                  │
│                              (app/page.tsx)                                  │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 │ POST /api/research
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        API ROUTE LAYER                                      │
│                    (app/api/research/route.ts)                             │
│                                                                             │
│  1. Validate request (query, depth)                                        │
│  2. Call runResearchFlow()                                                  │
│  3. Generate dissertation/synopsis/progress in parallel                    │
│  4. Save to MongoDB                                                        │
│  5. Return combined response                                               │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 │ runResearchFlow(query, depth)
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    AGENT ORCHESTRATION LAYER                                │
│                    (lib/langgraph/flow.ts)                                  │
│                                                                             │
│  Sequential Pipeline:                                                      │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌─────────────┐              │
│  │ Planner  │─▶│Researcher│─▶│FactChecker│─▶│Contradiction│              │
│  └──────────┘  └──────────┘  └───────────┘  └─────────────┘              │
│       │                                            │                        │
│       │                                            ▼                        │
│       │                                 ┌─────────────────┐                 │
│       │                                 │   Reflection   │                 │
│       │                                 └────────┬────────┘                 │
│       │                                          │                          │
│       │                                          ▼                          │
│       │                                 ┌─────────────────┐                 │
│       │                                 │    Synthesis   │                 │
│       │                                 └────────┬────────┘                 │
│       │                                          │                          │
│       │                                          ▼                          │
│       │                                 ┌─────────────────┐                 │
│       └─────────────────────────────────▶│     Report      │                 │
│                                         └─────────────────┘                 │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 │ Each agent uses createMistralModel()
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        MODEL LAYER                                          │
│                    (lib/model.ts)                                           │
│                                                                             │
│  createMistralModel(model, temperature)                                   │
│       │                                                                     │
│       └──▶ ChatMistralAI (@langchain/mistralai)                            │
│                  │                                                          │
│                  └──▶ getMistralApiKey() from config.ts                   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Agent Pipeline Details

| Step | Agent | Function | Input | Output |
|------|-------|----------|-------|--------|
| 1 | **Planner** | Break query into sub-questions | query, depth | {subQuestions, searchTerms} |
| 2 | **Researcher** | Gather information | query, subQuestions, depth | {findings, connections, gaps, summary} |
| 3 | **FactChecker** | Validate claims | researchContent, query | {validatedClaims, reliability, notes} |
| 4 | **Contradiction** | Detect conflicts | researchContent, query | {contradictions, consistency} |
| 5 | **Reflection** | Improve content | researchContent, factCheck, contradiction, query, depth | {weaknesses, enhancedContent, score} |
| 6 | **Synthesis** | Combine all findings | plannerOutput, researchFindings, factCheck, contradiction, reflection | {title, summary, sections, confidence} |
| 7 | **Report** | Generate final report | synthesisContent, factCheckSummary, contradictionSummary | {title, executiveSummary, keyFindings, markdown} |

---

## API Endpoints

### POST /api/research
Main research endpoint that triggers the full agent pipeline.

**Request:**
```json
{
  "query": "Impact of AI on healthcare",
  "depth": "medium"
}
```

**Response:**
```json
{
  "success": true,
  "report": { ... },
  "dissertation": { ... },
  "synopsis": { ... },
  "progressReports": { ... },
  "confidenceScore": 85,
  "sources": [...],
  "graphData": { nodes: [...], edges: [...] },
  "executionTime": 45000
}
```

### GET/POST /api/research/queries
Manage saved queries in MongoDB.

### DELETE /api/research/queries/[id]
Delete a saved query.

### POST /api/report
Generate HTML export of research results.

---

## Database Schema (MongoDB)

### Collection: `research_results`
```typescript
{
  _id: ObjectId,
  id: string,
  query: string,
  depth: "basic" | "medium" | "deep",
  status: string,
  plannerOutput: { subQuestions: string[], searchTerms: string[] },
  researchResult: { findings: [...], connections, knowledgeGaps, overallSummary },
  factCheckResult: { validatedClaims: [...], overallReliability, verificationNotes },
  contradictionResult: { contradictions: [...], overallConsistency },
  synthesisResult: { title, executiveSummary, keyInsights, sections, conclusion, references, confidenceScore },
  reportResult: { title, executiveSummary, introduction, keyFindings, detailedAnalysis, implications, limitations, conclusion, references, markdown },
  confidenceScore: number,
  executionTime: number,
  graphData: { nodes: [...], edges: [...] },
  createdAt: Date,
  updatedAt: Date
}
```

### Collection: `saved_queries`
```typescript
{
  _id: ObjectId,
  id: string,
  query: string,
  title: string,
  preview: string,
  confidenceScore: number,
  createdAt: Date,
  updatedAt: Date
}
```

---

## Component Hierarchy

```
app/layout.tsx
└── app/page.tsx
    ├── Header (Brand, Badge, Command)
    ├── Main Content Grid (2 columns on XL)
    │   ├── Left Column
    │   │   ├── Research Query Card
    │   │   │   ├── Input (query)
    │   │   │   ├── Select (depth)
    │   │   │   └── Button (Start Research)
    │   │   ├── Agent Status Card (while loading)
    │   │   │   ├── Progress Bar
    │   │   │   └── Status Steps (animated)
    │   │   ├── Error Card (if error)
    │   │   └── Saved Queries Card
    │   │       └── List of saved queries
    │   │
    │   └── Right Column (Results)
    │       ├── Typing Progress Card (while generating)
    │       ├── Stats Cards (Confidence, Sources, Time)
    │       ├── Agent Flow Visualization
    │       │   └── AgentGraph Component
    │       ├── Analytics Dashboard
    │       │   └── AnalyticsCharts Component
    │       └── Tabs
    │           ├── Report Tab
    │           │   ├── Executive Summary (Accordion)
    │           │   ├── Key Findings (Accordion)
    │           │   ├── Detailed Analysis (Accordion)
    │           │   ├── Conclusion (Accordion)
    │           │   └── References (Accordion)
    │           ├── Dissertation Tab
    │           │   └── Chapters (Accordion)
    │           ├── Synopsis Tab
    │           │   ├── Introduction
    │           │   ├── Objectives
    │           │   └── Chapter Plan
    │           └── Progress Tab
    │               └── Progress Reports (Accordion)
    │
    └── Empty State (when no results)
```

---

## Configuration

Environment variables (`.env.local`):
```env
MISTRAL_API_KEY=your_mistral_api_key
OPENAI_API_KEY=your_openai_api_key  # optional fallback
MONGODB_URI=mongodb://localhost:27017
```

---

## Key Dependencies

- `@langchain/mistralai` - Mistral AI LLM integration
- `@langchain/core` - LangChain core (prompts, chains, output parsers)
- `mongodb` - MongoDB driver
- `framer-motion` - Animations
- `lucide-react` - Icons
- `shadcn/ui` - UI component library (from @/components/ui)

---

## Extension Points

1. **Add new agents**: Create in `lib/agents/` and add to `flow.ts`
2. **RAG enhancement**: Use `lib/rag/embeddings.ts` and `lib/rag/retriever.ts`
3. **New generators**: Add to `lib/generator/` (like dissertation/synopsis)
4. **Database alternatives**: Replace MongoDB in `lib/db/mongodb.ts`
5. **UI components**: Add to `components/ui/` following shadcn patterns