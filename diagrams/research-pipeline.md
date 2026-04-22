# Research Pipeline

```mermaid
flowchart LR
    %% Input
    subgraph Input["Input"]
        Query[Research Query]
        Depth[Depth Level<br/>basic/medium/deep]
    end

    %% Main Pipeline
    subgraph Pipeline["LangGraph Research Pipeline"]
        direction LR
        
        A[Planner Agent] --> B[Researcher Agent]
        B --> C[Fact Checker Agent]
        B --> D[Contradiction Agent]
        C --> E[Reflection Agent]
        D --> E
        E --> F[Synthesis Agent]
        F --> G[Report Agent]
    end

    %% Plugins Layer
    subgraph Plugins["Plugins Layer"]
        direction LR
        
        H[Validator Plugin]
        I[Plagiarism Plugin]
        J[Trust Score Plugin]
        K[Rewrite Plugin]
        L[Formatter Plugin]
    end

    %% Output
    subgraph Output["Output"]
        Report[Research Report]
        Dissertation[Dissertation]
        Debate[Debate Analysis]
        Sources[Sources List]
    end

    %% Connections
    Query --> A
    Depth -->|Multi-pass| B
    
    G --> H
    H --> I
    I --> J
    J -->|Pass| L
    J -->|Fail > 60%| K
    K -->|Retry| F
    K -.->|Max 2 retries| J
    
    L --> Report
    L --> Dissertation
    L --> Debate
    L --> Sources

    %% Auto-Correction Loop
    J -.->|"trustScore < 60<br/>Auto-Retry"| F
    
    %% Progress Indicators
    Progress["Progress: 0% → 100%"]
    
    A -.->|"5%"| Progress
    B -.->|"15-50%"| Progress
    C -.->|"50%"| Progress
    D -.->|"60%"| Progress
    E -.->|"70%"| Progress
    F -.->|"80%"| Progress
    G -.->|"92%"| Progress
    H -.->|"93%"| Progress
    I -.->|"94%"| Progress
    J -.->|"95%"| Progress
    K -.->|"97%"| Progress
    L -.->|"98%"| Progress
    
    subgraph Feedback["Feedback System"]
        FM[Feedback Memory]
        Analytics[Analytics Data]
    end
    
    L -.->|Record| FM
    L -.->|Update| Analytics

    %% Styling
    classDef input fill:#cdf,stroke:#333,stroke-width:2px
    classDef agent fill:#f96,stroke:#333,stroke-width:2px
    classDef plugin fill:#9f6,stroke:#333,stroke-width:2px
    classDef output fill:#cf9,stroke:#333,stroke-width:2px
    classDef feedback fill:#fc9,stroke:#333,stroke-width:2px
    
    class Query,Depth input
    class A,B,C,D,E,F,G agent
    class H,I,J,K,L plugin
    class Report,Dissertation,Debate,Sources output
    class FM,Analytics feedback
```

---

## Pipeline Stages

| Stage | Agent | Progress | Description |
|-------|-------|----------|-------------|
| 1 | Planner | 5% | Breaks query into sub-questions |
| 2 | Researcher | 15-50% | Searches web, gathers info (depth-based passes) |
| 3 | Fact Checker | 50% | Validates claims |
| 4 | Contradiction | 60% | Finds opposing viewpoints |
| 5 | Reflection | 70% | Improves content (if confidence < 80%) |
| 6 | Synthesis | 80% | Creates structured output |
| 7 | Report | 92% | Formats final report |
| 8 | Validator | 93% | Checks structure |
| 9 | Plagiarism | 94% | Checks originality |
| 10 | Trust Score | 95% | Calculates reliability |
| 11 | Rewrite | 97% | Fixes issues (if needed) |
| 12 | Formatter | 98% | Final formatting |

---

## Auto-Correction Loop

The pipeline automatically retries when:
- **Trust Score < 60** → Retry Synthesis
- **Validation Fails** → Retry Synthesis
- **Max 2 retries** per stage

---

## Depth Multipliers

| Depth | Researcher Passes | Expected Quality |
|-------|-----------------|----------------|
| Basic | 1x | ~70% |
| Medium | 2x | ~85% |
| Deep | 3x | ~95% |