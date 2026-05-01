# API Flow

```mermaid
sequenceDiagram
    participant User as User Browser
    participant FE as Frontend<br/>(Dashboard)
    participant API as API Route<br/>/api/research/stream
    participant Flow as runResearchFlow<br/>(flow.ts)
    participant Agent as Agents<br/>(lib/agents)
    participant Plugin as Plugins<br/>(lib/plugins)
    participant DB as MongoDB<br/>(lib/db)
    participant Cache as Cache<br/>(cached_research)
    participant FM as FeedbackMemory<br/>(feedback-memory.json)

    rect rgb(40, 40, 60)
        Note over User,API: 1. INITIATION
        User->>FE: Enter query, select depth
        FE->>FE: setIsLoading(true)
        FE->>API: POST /api/research/stream<br/>{query, depth}
    end

    rect rgb(50, 50, 30)
        Note over API,Flow: 2. STREAMING SETUP
        API->>Flow: runResearchFlow(query, depth, onProgress)
        Flow->>Flow: Create AgentState
        Flow->>Flow: Emit "stage" event
        API-->>FE: data: {"type":"stage",...}\n\n
    end

    rect rgb(60, 40, 40)
        Note over Flow,Plugin: 3. AGENT EXECUTION
        Flow->>Agent: 1. Planner Agent
        Agent-->>Flow: subQuestions, searchTerms
        
        Flow->>Agent: 2. Researcher Agent (x depth passes)
        Agent-->>Flow: research findings
        
        Flow->>Agent: 3. Fact Checker Agent
        Agent-->>Flow: factCheckResult
        
        Flow->>Agent: 4. Contradiction Agent
        Agent-->>Flow: contradictionResult
        
        Flow->>Agent: 5. Reflection Agent (conditional)
        Agent-->>Flow: reflectionResult
        
        Flow->>Agent: 6. Synthesis Agent
        Agent-->>Flow: synthesisResult
        
        Flow->>Agent: 7. Report Agent
        Agent-->>Flow: reportResult
        
        Flow->>Agent: 8. Debate Agent
        Agent-->>Flow: debateResult
    end

    rect rgb(40, 60, 50)
        Note over Flow,Plugin: 4. PLUGIN PROCESSING
        Flow->>Plugin: Validator Plugin
        Plugin-->>Flow: validation passed
        
        Flow->>Plugin: Plagiarism Plugin
        Plugin-->>Flow: plagiarismScore
        
        Flow->>Plugin: Trust Score Plugin
        Plugin-->>Flow: trustScore
        
        alt trustScore < 60
            Flow->>Plugin: Rewrite Plugin
            Plugin-->>Flow: rewritten content
            Flow->>Flow: Retry Synthesis (max 2)
        end
        
        Flow->>Plugin: Formatter Plugin
        Plugin-->>Flow: formatted output
    end

    rect rgb(50, 60, 40)
        Note over Flow,DB: 5. DATABASE OPERATIONS
        Flow->>DB: saveResearchResult()
        DB-->>Flow: saved
        
        Flow->>Cache: saveCachedResearch()
        Cache-->>Flow: cached
        
        Flow->>FM: recordFeedback()
        FM-->>Flow: recorded
    end

    rect rgb(60, 50, 50)
        Note over Flow,FE: 6. STREAMING RESPONSE
        Flow->>Flow: Emit "complete" event
        API-->>FE: data: {"type":"complete","data":{...}}\n\n
        
        FE->>FE: setResult(data)
        FE->>FE: setIsLoading(false)
        FE->>FE: loadHistory()
        FE->>FE: loadSavedQueries()
    end

    rect rgb(80, 40, 40)
        Note over User,FE: 7. USER SEES RESULTS
        User->>FE: View Report, Dissertation,<br/>Debate, Sources, Translation
    end
```

---

## API Routes Overview

```mermaid
flowchart LR
    subgraph Auth["Authentication"]
        A1[signup]
        A2[verify]
        A3[resend-otp]
        A4[forgot-password]
        A5[reset-password]
        A6[nextauth]
    end

    subgraph Research["Research"]
        R1[stream SSE]
        R2[history]
        R3[analytics]
        R4[queries]
        R5[debate]
        R6[papers]
    end

    subgraph Community["Community"]
        C1[posts]
        C2[comments]
        C3[like]
        C4[repost]
    end

    subgraph Gen["Generators"]
        G1[dissertation]
        G2[report]
        G3[data-insight]
        G4[translate]
    end

    subgraph ML["ML"]
        M1[analyze]
        M2[history]
    end
```

---

## Event Types (SSE)

| Event Type | Description | Payload |
|-----------|-------------|---------|
| `stage` | Agent status update | `{status, message}` |
| `progress` | Progress percentage | `{progress}` |
| `sources` | Sources found | `{count, sources[]}` |
| `graph` | Graph data updates | `{nodes, edges}` |
| `stage_detail` | Current operation | `{detail}` |
| `complete` or `flow_complete` | Research done | `{success, report, debate, ...}` |
| `error` | Error occurred | `{message}` |

---

## Error Handling

| Error | Action |
|-------|-------|
| API error | Return `{error: message}` with 500 |
| Agent timeout | Log error, emit "error" event |
| DB save fail | Log, continue (non-blocking) |
| Trust score low | Auto-retry synthesis (max 2x) |
| Plagiarism high | Auto-rewrite (max 2x) |

---

## Caching Strategy

1. Check cache before running pipeline
2. If cached result exists → return immediately
3. Save result to cache after success
4. Cache key: `{normalizedQuery}_{depth}`
5. Cache TTL: 7 days

---

## Request/Response Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant N as Next.js
    participant A as API Routes
    participant P as Pipeline
    participant M as MongoDB

    C->>N: GET /dashboard
    N->>N: Check session (middleware)
    N-->>C: Dashboard HTML

    C->>N: POST /api/research/stream
    N->>A: Route handler
    A->>P: runResearchFlow()
    
    loop Agents & Plugins
        P->>P: Execute
        P-->>A: SSE events
    end
    
    A-->>C: SSE stream
    
    A->>M: Save result
    M-->>A: Confirm
```