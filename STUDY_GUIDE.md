# ResearchOS - Complete Study Guide

*A Comprehensive Guide for Developers*

---

## Table of Contents
1. [High-Level Overview](#1-high-level-overview)
2. [Complete Data Flow](#2-complete-data-flow)
3. [Pipeline Breakdown](#3-pipeline-breakdown)
4. [Key Files Explained](#4-key-files-explained)
5. [Frontend Architecture](#5-frontend-architecture)
6. [Frontend Components](#6-frontend-components)
7. [Plugin System](#7-plugin-system)
8. [Trust Score Explained](#8-trust-score-explained)
9. [Auto-Correction System](#9-auto-correction-system)
10. [Feedback Memory](#10-feedback-memory)
11. [Common Confusions](#11-common-confusions)
12. [Interview Mode](#12-interview-mode)

---

## 1. High-Level Overview

### What is ResearchOS?

ResearchOS is a **self-correcting AI research system** that automatically researches any topic, validates information, checks for errors, and produces high-quality reports. Think of it as having a team of AI experts working together: one researches, another fact-checks, another looks for contradictions, and finally everything gets polished.

### The Core Idea: Self-Correction

The key innovation is **automatic self-correction**. The system doesn't just generate output once - it checks its own work and retries if quality is low. This makes the output reliable and trustworthy.

**Simple analogy**: It's like writing an essay, then having a teacher review it, checking for plagiarism, and rewriting if needed - all automatically.

---

## 2. Complete Data Flow

Here's exactly how data moves through the system, step by step:

### Step 1: User enters query in Dashboard
- User visits `app/dashboard/page.tsx`
- Enters research question (e.g., "Impact of AI on healthcare")
- Selects depth (basic/medium/deep)

### Step 2: Request sent to API
- Dashboard calls `/api/research/stream` endpoint
- Sends JSON: `{ query: "...", depth: "medium" }`

### Step 3: API receives request
- File: `app/api/research/stream/route.ts`
- Validates input
- Checks cache (if enabled)
- Creates a streaming response

### Step 4: runResearchFlow() is called
- File: `lib/langgraph/flow.ts`
- This is the MAIN pipeline that orchestrates everything
- Creates initial state with all fields set to null/zero

### Step 5: Planner executes (5% progress)
- **Agent**: `plannerAgent` in `lib/agents/planner.ts`
- Takes the user's question
- Breaks it into 5-8 detailed sub-questions
- Generates search terms
- Example: "Impact of AI on healthcare" → sub-questions like "What are current AI applications in diagnosis?" and "What are the ethical concerns?"

### Step 6: Researcher executes (15-50% progress)
- **Agent**: `researcherAgent` in `lib/agents/researcher.ts`
- Searches the web using searchWeb()
- Answers each sub-question
- Returns detailed findings with sources
- Runs multiple times based on depth (1x for basic, 2x for medium, 3x for deep)

### Step 7: Fact-Checker executes (50% progress)
- **Agent**: `factCheckerAgent` in `lib/agents/factChecker.ts`
- Analyzes the research content
- Validates each claim
- Gives reliability score (0-100)
- Flags uncertain claims

### Step 8: Contradiction Analyzer executes (60% progress)
- **Agent**: `contradictionAgent` in `lib/agents/contradiction.ts`
- Looks for conflicting information
- Finds expert disagreements
- Gives consistency score (0-100)

### Step 9: Reflection (Conditional, 70% progress)
- **Agent**: `reflectionAgent` in `lib/agents/reflection.ts`
- Only runs if preliminary confidence < 80%
- Identifies weaknesses in the research
- Suggests improvements
- Produces "enhanced content"

### Step 10: Synthesis executes (80% progress)
- **Agent**: `synthesisAgent` in `lib/agents/synthesis.ts`
- Combines all previous work
- Creates structured output: title, summary, key insights, sections
- Calculates confidence score

### Step 11: Report Generation (92% progress)
- **Agent**: `reportAgent` in `lib/agents/report.ts`
- Formats everything into final report
- Adds citations, references
- Also generates: dissertation, synopsis, progress reports (in parallel)

### Step 12: PLUGINS execute (93-98% progress)

**Validator Plugin** (`lib/plugins/validator.ts`):
- Checks report structure
- Ensures title, summary, sections exist
- Validates content isn't empty

**Plagiarism Plugin** (`lib/plugins/plagiarism.ts`):
- Compares output to sources
- Checks for repetition
- Calculates plagiarism score

**Rewrite Plugin** (`lib/plugins/rewrite.ts`):
- Fixes problematic patterns (undefined, null, [object Object])
- Rewrites if plagiarism > 60%

**Trust Score Plugin** (`lib/plugins/trust-score.ts`):
- Calculates overall trust score
- Considers: source count, source quality, consistency, citations

**Formatter Plugin** (`lib/plugins/formatter.ts`):
- Final formatting

### Step 13: Debate Mode (98% progress)
- Runs parallel debate analysis
- Generates pro/con arguments
- Has a "judge" decide winner

### Step 14: Results saved to database
- Saves to MongoDB
- Caches result for future use

### Step 15: Feedback recorded
- Records to `lib/feedback-memory.ts`
- Used to improve future outputs

### Step 16: Streaming response to UI
- Frontend receives events
- Updates progress bar
- Shows live agent graph

### Step 17: Final output displayed
- Report, sources, debate, dissertation all shown
- User can download/export

---

## 3. Pipeline Breakdown

### The 7 Core Agents

| Agent | File | Purpose | Why It Exists |
|-------|------|---------|---------------|
| **Planner** | `lib/agents/planner.ts` | Breaks question into sub-questions | Without good questions, research is shallow |
| **Researcher** | `lib/agents/researcher.ts` | Searches web, gathers information | Core task - finding and compiling data |
| **Fact-Checker** | `lib/agents/factChecker.ts` | Validates claims | Catches misinformation before it reaches user |
| **Contradiction** | `lib/agents/contradiction.ts` | Finds conflicting info | Shows balanced view, reveals uncertainty |
| **Reflection** | `lib/agents/reflection.ts` | Improves content | Fills gaps, enhances quality |
| **Synthesis** | `lib/agents/synthesis.ts` | Combines everything | Creates structured, readable output |
| **Report** | `lib/agents/report.ts` | Formats final report | Produces polished deliverable |

### Why So Many Agents?

Think of it like a research team:
- **Planner** = Team lead planning the approach
- **Researcher** = Research assistant gathering data
- **Fact-Checker** = Quality control
- **Contradiction** = Devil's advocate
- **Reflection** = Senior reviewer
- **Synthesis** = Report writer
- **Report** = Final editor

Each agent specializes in ONE task, making the system reliable.

### The 5 Plugins (Post-Processing)

| Plugin | File | Purpose |
|--------|------|---------|
| **Validator** | `lib/plugins/validator.ts` | Ensures output has required structure |
| **Plagiarism** | `lib/plugins/plagiarism.ts` | Checks originality |
| **Rewrite** | `lib/plugins/rewrite.ts` | Fixes issues, rewrites if needed |
| **Trust Score** | `lib/plugins/trust-score.ts` | Calculates reliability score |
| **Formatter** | `lib/plugins/formatter.ts` | Final formatting |

### Why Plugins Come AFTER Synthesis?

1. **Validation** needs complete content to check
2. **Plagiarism** checks final wording, not intermediate steps
3. **Trust Score** needs all data (sources, contradictions, etc.)
4. **Rewrite** fixes final output, not work-in-progress

The order is logical: Agents create → Plugins polish

---

## 4. Key Files Explained

### lib/langgraph/flow.ts (MOST IMPORTANT)

**What it does**: This is the central orchestrator - the "brain" of the entire system. It defines the pipeline, runs each agent in sequence, handles errors, manages retries, and streams progress updates.

**When it runs**: Every time a user submits a research query.

**Why it exists**: Without this file, nothing works. It coordinates all agents and plugins.

**Key functions**:
- `runResearchFlow()` - Main entry point (lines 234-775)
- `withTimeout()` - Prevents any agent from hanging forever
- `createGraphData()` - Sets up visualization of agent flow
- Status updates - Emits progress events to frontend

### lib/agents/planner.ts

**What it does**: Takes a broad question and breaks it into 5-8 detailed sub-questions for thorough research.

**When it runs**: First step in pipeline (5% progress)

**Why it exists**: Good research needs specific questions. Asking "What is AI?" yields shallow results, but "What are the ethical concerns of AI in healthcare diagnosis?" yields depth.

### lib/agents/researcher.ts

**What it does**: Actually searches the web and compiles findings. Enforces academic integrity (paraphrasing, citations).

**When it runs**: Second step, runs multiple times based on depth setting

**Why it exists**: This is the core research engine - the "worker" of the system

### lib/agents/factChecker.ts

**What it does**: Validates claims in the research, flags false or unverified information

**When it runs**: After researcher completes

**Why it exists**: Prevents misinformation from reaching the user. Critical for trust.

### lib/agents/contradiction.ts

**What it does**: Finds conflicting viewpoints, expert disagreements

**When it runs**: In parallel with fact-checker

**Why it exists**: Balanced research must show multiple perspectives, not just one side

### lib/agents/reflection.ts

**What it does**: Self-improvement agent - reviews work, identifies weaknesses, enhances content

**When it runs**: Only if preliminary confidence < 80%

**Why it exists**: Provides quality assurance loop - catches what other agents missed

### lib/agents/synthesis.ts

**What it does**: Combines all previous work into structured format

**When it runs**: After reflection completes

**Why it exists**: Creates organized output (title, summary, sections) from raw research

### lib/agents/report.ts

**What it does**: Final formatting into deliverable report with citations

**When it runs**: After synthesis

**Why it exists**: Transforms data into readable, professional report

### lib/plugins/validator.ts

**What it does**: Checks that output has required fields (title, sections, etc.)

**When it runs**: After report generation, before plagiarism check

**Why it exists**: Catches malformed output before user sees it

### lib/plugins/plagiarism.ts

**What it does**: Compares output to sources, calculates originality score

**When it runs**: After validator

**Why it exists**: Ensures academic integrity

### lib/plugins/trust-score.ts

**What it does**: Calculates overall trust/reliability score (0-100)

**When it runs**: After rewrite (or after plagiarism if no rewrite needed)

**Why it exists**: Gives user confidence in results

### lib/feedback-memory.ts

**What it does**: Records every research result to a JSON file

**When it runs**: After each research completes (success or failure)

**Why it exists**: Enables system to learn from past results and improve

### app/api/research/stream/route.ts

**What it does**: HTTP endpoint that receives user requests and streams results

**When it runs**: When user clicks "Start Research"

**Why it exists**: Bridges frontend UI and backend pipeline

### app/dashboard/page.tsx

**What it does**: User interface for entering queries and viewing results

**When it runs**: When user visits /dashboard

**Why it exists**: The user-facing part of the system

---

## 5. Frontend Architecture

### Overview

The frontend is built with Next.js 14 App Router and uses a component-based architecture. It communicates with the backend via Server-Sent Events (SSE) for real-time streaming.

### Key Components Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Dashboard                             │
│  (app/dashboard/page.tsx - Main Container)              │
│                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │ Sidebar   │  │  Input    │  │  Results   │      │
│  │          │  │  Section  │  │  Panel    │      │
│  │ - Research │  │          │  │          │      │
│  │ - Explore │  │ - Query  │  │ - Report │      │
│  │ - Account │  │ - Depth  │  │ - Debate │      │
│  │          │  │ - Chips  │  │ - Sources│      │
│  └─────────────┘  └─────────────┘  └─────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### State Management

The dashboard uses React state hooks:

```typescript
const [query, setQuery] = useState("");           // Research query
const [depth, setDepth] = useState("medium");  // Research depth
const [isLoading, setIsLoading] = useState(false);  // Loading state
const [currentStatus, setCurrentStatus] = useState<AgentStatus>("idle");  // Pipeline status
const [progress, setProgress] = useState(0);  // Progress percentage
const [result, setResult] = useState<ResearchResult | null>(null);  // Results
const [activeTab, setActiveTab] = useState("research");  // Active view tab
```

### Real-time Streaming (SSE)

The frontend connects to `/api/research/stream` and receives events:

```typescript
// Event types received from backend
type StreamEventType =
  | "stage"      // Status update (planning, researching, etc.)
  | "progress"  // Progress percentage update
  | "sources"   // Source count update
  | "graph"     // Agent graph visualization data
  | "complete"  // Research complete
  | "error";    // Error occurred
```

### Event Handling

```typescript
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const line = decoder.decode(value);
  if (line.startsWith("data: ")) {
    const event = JSON.parse(line.slice(6));
    
    switch (event.type) {
      case "stage":
        setCurrentStatus(event.data.status);
        setStageMessage(event.data.message);
        break;
      case "progress":
        setProgress(event.data.progress);
        break;
      case "complete":
        setResult(event.data);
        break;
    }
  }
}
```

---

## 6. Frontend Components

### Component Overview

| Component | File | Purpose |
|-----------|------|--------|
| **AgentGraph** | `components/AgentGraph.tsx` | Visualizes agent pipeline |
| **AnalyticsCharts** | `components/AnalyticsCharts.tsx` | Recharts visualizations |
| **ResearchProgress** | `components/ResearchProgress.tsx` | Progress indicator |
| **DebateModeUI** | `components/DebateModeUI.tsx` | Debate display |
| **Toast** | `components/Toast.tsx` | Notifications |
| **DashboardLayout** | `components/dashboard/DashboardLayout.tsx` | AI OS layout |
| **CommandInput** | `components/dashboard/CommandInput.tsx` | Centerpiece input |
| **ResearchResultCard** | `components/dashboard/ResearchResultCard.tsx` | Result cards |

### AgentGraph Component

**File**: `components/AgentGraph.tsx`

**Purpose**: Real-time visualization of the agent pipeline using ReactFlow

**Key Functions**:

```typescript
// 1. Custom Node Rendering
function CustomNode({ data }) {
  // Renders each agent node with status colors
  const colors = nodeColors[data.status];
  return (
    <div className={`${colors.bg} ${colors.border}`}>
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center gap-2">
        {/* Node content */}
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

// 2. Node Status Colors
const nodeColors = {
  pending: { bg: "bg-slate-500/20", border: "border-slate-500/50" },
  active:  { bg: "bg-violet-500/20", border: "border-violet-500" },
  complete: { bg: "bg-green-500/20", border: "border-green-500" },
  skipped: { bg: "bg-yellow-500/20", border: "border-yellow-500/50" },
  error: { bg: "bg-red-500/20", border: "border-red-500" },
};

// 3. Graph Setup
<NODES>
  - Positioned nodes with ReactFlow's useNodesState
  - Custom nodeTypes with CustomNode
  - Animated edges with MarkerType.ArrowClosed
</NODES>

// 4. ReactFlow Configuration
<ReactFlow
  nodes={nodes}
  edges={edges}
  nodeTypes={nodeTypes}
  fitView
  fitViewOptions={{ padding: 0.2 }}
  defaultEdgeOptions={{
    type: 'smoothstep',
    animated: true,
    style: { stroke: '#8b5cf6' },
  }}
/>
```

**How It's Used**:

```typescript
// In dashboard/page.tsx
<AgentGraph 
  nodes={liveGraphData.nodes}
  edges={liveGraphData.edges}
/>
```

**Status Updates**:

The graph updates in real-time as the pipeline runs:
- **Pending**: Gray, waiting in queue
- **Active**: Violet with pulse animation
- **Complete**: Green checkmark
- **Error**: Red with X

### AnalyticsCharts Component

**File**: `components/AnalyticsCharts.tsx`

**Purpose**: Recharts-based visualizations for research analytics

**Key Charts**:

```typescript
// 1. Pie Chart - Research Depth Distribution
<PieChart>
  <Pie
    data={[
      { name: "Basic", value: depthCounts.basic },
      { name: "Medium", value: depthCounts.medium },
      { name: "Deep", value: depthCounts.deep },
    ]}
    innerRadius={50}
    outerRadius={80}
    dataKey="value"
  />
</PieChart>

// 2. Line Chart - Confidence Trend
<LineChart data={analytics.topQueries}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="name" />
  <YAxis domain={[0, 100]} />
  <Line 
    type="monotone" 
    dataKey="confidenceScore" 
    stroke="#8b5cf6" 
  />
</LineChart>

// 3. Bar Chart - Research by Depth
<BarChart data={depthCounts}>
  <XAxis dataKey="name" />
  <YAxis />
  <Bar dataKey="count" fill="#8b5cf6" />
</BarChart>

// 4. Area Chart - Activity Over Time
<AreaChart data={last12Months}>
  <defs>
    <linearGradient id="colorActivity">
      <stop offset="5%" stopColor="#8b5cf6" />
      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
    </linearGradient>
  </defs>
  <Area
    type="monotone"
    dataKey="count"
    stroke="#8b5cf6"
    fillOpacity={1}
    fill="url(#colorActivity)"
  />
</AreaChart>
```

### ResearchProgress Component

**File**: `components/ResearchProgress.tsx`

**Purpose**: Shows current research status with progress bar

**Key Elements**:

```typescript
// 1. Status Stepper
const statusSteps = [
  { key: "planning", label: "Planning", icon: <Target /> },
  { key: "researching", label: "Researching", icon: <Database /> },
  { key: "fact_checking", label: "Validating", icon: <Shield /> },
  { key: "analyzing_contradictions", label: "Analyzing", icon: <GitBranch /> },
  { key: "reflecting", label: "Reflecting", icon: <Lightbulb /> },
  { key: "synthesizing", label: "Synthesizing", icon: <Layers /> },
  { key: "generating_report", label: "Generating", icon: <FileText /> },
];

// 2. Progress Bar
<Progress value={progress} className="h-2" />

// 3. Stage Message
<div className="text-sm text-muted-foreground">
  {stageMessage}
</div>

// 4. Source Count Badge
<Badge variant="outline" className="gap-1">
  <Database className="w-3 h-3" />
  {sourcesCount} sources found
</Badge>
```

### New AI OS Components (2024)

#### DashboardLayout.tsx

**File**: `components/dashboard/DashboardLayout.tsx`

**Purpose**: Futuristic AI OS-style layout

```typescript
interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
  showAnalytics: boolean;
  onAnalyticsToggle: () => void;
  session: any;
  theme: string;
  testMode: boolean;
}

// Features:
// - Fixed top header with glass blur
// - Collapsible sidebar with Framer Motion
// - Grouped navigation (Research, Explore, Account)
// - Hover slide animations
```

#### CommandInput.tsx

**File**: `components/dashboard/CommandInput.tsx`

**Purpose**: Centerpiece research input

```typescript
// Features:
// - Large centered textarea
// - "What do you want to research today?" heading
// - Suggestion chips (clickable presets)
// - Focus glow effect with gradient border
// - Keyboard hint (Press Enter)
// - Depth selector + estimated time

const SUGGESTIONS = [
  "AI in healthcare",
  "Future of jobs",
  "Climate change solutions",
];
```

#### ResearchResultCard.tsx

**File**: `components/dashboard/ResearchResultCard.tsx`

**Purpose**: Enhanced result display

```typescript
// Features:
// - Metric cards with gradients
// - Hover scale animations
// - Confidence color indicators
// - Status badges (High/Medium/Low)

// MetricCard Component
function MetricCard({ icon, label, value, gradient }) {
  return (
    <Card className="bg-gradient-to-br from-[var(--card)]">
      <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="text-3xl font-bold">{value}</p>
    </Card>
  );
}
```

### UIUX Design System

**Colors** (CSS Variables):
```css
/* Dark Mode */
--background: 224 71.4% 4.1%;  /* #0c0c0f */
--foreground: 210 40% 98%;
--primary: 262.83 83.27% 57.8%;  /* #8b5cf6 */

/* Light Mode */
--background: 0 0% 98%;
--foreground: 222.2 84% 4.4%;
```

**Glass-morphism**:
```css
.glass-card {
  background: linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02));
  border: 1px solid var(--border);
  backdrop-filter: blur(20px);
}
```

**Animations** (Framer Motion):
```typescript
// Slide in sidebar
<motion.aside
  initial={{ x: -280 }}
  animate={{ x: 0 }}
  transition={{ type: "spring", damping: 25 }}
>

// Hover scale on cards
<motion.div whileHover={{ scale: 1.02, y: -4 }}>

// Tab transitions
<AnimatePresence mode="wait">
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
  />
</AnimatePresence>
```

---

## 8. Trust Score Explained

### How Trust Score Works (Simple Terms)

The trust score (0-100) is calculated from 4 factors:

| Factor | Weight | What it measures |
|--------|--------|------------------|
| **Source Count** | 30% | How many unique sources found (target: 10+) |
| **Source Reliability** | 40% | Quality of sources (.edu/.gov = high) |
| **Consistency** | 20% | How many contradictions found |
| **Citation Coverage** | 10% | Percentage of claims with citations |

**Formula**:
```
Trust Score = (sourceCount × 0.3) + (sourceReliability × 0.4) + (consistency × 0.2) + (citationCoverage × 0.1)
```

Example: If you have 10 sources (score: 100), reliable sources (90), no contradictions (100), good citations (80):
```
= (100 × 0.3) + (90 × 0.4) + (100 × 0.2) + (80 × 0.1)
= 30 + 36 + 20 + 8 = 94 (High trust)
```

---

## 9. Auto-Correction System

### What is sourceQuality?

Measures how trustworthy the information sources are:
- **.edu / .gov** = 90 (academic, government)
- **arxiv / nature / science** = 85 (scientific journals)
- **Other** = 50 (default)

### What is consistency?

Measures how many contradictions were found:
- No contradictions = 100
- 1-2 minor = 80-90
- Major conflicts = Below 70

### Why It Matters

The trust score tells users how reliable the research is:
- **75+**: High confidence - trust the results
- **50-74**: Medium - verify important claims
- **Below 50**: Low - be skeptical

The system automatically retries if trust score < 60!

---

## 7. Auto-Correction System

### When Does Regeneration Happen?

The system retries in TWO scenarios:

**Scenario 1: Validation Fails**
```
If validation fails:
  → Retry synthesis (up to 2 times)
```
This happens when output is missing required fields.

**Scenario 2: Low Trust Score**
```
If trustScore < 60:
  → Retry synthesis (up to 2 times)
```
This happens when sources are poor or contradictions are high.

### Why Retries Exist

No AI is perfect. Retries provide:
1. **Reliability**: Bad output gets regenerated
2. **Quality**: System doesn't give up easily
3. **Learning**: Each retry can improve result

### How System Becomes Reliable

1. **Multiple agents check work** (fact-check, contradiction, reflection)
2. **Plugins validate output** (validator, plagiarism, trust)
3. **Auto-retries** catch failures
4. **Feedback memory** learns from past results

---

## 10. Feedback Memory

### What is Stored?

Every research result is saved to `data/feedback-memory.json`:

```json
{
  "query": "What is AI?",
  "topic": "artificial intelligence",
  "trustScore": 85,
  "plagiarismScore": 15,
  "sourceReliability": 90,
  "contradictionCount": 0,
  "sourcesCount": 12,
  "success": true,
  "failures": [],
  "correctionsMade": 0,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### How It Improves Future Outputs

The system calculates **improvements**:
- If avg trust score < 70 → add more sources
- If plagiarism is high → be stricter on paraphrasing
- Common failures are tracked

This is stored in memory and used to tune future research (currently for analytics, extensible for prompt tuning).

---

## 11. Common Confusions

### "Why so many agents?"

Think of it like a factory assembly line:
- One person hammers, another paints, another inspects
- Each specializes → overall quality is higher
- If one step fails, you know exactly where

### "Why is the pipeline strict?"

The strict order ensures:
1. Research happens before checking (need data to check)
2. Plugins come after agents (need complete content)
3. Validation before user sees output

### "Why plugins after synthesis?"

Because plugins check the FINAL output:
- Plagiarism compares final wording to sources
- Trust score needs all factors (sources, contradictions, etc.)
- Validator checks complete structure

### "What if an agent fails?"

Each agent has a fallback:
- Planner fails → use original query as single question
- Researcher fails → return error message
- Others fail → use default values

The system doesn't crash - it gracefully degrades.

### "What is debate mode?"

At the end, the system runs a "debate":
- Takes the research topic
- Generates "pro" arguments
- Generates "con" arguments
- A "judge" evaluates which is stronger

This gives users a balanced perspective on controversial topics.

---

## 12. Interview Mode

### How to Explain This Project

> "ResearchOS is a multi-agent AI research system that automatically researches any topic and produces a comprehensive, validated report. It uses 7 specialized AI agents in sequence: a planner that breaks questions into sub-questions, a researcher that gathers information, a fact-checker that validates claims, a contradiction analyzer that finds opposing viewpoints, a reflection agent that improves content, a synthesis agent that organizes findings, and a report agent that formats the final output. After the agents complete, 5 plugins validate the quality - checking structure, plagiarism, and calculating a trust score. The system also has auto-correction: if validation fails or trust score is low, it regenerates the content. Every result is recorded to a feedback memory for continuous improvement. The entire system streams progress updates to the UI in real-time."

### One-Line Summary

"A self-correcting, multi-agent AI research pipeline that validates its own output and retries when quality is insufficient."

### Key Differentiators

1. **Self-Correction**: Unlike simple chatbots, this checks its own work
2. **Multiple Validation Layers**: Fact-check → contradiction → plagiarism → trust score
3. **Auto-Retry**: Doesn't give up on first attempt
4. **Feedback Loop**: Learns from past results
5. **Comprehensive Output**: Report + dissertation + synopsis + debate

---

## Quick Reference Card

| Term | Definition |
|------|------------|
| **Agent** | AI component specialized for one task |
| **Plugin** | Quality check that runs after agents |
| **Trust Score** | 0-100 reliability rating |
| **Pipeline** | The sequence of agents/plugins |
| **Flow** | The orchestration code in flow.ts |
| **Feedback Memory** | Historical record of results |
| **Self-Correction** | Auto-retry when quality is low |

---

# APPENDIX A: TypeScript Syntax Reference

## 1. Type Definitions

### Interface Declaration
```typescript
interface ResearchResult {
  title: string;
  confidenceScore: number;
  sources: string[];
}
```

### Type Alias
```typescript
type AgentStatus = "idle" | "planning" | "researching" | "complete" | "error";
```

### Union Types
```typescript
type ResearchDepth = "basic" | "medium" | "deep";
```

### Optional Properties
```typescript
interface GraphNode {
  id: string;
  label: string;
  status: "pending" | "active" | "complete";
  duration?: number;  // Optional - may be undefined
}
```

### Generic Types
```typescript
interface PipelineState<T> {
  data: T;
  status: AgentStatus;
}
```

---

## 2. Function Types

### Async Functions
```typescript
async function runResearchFlow(
  query: string,
  depth: string,
  onProgress?: ProgressCallback
): Promise<ResearchFlowResult> {
  // Await async operations
  const result = await runResearchFlow();
  return result;
}
```

### Generic Functions
```typescript
function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  errorMsg: string
): Promise<T> {
  return Promise.race([promise, timeoutPromise]);
}
```

### Callback Types
```typescript
type ProgressCallback = (event: StreamEvent) => void;

export interface StreamEvent {
  type: StreamEventType;
  data: unknown;
}
```

### Arrow Functions
```typescript
const handleStartResearch = useCallback(() => {
  setIsLoading(true);
  runResearch();
}, [query, depth]);
```

---

## 3. React Patterns

### useState Hook
```typescript
const [query, setQuery] = useState<string>("");
const [result, setResult] = useState<ResearchResult | null>(null);
const [isLoading, setIsLoading] = useState<boolean>(false);
```

### useCallback Hook
```typescript
const handleStartResearch = useCallback(async () => {
  const response = await fetch("/api/research/stream", {
    method: "POST",
    body: JSON.stringify({ query, depth }),
  });
}, [query, depth]);  // Dependencies array
```

### useEffect Hook
```typescript
useEffect(() => {
  loadHistory();
  loadSavedQueries();
}, []);  // Empty = run once on mount
```

### Generic Component Props
```typescript
interface CardProps<T extends React.PropsWithChildren> {
  data: T;
  onSelect?: (item: T) => void;
}
```

### Conditional Rendering
```typescript
{isLoading ? (
  <Loader />
) : (
  <Content />
)}

{result && (
  <ResultCard result={result} />
)}
```

---

## 4. Object Patterns

### Object Spread
```typescript
const updatedState = {
  ...currentState,
  status: "complete",
  progress: 100,
};
```

### Destructuring
```typescript
const { success, state, graphData } = await runResearchFlow();

const { 
  reportResult: { title, executiveSummary },
  confidenceScore 
} = result;
```

### Object Type Guard
```typescript
function isResearchResult(obj: unknown): obj is ResearchResult {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "title" in obj
  );
}
```

---

# APPENDIX B: Library Functions Reference

## 1. LangChain Functions (lib/langgraph/flow.ts)

### runResearchFlow()
```typescript
export async function runResearchFlow(
  query: string,
  depth: string = "medium",
  onProgress?: ProgressCallback
): Promise<ResearchFlowResult>
```
**Purpose**: Main pipeline orchestration
**Returns**: `{ success, state, graphData, executionTime }`

### withTimeout()
```typescript
async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  errorMsg: string
): Promise<T>
```
**Purpose**: Prevents agent timeout (default 180s)
**Example**: `await withTimeout(agent.run(), 180000, "Agent timeout")`

### emit()
```typescript
function emit(type: StreamEventType, data: unknown): void
```
**Purpose**: Send SSE event to frontend

### createGraphData()
```typescript
function createGraphData(): AgentGraphData
```
**Purpose**: Initialize ReactFlow visualization data

---

## 2. Agent Functions (lib/agents/)

### plannerAgent (lib/agents/planner.ts)
```typescript
export async function plannerAgent(
  query: string
): Promise<PlannerResult>
```
**Returns**: `{ subQuestions: string[], searchTerms: string[] }`

### researcherAgent (lib/agents/researcher.ts)
```typescript
export async function researcherAgent(
  query: string,
  subQuestions: string[],
  searchTerms: string[],
  depth: ResearchDepth
): Promise<ResearchResult>
```
**Returns**: `{ findings: Finding[], searchMetadata }`

### factCheckerAgent (lib/agents/factChecker.ts)
```typescript
export async function factCheckerAgent(
  researchContent: string
): Promise<FactCheckResult>
```
**Returns**: `{ claims: Claim[], overallReliability: number }`

### contradictionAgent (lib/agents/contradiction.ts)
```typescript
export async function contradictionAgent(
  researchContent: string
): Promise<ContradictionResult>
```
**Returns**: `{ contradictions: Contradiction[], consistencyScore }`

### reflectionAgent (lib/agents/reflection.ts)
```typescript
export async function reflectionAgent(
  content: string,
  factCheck: FactCheckResult,
  contradictions: ContradictionResult
): Promise<ReflectionResult>
```
**Returns**: `{ enhancedContent: string, improvements: string[] }`

### synthesisAgent (lib/agents/synthesis.ts)
```typescript
export async function synthesisAgent(
  content: string,
  findings: Finding[]
): Promise<SynthesisResult>
```
**Returns**: `{ title, executiveSummary, keyInsights, sections }`

### reportAgent (lib/agents/report.ts)
```typescript
export async function reportAgent(
  synthesis: SynthesisResult,
  sources: Source[]
): Promise<ReportResult>
```
**Returns**: `{ title, introduction, keyFindings, conclusion, references, markdown }`

---

## 3. Plugin Functions (lib/plugins/)

### validatorPlugin (lib/plugins/validator.ts)
```typescript
export function validatorPlugin(content: ReportResult): ValidationResult
```
**Returns**: `{ isValid: boolean, missingFields: string[] }`

### plagiarismCheckPlugin (lib/plugins/plagiarism.ts)
```typescript
export function plagiarismCheckPlugin(
  content: string,
  sources: string[]
): PlagiarismResult
```
**Returns**: `{ score: number, matches: Match[] }`

### trustScoreCalculationPlugin (lib/plugins/trust-score.ts)
```typescript
export function trustScoreCalculationPlugin(
  sources: Source[],
  plagiarismScore: number,
  factCheck: FactCheckResult
): TrustScoreResult
```
**Returns**: `{ trustScore: number, breakdown: Breakdown }`

### rewriteContentPlugin (lib/plugins/rewrite.ts)
```typescript
export function rewriteContentPlugin(
  content: string,
  issues: string[]
): string
```
**Returns**: Rewritten content string

### outputFormatter (lib/plugins/formatter.ts)
```typescript
export function outputFormatter(
  content: ReportResult,
  dissertation: Dissertation,
  debate: Debate
): FormattedOutput
```
**Returns**: `{ report, dissertation, debate, sources }`

---

## 4. Database Functions (lib/db/mongodb.ts)

### saveResearchResult()
```typescript
export async function saveResearchResult(data: ResearchDocument): Promise<void>
```
**Purpose**: Save result to `research_results` collection

### getCachedResearch()
```typescript
export async function getCachedResearch(
  query: string,
  depth: string
): Promise<CachedResult | null>
```
**Returns**: Cached result or null

### saveCachedResearch()
```typescript
export async function saveCachedResearch(
  query: string,
  depth: string,
  data: CachedData
): Promise<void>
```
**Purpose**: Cache research result

### getResearchHistory()
```typescript
export async function getResearchHistory(
  userId: string,
  limit?: number
): Promise<ResearchDocument[]>
```
**Returns**: Array of past research results

---

## 5. Utility Functions (lib/utils/)

### formatAnyToString()
```typescript
export function formatAnyToString(value: unknown): string
```
**Purpose**: Safely convert any value to string
**Handles**: null, undefined, objects, arrays

### safeRender()
```typescript
export function safeRender(value: unknown): React.ReactNode
```
**Purpose**: Safely render values in React (prevents [object Object])

### getCredibilityBadge()
```typescript
export function getCredibilityBadge(score: number): BadgeInfo
```
**Returns**: `{ label: string, color: string }`

---

## 6. Generator Functions (lib/generator/)

### generateDissertation()
```typescript
export async function generateDissertation(
  report: ReportResult
): Promise<Dissertation>
```
**Returns**: Full dissertation document

### generateSynopsis()
```typescript
export async function generateSynopsis(
  report: ReportResult
): Promise<Synopsis>
```
**Returns**: Synopsis document

### generateProgressReports()
```typescript
export async function generateProgressReports(
  state: AgentState
): Promise<ProgressReports>
```
**Returns**: Progress reports object

---

## 7. Feedback Memory (lib/feedback-memory.ts)

### recordFeedback()
```typescript
export function recordFeedback(
  query: string,
  topic: string,
  metrics: Metrics,
  success: boolean,
  failures: string[],
  correctionsMade: number,
  correctionAttempts: number
): void
```
**Purpose**: Record result to feedback-memory.json

---

# APPENDIX C: API Route Handlers

## 1. POST Handler Pattern
```typescript
export async function POST(
  request: NextRequest
): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { query, depth } = body;
    
    // Process...
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
```

## 2. SSE Streaming Pattern
```typescript
const stream = new ReadableStream({
  async start(controller) {
    const encoder = new TextEncoder();
    
    const sendEvent = (data: object) => {
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
      );
    };
    
    // Send events
    sendEvent({ type: "stage", data: {...} });
    
    controller.close();
  },
});

return new NextResponse(stream, {
  headers: {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
  },
});
```

## 3. Server-Side Session Pattern
```typescript
const session = await getServerSession(authOptions);
if (!session) {
  return NextResponse.json(
    { error: "Unauthorized" },
    { status: 401 }
  );
}
```

---

# APPENDIX D: React Component Patterns

## 1. Client Component Declaration
```typescript
"use client";

import { useState, useEffect } from "react";
```

## 2. Component Props Interface
```typescript
interface ResearchProgressProps {
  status: AgentStatus;
  progress: number;
  sourcesCount: number;
  error?: string;
}
```

## 3. Conditional Classes
```typescript
const getStatusClass = (status: AgentStatus) => {
  switch (status) {
    case "planning":
      return "text-violet-500";
    case "complete":
      return "text-green-500";
    case "error":
      return "text-red-500";
    default:
      return "text-gray-500";
  }
};
```

## 4. Framer Motion Animation
```typescript
import { motion, AnimatePresence } from "framer-motion";

// Fade in
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -20 }}
>

// Hover effect
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
>
```

## 5. Recharts Pattern
```typescript
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

<ResponsiveContainer width="100%" height={300}>
  <LineChart data={chartData}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="name" />
    <YAxis />
    <Tooltip />
    <Line 
      type="monotone" 
      dataKey="value" 
      stroke="#8b5cf6" 
    />
  </LineChart>
</ResponsiveContainer>
```

## 6. shadcn/ui Components
```typescript
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
```

---

# APPENDIX E: CSS/Tailwind Patterns

## 1. CSS Variables (globals.css)
```css
@layer base {
  :root {
    --background: 224 71.4% 4.1%;
    --foreground: 210 40% 98%;
    --primary: 262.83 83.27% 57.8%;
    --border: 223.47 47.4% 17.2%;
  }
}
```

## 2. Theme-Aware Classes
```css
/* Dark mode default */
background: rgba(255, 255, 255, 0.05);

/* Light mode override */
.light .glass-card,
[data-theme="light"] .glass-card {
  background: rgba(255, 255, 255, 0.9);
}
```

## 3. Glass-morphism
```css
.glass-card {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.05) 0%,
    rgba(255, 255, 255, 0.02) 100%
  );
  backdrop-filter: blur(20px);
  border: 1px solid var(--border);
}
```

## 4. Tailwind Responsive
```css
/* Mobile first */
className="p-4"

/* Tablet+ */
className="md:p-6"

/* Desktop+ */
className="lg:p-8"
```

## 5. Animation Classes
```css
.animate-pulse { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
.animate-spin { animation: spin 1s linear infinite; }
.animate-gradient { animation: gradient 3s ease infinite; }
```

---

# APPENDIX F: Third-Party Libraries

## 1. Next.js (App Router)
| Feature | Usage |
|---------|-------|
| Server Components | `async function Page()` |
| Client Components | `"use client";` |
| API Routes | `app/api/*/route.ts` |
| Middleware | `middleware.ts` |

## 2. NextAuth.js
```typescript
import { getServerSession } from "next-auth";
import { signIn, signOut } from "next-auth/react";
```
**Providers**: Google OAuth

## 3. Framer Motion
```typescript
import { motion, AnimatePresence } from "framer-motion";
```
**Components**: motion.div, motion.button

## 4. Recharts
```typescript
import { LineChart, BarChart, PieChart, AreaChart } from "recharts";
```
**Components**: Line, Bar, Pie, Area, XAxis, YAxis

## 5. Lucide React
```typescript
import { Brain, Search, FileText, Loader2 } from "lucide-react";
```
**Usage**: Icon components

## 6. MongoDB (Mongoose)
```typescript
import mongoose from "mongoose";
await mongoose.connect(MONGODB_URI);
```

## 7. LangChain
```typescript
import { ChatOpenAI } from "langchain/chat_models";
import { PromptTemplate } from "langchain/prompts";
```

## 8. Tavily API
```typescript
const response = await fetch("https://api.tavily.com/search", {
  method: "POST",
  body: JSON.stringify({ query, max_results }),
});
```

## 9. PapaParse (CSV Parsing)
```typescript
import Papa from "papaparse";
Papa.parse(file, { 
  header: true, 
  dynamicTyping: true,
  complete: (results) => {...}
});
```

---

# APPENDIX G: Environment Variables

## Required (.env.local)
```bash
# MongoDB
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/database

# Google OAuth
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxx

# OpenAI
OPENAI_API_KEY=sk-xxx

# Tavily
TAVILY_API_KEY=tvly-xxx
```

## Optional
```bash
# NextAuth Secret (auto-generated if missing)
NEXTAUTH_SECRET=xxx
NEXTAUTH_URL=http://localhost:3000
```

---

# APPENDIX H: File Structure Reference

```
app/
├── layout.tsx              # Root layout with providers
├── page.tsx              # Landing page
├── globals.css           # Global styles + theme
├── about/
│   └── page.tsx          # About/portfolio page
├── auth/
│   └── signin/
│       └── page.tsx       # Sign in page
├── dashboard/
│   └── page.tsx         # Main dashboard (2000+ lines)
└── api/
    ├── research/
    │   ├── stream/
    │   │   └── route.ts    # Main research API (SSE)
    │   ├── history/
    │   │   └── route.ts   # History API
    │   └── analytics/
    │       └── route.ts   # Analytics API
    ├── research-papers/
    │   └── route.ts       # Paper finder API
    └── data-insight/
        └── route.ts       # CSV analysis API

lib/
├── langgraph/
│   └── flow.ts            # Main pipeline (783 lines)
├── agents/
│   ├── planner.ts        # Planner agent
│   ├── researcher.ts      # Researcher agent
│   ├── factChecker.ts     # Fact checker
│   ├── contradiction.ts  # Contradiction analyzer
│   ├── reflection.ts     # Reflection agent
│   ├── synthesis.ts      # Synthesis agent
│   ├── report.ts         # Report agent
│   └── pro-con-judge.ts   # Debate judge
├── plugins/
│   ├── validator.ts       # Output validator
│   ├── plagiarism.ts     # Plagiarism checker
│   ├── trust-score.ts     # Trust score calculator
│   ├── rewrite.ts        # Content rewriter
│   └── formatter.ts      # Output formatter
├── db/
│   └── mongodb.ts       # Database operations
├── utils/
│   └── formatting.ts    # Formatting utilities
├── generator/
│   ├── dissertation.ts  # Dissertation generator
│   ├── synopsis.ts      # Synopsis generator
│   └── progress.ts     # Progress reports
├── auth.ts             # NextAuth config
├── config.ts          # Environment config
└── feedback-memory.ts  # Feedback recording

components/
├── ui/                 # shadcn/ui components
│   ├── button.tsx
│   ├── input.tsx
│   ├── card.tsx
│   └── ...
├── dashboard/          # Dashboard components
│   ├── PaperFinder.tsx
│   ├── DataInsight.tsx
│   ├── DashboardLayout.tsx    # NEW
│   ├── CommandInput.tsx       # NEW
│   └── ResearchResultCard.tsx # NEW
├── AgentGraph.tsx       # ReactFlow visualization
├── AnalyticsCharts.tsx  # Recharts visualizations
└── ResearchProgress.tsx
```

---

*This appendix provides syntax and function reference. See main guide for architecture overview.*
