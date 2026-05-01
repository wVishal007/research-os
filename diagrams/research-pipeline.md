# Research Pipeline

```mermaid
flowchart LR
    %% Input
    subgraph Input["Input"]
        Query[Research Query]
        Depth[Depth Level<br/>basic/medium/deep]
    end

    %% Main Pipeline - Stage 1
    subgraph Stage1["Stage 1: Planning"]
        Planner[Planner Agent]
    end

    %% Main Pipeline - Stage 2
    subgraph Stage2["Stage 2: Research"]
        Researcher[Researcher Agent]
        FactChecker[Fact Checker Agent]
    end

    %% Main Pipeline - Stage 3
    subgraph Stage3["Stage 3: Analysis"]
        Contradiction[Contradiction Agent]
        Reflection[Reflection Agent<br/>(conditional)]
    end

    %% Main Pipeline - Stage 4
    subgraph Stage4["Stage 4: Synthesis"]
        Synthesis[Synthesis Agent]
    end

    %% Main Pipeline - Stage 5
    subgraph Stage5["Stage 5: Output"]
        Report[Report Agent]
    end

    %% Plugins Layer
    subgraph Plugins["Quality Plugins"]
        Validator[Validator]
        Plagiarism[Plagiarism]
        TrustScore[Trust Score]
        Rewrite[Rewrite]
        Formatter[Formatter]
    end

    %% Debate (Separate)
    subgraph Debate["Debate Analysis"]
        DebateAgent[Pro-Con-Judge Agent]
    end

    %% Output
    subgraph Output["Output Types"]
        ReportOut[Research Report]
        Dissertation[Dissertation]
        Synopsis[Synopsis]
        Sources[Sources List]
    end

    %% Connections
    Query --> Planner
    Depth -->|Multi-pass| Researcher
    
    Planner -->|Sub-questions| Researcher
    Researcher -->|Findings| FactChecker
    Researcher -->|Findings| Contradiction
    
    FactChecker -->|Validated| Reflection
    Contradiction -->|Contradictions| Reflection
    
    Reflection -->|Improved| Synthesis
    Synthesis -->|Structured| Report
    
    Report -->|Check| Validator
    Validator -->|Pass| Plagiarism
    Plagiarism -->|Score| TrustScore
    
    TrustScore -->|Fail (<60)| Rewrite
    Rewrite -->|Retry| Synthesis
    
    TrustScore -->|Pass| Formatter
    Formatter --> ReportOut
    Formatter --> Dissertation
    Formatter --> Synopsis
    Formatter --> Sources
    
    Report -->|Pro/Con| DebateAgent
    
    Formatter -.->|"Auto-Retry"| Synthesis

    %% Styling
    classDef input fill:#cdf,stroke:#333
    classDef stage fill:#fcf,stroke:#333
    classDef agent fill:#fc9,stroke:#333
    classDef plugin fill:#cfg,stroke:#333
    classDef output fill:#cff,stroke:#333
    
    class Query,Depth input
    class Planner,Researcher,FactChecker,Contradiction,Reflection,Synthesis,Report agent
    class Validator,Plagiarism,TrustScore,Rewrite,Formatter plugin
    class ReportOut,Dissertation,Synopsis,Sources output
```

---

## Pipeline Stages (13 Steps)

| # | Stage | Agent | Progress | Description |
|---|-------|-------|----------|-------------|
| 1 | Planning | Planner | 5% | Breaks query into sub-questions |
| 2 | Research | Researcher | 15-40% | Searches web (depth passes) |
| 3 | Validation | FactChecker | 45% | Validates claims |
| 4 | Analysis | Contradiction | 50% | Finds opposing viewpoints |
| 5 | Reflection | Reflection | 60% | Improves if confidence < 80% |
| 6 | Synthesis | Synthesis | 70% | Creates structured output |
| 7 | Report | Report | 85% | Formats report |
| 8 | Validation | Validator | 90% | Checks JSON structure |
| 9 | Quality | Plagiarism | 92% | Checks originality |
| 10 | Scoring | TrustScore | 94% | Calculates reliability |
| 11 | Rewrite | Rewrite | 96% | Fixes low scores (if needed) |
| 12 | Format | Formatter | 98% | Final formatting |
| 13 | Debate | ProConJudge | 100% | Pro/Con analysis |

---

## Auto-Correction Rules

| Condition | Action | Max Retries |
|-----------|--------|-------------|
| `trustScore < 60` | Retry Synthesis | 2 |
| `plagiarismScore > 60` | Rewrite Content | 2 |
| `validationFailed` | Retry Output | 2 |

---

## Depth Multipliers

| Depth | Researcher Passes | Expected Quality |
|-------|-------------------|------------------|
| Basic | 1x | ~70% |
| Medium | 2x | ~85% |
| Deep | 3x | ~95% |

---

## SSE Events During Pipeline

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant API as /api/research/stream

    API->>Client: {type: "stage", data: "planning"}
    API->>Client: {type: "progress", data: 5}
    API->>Client: {type: "stage", data: "researching"}
    API->>Client: {type: "progress", data: 15}
    API->>Client: {type: "sources", data: {count: 5}}
    API->>Client: {type: "graph", data: {...}}
    Note over API,Client: ... more stages ...
    API->>Client: {type: "stage", data: "complete"}
    API->>Client: {type: "complete", data: {report, debate, sources...}}
```

---

## Pipeline Output Schema

```typescript
interface ResearchOutput {
  report: {
    title: string;
    executiveSummary: string;
    introduction: string;
    keyFindings: string[];
    detailedAnalysis: string;
    conclusion: string;
    references: string[];
    markdown: string;
  };
  
  debate?: {
    pro: { claim: string; evidence: string }[];
    con: { claim: string; evidence: string }[];
    judge: { winner: string; verdict: string; score: { pro: number; con: number } };
  };
  
  dissertation?: {
    chapters: { title: string; content: string }[];
  };
  
  synopsis?: {
    objectives: string[];
    summary: string;
  };
  
  sourceReliability: number;
  trustScore: number;
  confidenceScore: number;
  plagiarismScore: number;
}
```