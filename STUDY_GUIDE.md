# ResearchOS - Complete Study Guide

*A Comprehensive Guide for Developers*

---

## Table of Contents
1. [High-Level Overview](#1-high-level-overview)
2. [Unified Data Architecture](#2-unified-data-architecture)
3. [Complete Data Flow](#3-complete-data-flow)
4. [Pipeline Breakdown](#4-pipeline-breakdown)
5. [Key Files Explained](#5-key-files-explained)
6. [Frontend Architecture](#6-frontend-architecture)
7. [Normalizer System](#7-normalizer-system)
8. [Trust Score Explained](#8-trust-score-explained)
9. [Auto-Correction System](#9-auto-correction-system)
10. [Interview Mode](#10-interview-mode)

---

## 1. High-Level Overview

### What is ResearchOS?

ResearchOS is a **self-correcting AI research system** that automatically researches any topic, validates information, checks for errors, and produces high-quality reports. Think of it as having a team of AI experts working together: one researches, another fact-checks, another looks for contradictions, and finally everything gets polished.

### The Core Idea: Self-Correction

The key innovation is **automatic self-correction**. The system doesn't just generate output once - it checks its own work and retries if quality is low. This makes the output reliable and trustworthy.

### Key Differentiators

1. **Self-Correction**: Unlike simple chatbots, this checks its own work
2. **Multiple Validation Layers**: Fact-check → contradiction → plagiarism → trust score
3. **Auto-Retry**: Doesn't give up on first attempt
4. **Unified Data**: Single source of truth for all layers

---

## 2. Unified Data Architecture

The most important concept in ResearchOS is the **Unified Data Architecture**. This ensures data flows consistently from pipeline → database → frontend.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        PIPELINE (lib/langgraph/flow.ts)                │
│                                                                         │
│  Raw state from 13 agents:                                            │
│  - reportResult, debateResult, dissertationResult                     │
│  - factCheckResult, contradictionResult                                │
│  - researchResult (webResults)                                         │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │ normalizeResearch()
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    NORMALIZER (lib/normalizer/)                        │
│                                                                         │
│  Transforms raw nested data → Canonical ResearchOutput:                 │
│  - reportResult.title → report.title                                   │
│  - debateResult.forPosition.arguments → debate.pro                     │
│  - debateResult.judgeAnalysis → debate.judge                           │
│  - researchResult.webResults → sources[]                              │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    ▼                         ▼
         ┌──────────────────┐      ┌──────────────────────┐
         │   MONGODB        │      │   SSE STREAMING      │
         │   (Storage)      │      │   (Real-time UI)     │
         └────────┬──────────┘      └──────────┬───────────┘
                  │                             │
                  └─────────────┬───────────────┘
                                ▼
                    ┌───────────────────────────┐
                    │   FRONTEND (React)       │
                    │                           │
                    │   result.report          │
                    │   result.debate          │
                    │   result.sources         │
                    └───────────────────────────┘
```

### Why Unified Data?

1. **Consistency**: MongoDB, streaming, and frontend all use the same structure
2. **Backwards Compatible**: Handles both old and new data formats
3. **Single Source of Truth**: One type definition to maintain
4. **Easy Debugging**: Normalizer logs show exactly what transforms

### Canonical Type (`lib/types/schema.ts`)

```typescript
interface ResearchOutput {
  report: {
    title: string;
    executiveSummary: string;
    introduction: string;
    keyFindings: string[];
    detailedAnalysis: string;
    implications: string;
    limitations: string;
    conclusion: string;
    references: string[];
    markdown: string;
    sections: any[];
  };

  dissertation?: any;
  synopsis?: any;
  progressReports?: any[];

  debate: {
    pro: { claim: string; evidence: string }[];
    con: { claim: string; evidence: string }[];
    judge: {
      winner: string;
      verdict: string;
      reasoning: string;
      confidence: number;
      score: { pro: number; con: number };
      keyInsights: string[];
    };
  };

  sources: {
    title: string;
    url: string;
    snippet?: string;
  }[];

  trustScore: number;
  confidenceScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;

  executionTime: number;
  graphData: { nodes: any[]; edges: any[] };
}
```

---

## 3. Complete Data Flow

### Step 1: User enters query in Dashboard
- User visits `app/dashboard/page.tsx`
- Enters research question (e.g., "Impact of AI on healthcare")
- Selects depth (basic/medium/deep)

### Step 2: Request sent to API
- Dashboard calls `/api/research/stream` endpoint
- Sends JSON: `{ query: "...", depth: "medium" }`

### Step 3: API receives request
- File: `app/api/research/stream/route.ts`
- Validates input, checks cache
- Creates a streaming response (SSE)

### Step 4: runResearchFlow() is called
- File: `lib/langgraph/flow.ts`
- This is the MAIN pipeline that orchestrates everything
- Creates initial state with all fields set to null/zero

### Step 5-13: Pipeline executes (13 steps)

| Step | Agent/Plugin | Progress | Purpose |
|------|-------------|----------|---------|
| 5 | Planner | 5% | Break question into sub-questions |
| 6 | Researcher | 15-50% | Search web, gather information |
| 7 | FactChecker + Contradiction | 50-60% | Validate claims, find conflicts |
| 8 | Reflection | 70% | Improve if confidence < 80% |
| 9 | Synthesis | 80% | Combine all findings |
| 10 | Report + Dissertation + Synopsis | 92% | Generate output |
| 11 | Validator | 93% | Check structure |
| 12 | Plagiarism + Rewrite | 94-96% | Check originality |
| 13 | Trust-Score + Formatter | 96-97% | Calculate scores |

### Step 14: Debate Mode
- Generates pro/con arguments
- Has a "judge" decide winner

### Step 15: Normalization
- `normalizeResearch()` transforms raw state → canonical format
- Console logs: "RAW:" and "NORMALIZED:"

### Step 16: Save to Database
- Stores normalized data to MongoDB
- Uses single source of truth format

### Step 17: Stream to Frontend
- SSE events update UI in real-time
- Graph visualization updates nodes

### Step 18: History Loading
- `GET /api/research/history?id=xxx`
- Returns stored normalized document
- Backward compatibility handles old data

---

## 4. Pipeline Breakdown

### The 13 Pipeline Steps

| Step | Component | File | Purpose |
|------|-----------|------|---------|
| 1 | **Planner** | `lib/agents/planner.ts` | Breaks question into sub-questions |
| 2 | **Researcher** | `lib/agents/researcher.ts` | Searches web, gathers information |
| 3 | **FactChecker** | `lib/agents/factChecker.ts` | Validates claims |
| 4 | **Contradiction** | `lib/agents/contradiction.ts` | Finds conflicting info |
| 5 | **Reflection** | `lib/agents/reflection.ts` | Improves if confidence < 80% |
| 6 | **Synthesis** | `lib/agents/synthesis.ts` | Combines everything |
| 7 | **Report** | `lib/agents/report.ts` | Formats final report |
| 8 | **Validator** | `lib/plugins/validator.ts` | Ensures required structure |
| 9 | **Plagiarism** | `lib/plugins/plagiarism.ts` | Checks originality |
| 10 | **Rewrite** | `lib/plugins/rewrite.ts` | Rewrites if plagiarism > 60% |
| 11 | **Trust-Score** | `lib/plugins/trust-score.ts` | Calculates reliability |
| 12 | **Formatter** | `lib/plugins/formatter.ts` | Final formatting |
| 13 | **Debate** | `lib/agents/pro-con-judge.ts` | Pro/Con/Judge analysis |

### Why So Many Steps?

Think of it like a research team:
- **Planner** = Team lead planning the approach
- **Researcher** = Research assistant gathering data
- **FactChecker** = Quality control
- **Contradiction** = Devil's advocate
- **Reflection** = Senior reviewer
- **Synthesis** = Report writer
- **Report** = Final editor
- **Plugins** = Quality assurance

---

## 5. Key Files Explained

### lib/normalizer/normalizeResearch.ts (NEW - MOST IMPORTANT FOR DATA)

**What it does**: Transforms raw pipeline output to canonical format.

**Key transformations**:
```typescript
// 1. Report
reportResult.title → report.title
reportResult.keyFindings → report.keyFindings

// 2. Debate
debateResult.forPosition.arguments → debate.pro[]
debateResult.againstPosition.arguments → debate.con[]
debateResult.judgeAnalysis → debate.judge

// 3. Sources
researchResult.webResults → sources[]

// 4. Confidence Score (calculated)
confidenceScore = 0.5 * trustScore + 0.3 * sourceReliability + 0.2 * (100 - plagiarismScore)
```

**Why it exists**: Ensures MongoDB, streaming, and frontend all use the same data structure.

### lib/langgraph/flow.ts (MOST IMPORTANT FOR PIPELINE)

**What it does**: Central orchestrator - runs each agent in sequence, handles errors, streams progress.

**Key functions**:
- `runResearchFlow()` - Main entry point
- `withTimeout()` - Prevents agent hangs
- `createGraphData()` - Sets up visualization
- `updateNodeStatus()` - Updates graph node statuses

### lib/types/schema.ts (Canonical Types)

**What it does**: Defines the single source of truth for data structure.

**Key interfaces**:
- `ResearchOutput` - Main result type
- `DebateData` - Debate structure
- `Source` - Source info

### lib/types/dashboard.ts (Frontend Types)

**What it does**: Defines React/UI types for rendering.

**Key interfaces**:
- `ResearchResult` - Frontend result
- `ReportData`, `DissertationData`, `SynopsisData`
- `GraphNode`, `GraphEdge`

### app/api/research/stream/route.ts

**What it does**: HTTP endpoint that receives requests and streams results.

**Key operations**:
1. Validates request
2. Calls `runResearchFlow()`
3. Streams SSE events
4. Saves normalized data to MongoDB

### app/dashboard/hooks/useDashboardState.ts

**What it does**: Frontend state management + history loading.

**Key functions**:
- `handleStartResearch` - Initiates research
- `handleLoadHistory` - Loads from MongoDB with backward compatibility
- SSE event handling

---

## 6. Frontend Architecture

### Overview

The frontend is built with Next.js 14 App Router and uses Server-Sent Events (SSE) for real-time streaming.

### Key State Management

```typescript
const {
  query, setQuery,
  depth, setDepth,
  isLoading, currentStatus, progress,
  result: activeResult, displayedResult,
  liveGraphData,
  handleStartResearch,
  handleLoadHistory,
  history, savedQueries
} = useDashboardState();
```

### SSE Events

```typescript
type StreamEventType =
  | "stage"        // Status update
  | "progress"     // Progress percentage
  | "sources"      // Source count
  | "graph"        // Graph data updates
  | "complete"     // Research complete
  | "flow_complete" // Flow complete with state
  | "error";       // Error occurred
```

### Dashboard Components

| Component | File | Purpose |
|-----------|------|---------|
| **DebateMode** | `app/dashboard/components/DebateMode.tsx` | Pro/Con/Judge display |
| **GraphSection** | `app/dashboard/components/GraphSection.tsx` | Agent flow visualization |
| **TrustSection** | `app/dashboard/components/TrustSection.tsx` | Trust score display |
| **StatsSection** | `app/dashboard/components/StatsSection.tsx` | Confidence/sources/time |
| **ReportTab** | `app/dashboard/sections/ReportTab.tsx` | Report content |
| **SourcesTab** | `app/dashboard/sections/SourcesTab.tsx` | Source list |
| **DissertationTab** | `app/dashboard/sections/DissertationTab.tsx` | Chapters |

### Agent Graph

The graph visualizes pipeline execution:

```typescript
// Node statuses
const nodeColors = {
  pending: { bg: "bg-slate-500/20", border: "border-slate-500/50" },
  active:  { bg: "bg-violet-500/20", border: "border-violet-500" },
  complete: { bg: "bg-green-500/20", border: "border-green-500" },
  skipped: { bg: "bg-yellow-500/20", border: "border-yellow-500/50" },
  error: { bg: "bg-red-500/20", border: "border-red-500" },
};
```

---

## 7. Normalizer System

### How Normalization Works

The normalizer (`lib/normalizer/normalizeResearch.ts`) transforms raw nested data to flat canonical format:

```typescript
export function normalizeResearch(raw: RawResearchData): ResearchOutput {
  // 1. Report transformation
  const report = normalizeReport(raw.reportResult);
  
  // 2. Debate transformation  
  const debate = normalizeDebate(raw.debateResult);
  
  // 3. Sources transformation
  const sources = normalizeSources(raw.researchResult?.webResults);
  
  // 4. Score calculation
  const confidenceScore = calculateConfidenceScore({
    trustScore,
    sourceReliability,
    plagiarismScore,
  });
  
  return { report, debate, sources, confidenceScore, ... };
}
```

### Key Transformations

| Raw Data | Canonical Format |
|----------|-----------------|
| `reportResult.title` | `report.title` |
| `reportResult.keyFindings` | `report.keyFindings` |
| `debateResult.forPosition.arguments` | `debate.pro[]` |
| `debateResult.judgeAnalysis.winner` | `debate.judge.winner` |
| `researchResult.webResults` | `sources[]` |

### Backward Compatibility

The frontend hook handles old data formats:

```typescript
// Detect if data is in old format
const hasNewFormat = raw.report && raw.debate && raw.sources;

if (!hasNewFormat) {
  // Transform old format to new
  normalized = {
    report: raw.reportResult ? { ... } : null,
    debate: raw.debateResult ? { ... } : null,
    sources: raw.researchResult?.webResults || [],
    ...
  };
}
```

---

## 8. Trust Score Explained

### How Trust Score Works

The trust score (0-100) is calculated from 4 factors:

| Factor | Weight | What it measures |
|--------|--------|------------------|
| **Source Count** | 30% | How many unique sources found |
| **Source Reliability** | 40% | Quality of sources (.edu/.gov = high) |
| **Consistency** | 20% | How many contradictions found |
| **Citation Coverage** | 10% | Percentage of claims with citations |

### Confidence Score Formula

```typescript
const confidenceScore = 
  0.5 * trustScore +
  0.3 * sourceReliability +
  0.2 * (100 - plagiarismScore);
// Clamped between 0-100
```

### Trust Score Thresholds

- **75+**: High confidence - trust the results
- **50-74**: Medium - verify important claims
- **Below 50**: Low - be skeptical

---

## 9. Auto-Correction System

### When Does Regeneration Happen?

The system retries in THREE scenarios:

| Condition | Action | Max Retries |
|-----------|--------|-------------|
| `validationFailed` | Regenerate synthesis | 2 |
| `trustScore < 60` | Regenerate synthesis | 2 |
| `plagiarismScore > 60` | Rewrite content | 2 |

### Why Retries Exist

No AI is perfect. Retries provide:
1. **Reliability**: Bad output gets regenerated
2. **Quality**: System doesn't give up easily
3. **Learning**: Each retry can improve result

---

## 10. Interview Mode

### How to Explain This Project

> "ResearchOS is a multi-agent AI research system that automatically researches any topic and produces a validated report. It uses a 13-step pipeline with specialized agents: planner, researcher, fact-checker, contradiction analyzer, reflection, synthesis, and report agents. After generation, plugins validate quality - checking structure, plagiarism, and calculating trust scores. The system has auto-correction: if validation fails or trust score is low, it regenerates the content. A key innovation is the Unified Data Architecture: all data flows through a normalizer that ensures MongoDB, streaming, and frontend all use the same canonical format. Every result is recorded to feedback memory for continuous improvement."

### One-Line Summary

"A self-correcting, multi-agent AI research pipeline with unified data architecture that validates its own output and retries when quality is insufficient."

### Key Technical Concepts to Know

1. **Server-Sent Events (SSE)**: Real-time streaming from backend to frontend
2. **MongoDB**: Stores normalized research results per user
3. **React Flow**: Visualizes agent pipeline execution
4. **LangChain**: Orchestrates LLM calls
5. **Normalization**: Transforms data between formats
6. **Auto-correction**: Automatic retry on low quality

---

## Quick Reference Card

| Term | Definition |
|------|------------|
| **Agent** | AI component specialized for one task |
| **Plugin** | Quality check that runs after agents |
| **Normalizer** | Transforms data to canonical format |
| **SSE** | Server-Sent Events for real-time updates |
| **Trust Score** | 0-100 reliability rating |
| **Pipeline** | The 13-step sequence of execution |
| **Flow** | The orchestration code in flow.ts |
| **Auto-Correction** | Auto-retry when quality is low |

---

## Database Schema (MongoDB)

### Collection: `research_results`

Stores **normalized** data:

```typescript
{
  _id: ObjectId,
  userId: string,
  query: string,
  depth: "basic" | "medium" | "deep",
  
  // Normalized format:
  report: { title, executiveSummary, keyFindings, ... },
  debate: {
    pro: [{ claim, evidence }],
    con: [{ claim, evidence }],
    judge: { winner, verdict, reasoning, score, keyInsights }
  },
  sources: [{ title, url, snippet }],
  
  trustScore: number,
  confidenceScore: number,
  plagiarismScore: number,
  sourceReliability: number,
  contradictionCount: number,
  
  executionTime: number,
  graphData: { nodes: [...], edges: [...] },
  
  createdAt: Date,
  updatedAt: Date
}
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/research/stream` | SSE streaming research |
| GET | `/api/research/history` | User research history |
| POST | `/api/research/queries` | Save query |
| DELETE | `/api/research/queries/[id]` | Delete query |
| POST | `/api/dissertation` | Generate dissertation |
| POST | `/api/report` | HTML export |

---

## Extension Points

1. **Add new agents**: Create in `lib/agents/` and add to `lib/langgraph/flow.ts`
2. **New normalizers**: Add transformation logic to `lib/normalizer/normalizeResearch.ts`
3. **New plugins**: Add to `lib/plugins/`
4. **UI tabs**: Add to `app/dashboard/sections/`
5. **Database alternatives**: Replace `lib/db/mongodb.ts`

---

*End of Study Guide*