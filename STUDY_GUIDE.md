# ResearchOS - Complete Study Guide

*A Comprehensive Guide for Developers*

---

## Table of Contents
1. [High-Level Overview](#1-high-level-overview)
2. [Complete Data Flow](#2-complete-data-flow)
3. [Pipeline Breakdown](#3-pipeline-breakdown)
4. [Key Files Explained](#4-key-files-explained)
5. [Plugin System](#5-plugin-system)
6. [Trust Score Explained](#6-trust-score-explained)
7. [Auto-Correction System](#7-auto-correction-system)
8. [Feedback Memory](#8-feedback-memory)
9. [Common Confusions](#9-common-confusions)
10. [Interview Mode](#10-interview-mode)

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

## 5. Plugin System

### Why Use Plugins?

Plugins are **specialized quality checks** that run AFTER agents create the content. They're separate because:
1. They need complete content to work
2. They handle edge cases (plagiarism, formatting errors)
3. They can trigger rewrites if needed
4. Clean separation of concerns

### Execution Order

```
Report Agent → Validator → Plagiarism → Rewrite → Trust Score → Formatter → Debate
```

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

## 6. Trust Score (Simplified)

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

## 8. Feedback Memory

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

## 9. Common Confusions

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

## 10. Interview Mode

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

*This guide covers the essentials. For deep dives into any specific component, explore the individual files listed above.*
