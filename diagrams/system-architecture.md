# System Architecture

```mermaid
flowchart TD
    %% External Services
    subgraph External["External Services"]
        GAuth[Google OAuth]
        Tavily[Tavily API]
    end

    %% User Layer
    subgraph User["User Layer"]
        Browser[Web Browser]
    end

    %% Frontend
    subgraph Frontend["Frontend (Next.js)"]
        Dashboard[Dashboard Page]
        Components[Components]
        State[React State]
    end

    %% API Layer
    subgraph API["API Routes"]
        StreamAPI[/api/research/stream]
        HistoryAPI[/api/research/history]
        AnalyticsAPI[/api/research/analytics]
        PapersAPI[/api/research-papers]
        DataInsightAPI[/api/data-insight]
    end

    %% Core Pipeline
    subgraph Pipeline["LangGraph Pipeline"]
        Planner[Planner Agent]
        Researcher[Researcher Agent]
        FactChecker[Fact Checker Agent]
        Contradiction[Contradiction Agent]
        Reflection[Reflection Agent]
        Synthesis[Synthesis Agent]
        Report[Report Agent]
    end

    %% Plugins
    subgraph Plugins["Plugins Layer"]
        Validator[Validator Plugin]
        Plagiarism[Plagiarism Plugin]
        TrustScore[Trust Score Plugin]
        Rewrite[Rewrite Plugin]
        Formatter[Formatter Plugin]
    end

    %% Database
    subgraph Database["Database (MongoDB)"]
        ResearchResults[research_results]
        SavedQueries[saved_queries]
        CachedResearch[cached_research]
        FeedbackMemory[feedback_memory.json]
    end

    %% Data Flow
    Browser -->|User Input| Dashboard
    Dashboard -->|React State| State
    State -->|SSE Stream| StreamAPI
    
    StreamAPI -->|Call| runResearchFlow
    runResearchFlow -->|1. Plan| Planner
    Planner -->|2. Research| Researcher
    Researcher -->|3. Validate| FactChecker
    Researcher -->|4. Check| Contradiction
    FactChecker -->|5. Reflect| Reflection
    Reflection -->|6. Synthesize| Synthesis
    Synthesis -->|7. Report| Report
    
    Report -->|Quality Checks| Validator
    Validator -->|Plagiarism| Plagiarism
    Plagiarism -->|Trust Score| TrustScore
    TrustScore -->|Rewrite if low| Rewrite
    Rewrite -->|Format| Formatter
    
    Formatter -->|Stream Events| StreamAPI
    StreamAPI -->|SSE| Dashboard
    
    StreamAPI -->|Save Results| ResearchResults
    StreamAPI -->|Cache| CachedResearch
    StreamAPI -->|Analytics| AnalyticsAPI
    
    Researcher -->|Web Search| Tavily
    PapersAPI -->|Paper Search| Tavily
    
    Dashboard -->|Auth| GAuth
    
    %% Feedback Loop
    TrustScore -.->|Score < 60| Researcher
    TrustScore -.->|Record| FeedbackMemory
    
    %% Styling
    classDef external fill:#f9f,stroke:#333,stroke-width:2px
    classDef frontend fill:#bbf,stroke:#333,stroke-width:2px
    classDef api fill:#bfb,stroke:#333,stroke-width:2px
    classDef pipeline fill:#fdb,stroke:#333,stroke-width:2px
    classDef plugins fill:#feb,stroke:#333,stroke-width:2px
    classDef database fill:#dba,stroke:#333,stroke-width:2px
    
    class GAuth,Tavily external
    class Browser,Dashboard,Components,State frontend
    class StreamAPI,HistoryAPI,AnalyticsAPI,PapersAPI,DataInsightAPI api
    class Planner,Researcher,FactChecker,Contradiction,Reflection,Synthesis,Report pipeline
    class Validator,Plagiarism,TrustScore,Rewrite,Formatter plugins
    class ResearchResults,SavedQueries,CachedResearch,FeedbackMemory database
```

---

## Legend

| Layer | Description | Color |
|-------|-------------|-------|
| External | Third-party services | Pink |
| Frontend | Next.js React components | Blue |
| API | API routes (/api/*) | Green |
| Pipeline | LangGraph agents | Orange |
| Plugins | Quality assurance | Light Orange |
| Database | MongoDB collections | Purple |

---

## Data Flow Summary

1. **User Input** → Dashboard receives query
2. **API Call** → POST `/api/research/stream`
3. **Pipeline** → 7 agents execute in sequence
4. **Plugins** → 5 quality checks run
5. **Response** → SSE streams progress to UI
6. **Persistence** → Results saved to MongoDB
7. **Translation** → Can translate report via `/api/translate`

---

## Additional Features

### Authentication (NextAuth.js)
- Credentials provider (email/password) + Google OAuth
- JWT session strategy with 30-day expiry
- bcrypt password hashing + OTP email verification
- Protected routes via middleware

### Translation
- LibreTranslate (self-hosted Docker) → Google Translate fallback
- Supported: English, Hindi, Spanish, French
- Endpoint: `POST /api/translate`