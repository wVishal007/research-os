# Database Schema

```mermaid
erDiagram
    %% Users Collection
    USERS {
        string _id PK "MongoDB ObjectId"
        string id "UUID"
        string name "User name"
        string email "Lowercase email"
        string password "bcrypt hash"
        bool isVerified "Email verified"
        string provider "email|google"
        string otp "6-digit code"
        datetime otpExpiry "10 min expiry"
        string resetToken "Password reset"
        datetime resetTokenExpiry "1 hr expiry"
        datetime createdAt
        datetime updatedAt
    }
    
    %% Research Results
    RESEARCH_RESULTS {
        string _id PK "MongoDB ObjectId"
        string userId FK "User ID"
        string id "UUID"
        string query "Original query"
        string depth "basic|medium|deep"
        string status "completed|failed"
        object report "Report data"
        object dissertation "Dissertation"
        object synopsis "Synopsis"
        object debate "Pro/Con analysis"
        object sources "Source list"
        number trustScore "0-100"
        number confidenceScore "0-100"
        number plagiarismScore "0-100"
        number sourceReliability "0-100"
        number contradictionCount
        number executionTime "ms"
        object graphData "Flow visualization"
        datetime createdAt
        datetime updatedAt
    }
    
    %% Saved Queries
    SAVED_QUERIES {
        string _id PK "MongoDB ObjectId"
        string userId FK "User ID"
        string id "UUID"
        string query "Query text"
        string title "Display title"
        string depth "basic|medium|deep"
        datetime createdAt
    }
    
    %% Posts
    POSTS {
        string _id PK "MongoDB ObjectId"
        string userId FK "Author ID"
        string content "Post content"
        string topic "Topic tag"
        number likes "Like count"
        number reposts "Repost count"
        number comments "Comment count"
        datetime createdAt
        datetime updatedAt
    }
    
    %% Comments
    COMMENTS {
        string _id PK "MongoDB ObjectId"
        string postId FK "Post ID"
        string userId FK "Author ID"
        string content "Comment text"
        datetime createdAt
    }
    
    %% Relationships
    USERS ||--o{ RESEARCH_RESULTS : "creates"
    USERS ||--o{ SAVED_QUERIES : "bookmarks"
    USERS ||--o{ POSTS : "author"
    USERS ||--o{ COMMENTS : "author"
    POSTS ||--o{ COMMENTS : "has"
    
    RESEARCH_RESULTS ||--o{ SAVED_QUERIES : "linked"
```

---

## Collections Overview

| Collection | Purpose | Retention |
|------------|---------|-----------|
| `users` | User accounts & auth | Permanent |
| `research_results` | All research outputs | Permanent |
| `saved_queries` | Bookmarked queries | 30 days |
| `posts` | Community posts | Permanent |
| `comments` | Post comments | Permanent |

---

## USERS Collection

```typescript
interface User {
  _id: ObjectId;
  id: string;                    // UUID
  name: string;
  email: string;                // Lowercase
  password?: string;             // bcrypt hashed (credentials only)
  isVerified: boolean;           // Email verified
  provider: "email" | "google";
  
  // Verification
  otp?: string;
  otpExpiry?: Date;
  
  // Password reset
  resetToken?: string;
  resetTokenExpiry?: Date;
  
  createdAt: Date;
  updatedAt: Date;
}
```

**Indexes:**
```javascript
db.users.createIndex({ email: 1 }, { unique: true });
```

---

## RESEARCH_RESULTS Collection

```typescript
interface ResearchResult {
  _id: ObjectId;
  userId: string;
  id: string;
  query: string;
  depth: "basic" | "medium" | "deep";
  status: "completed" | "failed";
  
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
  
  dissertation?: {
    title: string;
    chapters: { title: string; content: string }[];
  };
  
  synopsis?: {
    title: string;
    objectives: string[];
    summary: string;
  };
  
  debate?: {
    pro: { claim: string; evidence: string }[];
    con: { claim: string; evidence: string }[];
    judge: {
      winner: string;
      verdict: string;
      reasoning: string;
      score: { pro: number; con: number };
      keyInsights: string[];
    };
  };
  
  sources: {
    title: string;
    url: string;
    snippet?: string;
  }[];
  
  // Metrics
  trustScore: number;
  confidenceScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  executionTime: number;
  
  graphData: { nodes: any[]; edges: any[] };
  
  createdAt: Date;
  updatedAt: Date;
}
```

**Indexes:**
```javascript
db.research_results.createIndex({ userId: 1, createdAt: -1 });
db.research_results.createIndex({ query: 1, depth: 1 });
```

---

## POSTS Collection

```typescript
interface Post {
  _id: ObjectId;
  userId: string;
  content: string;
  topic?: string;
  likes: number;
  reposts: number;
  commentsCount: number;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## COMMENTS Collection

```typescript
interface Comment {
  _id: ObjectId;
  postId: string;
  userId: string;
  content: string;
  createdAt: Date;
}
```

---

## Auto-Correction Tracking

Track what was corrected:

```typescript
interface CorrectionLog {
  researchId: string;
  type: "trust" | "plagiarism" | "validation";
  attempt: number;
  previousScore: number;
  newScore: number;
  timestamp: Date;
}
```