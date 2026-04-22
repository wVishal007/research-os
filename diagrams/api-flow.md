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
        
        Flow->>Agent: 2. Researcher Agent (x depth)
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
        User->>FE: View Report, Dissertation,<br/>Debate, Sources
    end
```

---

## Event Types (SSE)

| Event Type | Description | Payload |
|-----------|-------------|---------|
| `stage` | Agent status update | `{status, message}` |
| `progress` | Progress update | `{progress}` |
| `sources` | Sources found | `{count}` |
| `graph` | Graph data | `{nodes, edges}` |
| `complete` | Research done | `{success, report, ...}` |
| `error` | Error occurred | `{message}` |

---

## Error Handling

| Error | Action |
|-------|-------|
| API error | Return `{error: message}` with 500 |
| Agent timeout | Log error, emit "error" event |
| DB save fail | Log, continue (non-blocking) |
| Trust score low | Auto-retry (max 2x) |

---

## Caching Strategy

1. Check cache before running pipeline
2. If cached result exists → return immediately
3. Save result to cache after success
4. Cache key: `{normalizedQuery}_{depth}`