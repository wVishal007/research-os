# ResearchOS - Mermaid Diagrams

---

## System Architecture

```mermaid
flowchart TD
    subgraph External["External Services"]
        GAuth[Google OAuth]
        Tavily[Tavily API]
        Mistral[Mistral AI]
        SMTP[Email SMTP]
        LibreTrans[LibreTranslate]
    end

    subgraph Frontend["Frontend (Next.js)"]
        Landing[Landing Page]
        Dashboard[Dashboard<br/>6 Tabs]
        AuthPages[Auth Pages]
    end

    subgraph API["API Routes (35+ endpoints)"]
        AuthAPI[Auth APIs]
        ResearchAPI[Research APIs]
        CommunityAPI[Community APIs]
        MLAPI[ML APIs]
        UtilsAPI[Utility APIs]
    end

    subgraph Auth["Authentication"]
        NextAuth[NextAuth.js]
        Credentials[Credentials Provider]
        Google[Google Provider]
        OTP[OTP System]
    end

    subgraph Pipeline["LangGraph Pipeline (13 Agents)"]
        Planner[Planner]
        Researcher[Researcher]
        FactChecker[Fact Checker]
        Contradiction[Contradiction]
        Reflection[Reflection]
        Synthesis[Synthesis]
        Report[Report]
    end

    subgraph Plugins["Plugins Layer"]
        Validator[Validator]
        Plagiarism[Plagiarism]
        TrustScore[Trust Score]
        Rewrite[Rewrite]
        Formatter[Formatter]
    end

    subgraph Database["Database (MongoDB)"]
        Users[users]
        Research[research_results]
        Queries[saved_queries]
        Posts[posts]
        Comments[comments]
    end

    Browser --> Landing
    Browser --> AuthPages
    AuthPages --> NextAuth
    NextAuth --> GAuth
    NextAuth --> Dashboard
    
    Dashboard --> ResearchAPI
    ResearchAPI --> Pipeline
    Pipeline --> Planner --> Researcher --> FactChecker --> Contradiction --> Reflection --> Synthesis --> Report
    Researcher --> Tavily
    Researcher --> Mistral
    
    Report --> Validator --> Plagiarism --> TrustScore --> Rewrite --> Formatter
    Formatter --> ResearchAPI
    ResearchAPI --> Database
    
    TrustScore -.-> Researcher

    classDef external fill:#f9a,stroke:#333
    classDef frontend fill:#9cf,stroke:#333
    classDef api fill:#9f9,stroke:#333
    classDef auth fill:#f9f,stroke:#333
    classDef pipeline fill:#fc9,stroke:#333
    classDef plugins fill:#ff9,stroke:#333
    classDef database fill:#c9f,stroke:#333
    
    class GAuth,Tavily,Mistral,SMTP,LibreTrans external
    class Landing,Dashboard,AuthPages frontend
    class AuthAPI,ResearchAPI,CommunityAPI,MLAPI,UtilsAPI api
    class NextAuth,Credentials,Google,OTP auth
    class Planner,Researcher,FactChecker,Contradiction,Reflection,Synthesis,Report pipeline
    class Validator,Plagiarism,TrustScore,Rewrite,Formatter plugins
    class Users,Research,Queries,Posts,Comments database
```

---

## Research Pipeline

```mermaid
flowchart LR
    subgraph Input["Input"]
        Query[Research Query]
        Depth[Depth Level<br/>basic/medium/deep]
    end

    subgraph Stage1["Stage 1: Planning"]
        Planner[Planner Agent]
    end

    subgraph Stage2["Stage 2: Research"]
        Researcher[Researcher Agent]
        FactChecker[Fact Checker Agent]
    end

    subgraph Stage3["Stage 3: Analysis"]
        Contradiction[Contradiction Agent]
        Reflection[Reflection Agent]
    end

    subgraph Stage4["Stage 4: Synthesis"]
        Synthesis[Synthesis Agent]
    end

    subgraph Stage5["Stage 5: Output"]
        Report[Report Agent]
    end

    subgraph Plugins["Quality Plugins"]
        Validator[Validator]
        Plagiarism[Plagiarism]
        TrustScore[Trust Score]
        Rewrite[Rewrite]
        Formatter[Formatter]
    end

    subgraph Debate["Debate Analysis"]
        DebateAgent[Pro-Con-Judge]
    end

    subgraph Output["Output Types"]
        ReportOut[Research Report]
        Dissertation[Dissertation]
        Synopsis[Synopsis]
        Sources[Sources List]
    end

    Query --> Planner
    Depth --> Researcher
    Planner --> Researcher
    Researcher --> FactChecker
    Researcher --> Contradiction
    FactChecker --> Reflection
    Contradiction --> Reflection
    Reflection --> Synthesis
    Synthesis --> Report
    Report --> Validator --> Plagiarism --> TrustScore --> Formatter
    
    TrustScore -->|Fail (<60)| Rewrite
    Rewrite -->|Retry| Synthesis
    
    Formatter --> ReportOut
    Formatter --> Dissertation
    Formatter --> Synopsis
    Formatter --> Sources
    Report --> DebateAgent
    
    TrustScore -.->|Auto-Retry| Synthesis

    classDef input fill:#cdf,stroke:#333
    classDef agent fill:#fc9,stroke:#333
    classDef plugin fill:#cf9,stroke:#333
    classDef output fill:#cff,stroke:#333
    
    class Query,Depth input
    class Planner,Researcher,FactChecker,Contradiction,Reflection,Synthesis,Report agent
    class Validator,Plagiarism,TrustScore,Rewrite,Formatter plugin
    class ReportOut,Dissertation,Synopsis,Sources output
```

---

## API Flow (Sequence)

```mermaid
sequenceDiagram
    participant User as User
    participant FE as Frontend
    participant API as API Route
    participant Flow as Pipeline
    participant DB as MongoDB

    User->>FE: Enter query
    FE->>API: POST /api/research/stream
    API->>Flow: runResearchFlow()
    
    Flow->>Flow: 1. Planner Agent
    Flow->>Flow: 2. Researcher Agent
    Flow->>Flow: 3-7. More Agents
    Flow->>Flow: Plugins (Validator, Plagiarism, Trust, etc)
    
    loop SSE Events
        Flow->>FE: stage, progress, sources, graph
    end
    
    Flow->>DB: Save research result
    DB-->>Flow: Confirmed
    
    API-->>FE: complete event
    FE->>FE: Display results
    
    User->>FE: View report, debate, sources
```

---

## Authentication Flow

```mermaid
flowchart TD
    subgraph Entry["Entry Points"]
        Landing[Landing Page]
        Guest[Continue as Guest]
    end

    subgraph SignUp["Sign Up Flow"]
        S1[User enters name, email, password]
        S2[Hash password (bcrypt)]
        S3[Create user (isVerified: false)]
        S4[Generate OTP]
        S5[Send email]
        S8[Verify OTP]
        S10[isVerified: true]
    end

    subgraph Login["Login"]
        EmailPass[Email + Password]
        Google[Google OAuth]
    end

    subgraph Middleware["Middleware Protection"]
        M1[Check session]
        M2[Valid JWT?]
        M3[Allow]
        M4[Redirect /auth/signin]
    end

    subgraph Dashboard["Dashboard Access"]
        D1[Load dashboard]
    end

    subgraph Logout["Logout"]
        L1[Click logout]
        L2[signOut() + router.refresh()]
        L3[Redirect /]
    end

    Landing --> SignUp
    Guest --> D1
    
    SignUp --> S1 --> S2 --> S3 --> S4 --> S5
    S5 -->|Verify| S8 --> S10
    
    S10 --> EmailPass
    EmailPass --> Middleware
    Google --> Middleware
    
    Middleware -->|Valid| D1
    Middleware -->|Invalid| L1
    
    D1 --> L1
    L1 --> L2 --> L3 --> Landing

    classDef entry fill:#cdf,stroke:#333
    classDef auth fill:#fcf,stroke:#333
    classDef middleware fill:#fcc,stroke:#333
    
    class Landing,Guest entry
    class S1,S2,S3,S4,S5,S8,S10,EmailPass,Google auth
    class M1,M2,M3,M4 middleware
    class D1,L1,L2,L3 auth
```

---

## OTP Verification Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as /api/auth
    participant DB as MongoDB
    participant SMTP as Email

    U->>FE: Enter email, password
    FE->>API: POST /signup
    API->>DB: Create user (isVerified: false)
    API->>API: Generate 6-digit OTP
    API->>DB: Store OTP (10min expiry)
    API->>SMTP: Send OTP email
    SMTP-->>U: Email with OTP
    
    U->>FE: Enter OTP
    FE->>API: POST /verify {email, otp}
    API->>DB: Validate OTP
    alt Valid OTP
        API->>DB: Set isVerified: true
        API-->>FE: {success: true}
        FE->>FE: Redirect to signin
    else Invalid
        API-->>FE: {error: "Invalid OTP"}
    end
```

---

## Password Reset Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as /api/auth
    participant DB as MongoDB
    participant SMTP as Email

    U->>FE: Enter email
    FE->>API: POST /forgot-password
    API->>DB: Find user
    API->>API: Generate reset token
    API->>DB: Store token (1hr expiry)
    API->>SMTP: Send reset email
    
    U->>FE: Click reset link
    FE->>FE: Show new password form
    U->>FE: Enter new password
    FE->>API: POST /reset-password {token, password}
    API->>DB: Validate token
    alt Valid
        API->>API: Hash new password
        API->>DB: Update password
        API-->>FE: {success: true}
    else Invalid
        API-->>FE: {error}
    end
```

---

## Database Schema

```mermaid
erDiagram
    USERS {
        string _id PK
        string id
        string name
        string email
        string password
        bool isVerified
        string provider
        string otp
        datetime otpExpiry
        string resetToken
        datetime resetTokenExpiry
        datetime createdAt
    }
    
    RESEARCH_RESULTS {
        string _id PK
        string userId FK
        string id
        string query
        string depth
        string status
        object report
        object dissertation
        object debate
        object sources
        number trustScore
        number confidenceScore
        number plagiarismScore
        number executionTime
        datetime createdAt
    }
    
    SAVED_QUERIES {
        string _id PK
        string userId FK
        string id
        string query
        string title
        string depth
        datetime createdAt
    }
    
    POSTS {
        string _id PK
        string userId FK
        string content
        string topic
        number likes
        number reposts
        number commentsCount
        datetime createdAt
    }
    
    COMMENTS {
        string _id PK
        string postId FK
        string userId FK
        string content
        datetime createdAt
    }
    
    USERS ||--o{ RESEARCH_RESULTS : "creates"
    USERS ||--o{ SAVED_QUERIES : "bookmarks"
    USERS ||--o{ POSTS : "author"
    USERS ||--o{ COMMENTS : "author"
    POSTS ||--o{ COMMENTS : "has"
```

---

## Translation Flow

```mermaid
flowchart LR
    subgraph Input["Input"]
        Query[Text to translate]
        Lang[Target Language<br/>hi/es/fr]
    end

    subgraph API["API"]
        Route[/api/translate]
    end

    subgraph Services["Services"]
        Libre[LibreTranslate<br/>Self-hosted]
        Google[Google Translate<br/>Fallback]
    end

    subgraph Output["Output"]
        Translated[Translated Text]
    end

    Query --> Route
    Lang --> Route
    Route --> Libre
    Libre -->|Error| Google
    Google --> Translated
    Libre --> Translated

    classDef input fill:#cdf,stroke:#333
    classDef api fill:#cfc,stroke:#333
    classDef service fill:#fcf,stroke:#333
    classDef output fill:#cff,stroke:#333

    class Query,Lang input
    class Route api
    class Libre,Google service
    class Translated output
```

---

## Data Insight Flow

```mermaid
flowchart TD
    subgraph Input["Input"]
        Upload[CSV Upload]
    end

    subgraph Parser["Parser"]
        Parse[PapaParse]
        Validate[Validation]
    end

    subgraph Analysis["Analysis"]
        Profiler[Data Profiler]
        Stats[Statistics]
    end

    subgraph Quality["Quality"]
        Missing[Missing Values]
        Duplicates[Duplicates]
    end

    subgraph Viz["Visualization"]
        Charts[Recharts]
    end

    subgraph AI["AI Insights"]
        Insights[AI Summary]
    end

    subgraph Output["Output"]
        Cards[Summary Cards]
        ChartsOut[Visualizations]
    end

    Upload --> Parse
    Parse --> Validate
    Validate --> Profiler
    Profiler --> Stats
    Stats --> Missing --> Duplicates
    Stats --> Charts
    Stats --> Insights
    Charts --> ChartsOut
    Insights --> Cards

    classDef input fill:#cdf,stroke:#333
    classDef process fill:#ccf,stroke:#333
    classDef output fill:#cff,stroke:#333

    class Upload input
    class Parse,Validate,Profiler,Stats,Missing,Duplicates,Charts,Insights process
    class Cards,ChartsOut output
```

---

## Community Posts Flow

```mermaid
flowchart LR
    subgraph User["User Actions"]
        Create[Create Post]
        View[View Feed]
        Like[Like Post]
        Comment[Comment]
        Repost[Repost]
    end

    subgraph API["API Routes"]
        Posts[/api/posts]
        Comments[/api/posts/[id]/comments]
        LikeAPI[/api/posts/[id]/like]
        RepostAPI[/api/posts/[id]/repost]
    end

    subgraph DB["Database"]
        PostsDB[posts collection]
        CommentsDB[comments collection]
    end

    Create --> Posts --> PostsDB
    View --> Posts --> PostsDB
    Like --> LikeAPI --> PostsDB
    Comment --> Comments --> CommentsDB
    Repost --> RepostAPI --> PostsDB

    classDef user fill:#cdf,stroke:#333
    classDef api fill:#cfc,stroke:#333
    classDef db fill:#cff,stroke:#333

    class Create,View,Like,Comment,Repost user
    class Posts,Comments,LikeAPI,RepostAPI api
    class PostsDB,CommentsDB db
```