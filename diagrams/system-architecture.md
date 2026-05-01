# System Architecture

```mermaid
flowchart TD
    %% External Services
    subgraph External["External Services"]
        GAuth[Google OAuth]
        Tavily[Tavily API]
        Mistral[Mistral AI]
        SMTP[Email SMTP]
        LibreTrans[LibreTranslate]
    end

    %% User Layer
    subgraph User["User Layer"]
        Browser[Web Browser]
        Mobile[Mobile App]
    end

    %% Frontend
    subgraph Frontend["Frontend (Next.js)"]
        Landing[Landing Page]
        Dashboard[Dashboard<br/>6 Tabs]
        AuthPages[Auth Pages]
    end

    %% API Layer
    subgraph API["API Routes (35+ endpoints)"]
        AuthAPI[Auth APIs]
        ResearchAPI[Research APIs]
        CommunityAPI[Community APIs]
        MLAPI[ML APIs]
        UtilsAPI[Utility APIs]
    end

    %% Auth Layer
    subgraph Auth["Authentication"]
        NextAuth[NextAuth.js]
        Credentials[Credentials Provider]
        Google[Google Provider]
        OTP[OTP System]
    end

    %% Core Pipeline
    subgraph Pipeline["LangGraph Pipeline (13 Agents)"]
        Planner[Planner]
        Researcher[Researcher]
        FactChecker[Fact Checker]
        Contradiction[Contradiction]
        Reflection[Reflection]
        Synthesis[Synthesis]
        Report[Report]
    end

    %% Plugins
    subgraph Plugins["Plugins Layer"]
        Validator[Validator]
        Plagiarism[Plagiarism]
        TrustScore[Trust Score]
        Rewrite[Rewrite]
        Formatter[Formatter]
    end

    %% Database
    subgraph Database["Database (MongoDB)"]
        Users[users]
        Research[research_results]
        Queries[saved_queries]
        Posts[posts]
        Comments[comments]
    end

    %% Data Flow - User
    Browser -->|Visit| Landing
    Browser -->|Login/Register| AuthPages
    AuthPages -->|OAuth/SignIn| NextAuth
    NextAuth -->|Verify| GAuth
    NextAuth -->|JWT| Dashboard
    
    %% Data Flow - Research
    Dashboard -->|Query| ResearchAPI
    ResearchAPI -->|Stream| Pipeline
    Pipeline -->|1| Planner
    Planner -->|2| Researcher
    Researcher -->|Web| Tavily
    Researcher -->|LLM| Mistral
    Planner -->|3| FactChecker
    Planner -->|4| Contradiction
    FactChecker -->|5| Reflection
    Reflection -->|6| Synthesis
    Synthesis -->|7| Report
    
    Report -->|Quality| Validator
    Validator -->|Check| Plagiarism
    Plagiarism -->|Score| TrustScore
    TrustScore -->|Rewrite if low| Rewrite
    Rewrite -->|Format| Formatter
    
    Formatter -->|SSE| ResearchAPI
    ResearchAPI -->|Save| Research
    
    %% Data Flow - Community
    Dashboard -->|Posts| CommunityAPI
    CommunityAPI -->|CRUD| Posts
    Posts -->|Link| Comments
    
    %% Data Flow - Translation
    Dashboard -->|Translate| UtilsAPI
    UtilsAPI -->|Call| LibreTrans
    
    %% Feedback Loop
    TrustScore -.->|Score < 60| Researcher
    TrustScore -.->|Retry| Synthesis
    
    %% Styling
    classDef external fill:#f9a,stroke:#333,stroke-width:2px
    classDef frontend fill:#9cf,stroke:#333,stroke-width:2px
    classDef api fill:#9f9,stroke:#333,stroke-width:2px
    classDef auth fill:#f9f,stroke:#333,stroke-width:2px
    classDef pipeline fill:#fc9,stroke:#333,stroke-width:2px
    classDef plugins fill:#ff9,stroke:#333,stroke-width:2px
    classDef database fill:#c9f,stroke:#333,stroke-width:2px
    
    class GAuth,Tavily,Mistral,SMTP,LibreTrans external
    class Landing,Dashboard,AuthPages frontend
    class AuthAPI,ResearchAPI,CommunityAPI,MLAPI,UtilsAPI api
    class NextAuth,Credentials,Google,OTP auth
    class Planner,Researcher,FactChecker,Contradiction,Reflection,Synthesis,Report pipeline
    class Validator,Plagiarism,TrustScore,Rewrite,Formatter plugins
    class Users,Research,Queries,Posts,Comments database
```

---

## Legend

| Layer | Description | Color |
|-------|-------------|-------|
| External | Third-party services | Pink |
| Frontend | Next.js pages | Blue |
| API | API routes | Green |
| Auth | Authentication | Purple |
| Pipeline | LangGraph agents | Orange |
| Plugins | Quality assurance | Yellow |
| Database | MongoDB collections | Light Purple |

---

## Data Flow Summary

1. **User visits** → Landing page or Auth
2. **Authentication** → NextAuth + Credentials/Google + OTP
3. **Dashboard access** → Protected route through middleware
4. **Research query** → POST /api/research/stream
5. **Pipeline execution** → 13 agents in sequence
6. **Plugins run** → 5 quality checks
7. **SSE streaming** → Real-time progress to UI
8. **Save results** → MongoDB persistence

---

## All API Endpoints

### Auth (7)
- `POST /api/auth/signup`
- `POST /api/auth/verify`
- `POST /api/auth/resend-otp`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `POST /api/auth/logout`
- `GET /api/auth/[...nextauth]`

### Research (8)
- `GET/POST /api/research`
- `POST /api/research/stream` (SSE)
- `GET /api/research/history`
- `GET /api/research/analytics`
- `POST /api/research/queries`
- `DELETE /api/research/queries/[id]`
- `POST /api/research/debate`
- `GET /api/research-papers`

### Community (7)
- `GET/POST /api/posts`
- `GET /api/posts/[id]`
- `GET/POST /api/posts/[id]/comments`
- `POST /api/posts/[id]/like`
- `POST /api/posts/[id]/repost`

### Generators (4)
- `POST /api/dissertation`
- `POST /api/report`
- `POST /api/data-insight`
- `POST /api/translate`

### ML (2)
- `POST /api/ml/analyze`
- `GET /api/ml/history`

---

## Dashboard Tabs

| Tab | Description |
|-----|-------------|
| Research | Query input, live progress, results |
| Dataset ML | CSV analysis with visualizations |
| Community | Posts feed, create posts |
| Papers | Academic paper search |
| Insights | Data insight engine |
| History | Past research, saved queries |