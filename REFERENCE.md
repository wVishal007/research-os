# ResearchOS - Documentation Index

Quick reference to all documentation in this project.

---

## 🚀 Getting Started

| Document | Description |
|----------|-------------|
| [README.md](./README.md) | Quick start, features overview, tech stack |
| [structure.md](./structure.md) | Deep dive into architecture, pipeline, data flow |

---

## 📁 Project Structure

```
ros/
├── app/                          # Next.js App Router
│   ├── page.tsx                 # Landing page
│   ├── dashboard/               # Protected dashboard
│   │   ├── page.tsx             # Main dashboard
│   │   ├── hooks/               # useDashboardState, useStreaming
│   │   ├── components/         # DebateMode, GraphSection, etc.
│   │   └── sections/           # ReportTab, SourcesTab, etc.
│   ├── auth/                   # Auth pages (signin, signup, verify)
│   └── api/                    # API routes
│       ├── auth/               # NextAuth endpoints
│       ├── research/           # Research pipeline
│       ├── posts/              # Community posts
│       └── ml/                 # ML analysis
│
├── lib/                         # Core logic
│   ├── auth.ts                 # NextAuth configuration
│   ├── config.ts               # Environment config
│   ├── db/mongodb.ts           # MongoDB operations
│   ├── email.ts                # Nodemailer SMTP
│   ├── websearch.ts            # Tavily search
│   ├── model.ts                # Mistral AI LLM
│   ├── translation/            # Translation module
│   │   └── translate.ts       # LibreTranslate/Google
│   ├── types/                  # TypeScript types
│   │   ├── schema.ts          # Canonical types (source of truth)
│   │   └── dashboard.ts       # Frontend types
│   ├── normalizer/            # Data transformation
│   ├── langgraph/             # 13-step pipeline
│   ├── agents/                # AI agents
│   ├── plugins/               # Quality plugins
│   └── rag/                   # RAG embeddings
│
├── components/                  # Shared components
│   ├── ui/                    # Shadcn UI
│   ├── AgentGraph.tsx         # React Flow
│   └── TranslationButton.tsx # Translation UI
│
├── middleware.ts               # Route protection
└── types/next-auth.d.ts       # Session extensions
```

---

## 🔐 Authentication

**System:** NextAuth.js with JWT strategy

| Feature | File | Description |
|---------|------|-------------|
| Config | `lib/auth.ts` | NextAuth providers (Google + Credentials) |
| Middleware | `middleware.ts` | Protects `/dashboard` routes |
| Signup | `app/api/auth/signup/route.ts` | Registration + OTP |
| Verify | `app/api/auth/verify/route.ts` | Email OTP verification |
| Forgot/Reset | `app/api/auth/forgot-password/route.ts` | Password reset flow |

**Flow:**
1. User signs up → Password hashed with bcrypt
2. OTP sent via email (if SMTP configured)
3. User verifies email → `isVerified: true`
4. User signs in via NextAuth Credentials
5. Session created with JWT

**Environment:**
```
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASS=     # App password, not login password
```

---

## 🔄 Auth State Management

**Problem:** Navbar not updating after login/logout  
**Solution:** Use `router.refresh()` after signIn/signOut

```typescript
// Login
await signIn("credentials", { ..., redirect: false });
router.refresh();
router.push("/dashboard");

// Logout  
await signOut({ redirect: false });
router.push("/auth/signin");
router.refresh();
```

---

## 🌐 Translation Feature

**System:** LibreTranslate (self-hosted) → Google Translate (fallback)

| File | Description |
|------|-------------|
| `lib/translation/translate.ts` | Translation logic |
| `app/api/translate/route.ts` | API endpoint |
| `components/TranslationButton.tsx` | Reusable UI |
| `app/dashboard/sections/ReportTab.tsx` | Integrated in Report |

**Supported Languages:** English, Hindi, Spanish, French

**Setup:**
```bash
# Option 1: Self-hosted (recommended)
docker run -p 5000:5000 libretranslate/libretranslate
# Then in .env.local:
LIBRE_TRANSLATE_URL=http://localhost:5000/translate

# Option 2: Public API (needs key)
LIBRE_TRANSLATE_URL=https://libretranslate.com/translate
LIBRE_TRANSLATE_API_KEY=your_key
```

---

## 📊 API Endpoints

### Research
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/research/stream` | SSE streaming research |
| GET | `/api/research/history` | Get user history |
| POST | `/api/research/queries` | Save query |
| DELETE | `/api/research/queries/[id]` | Delete query |
| GET | `/api/research/analytics` | Get analytics |

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/verify` | Verify OTP |
| POST | `/api/auth/resend-otp` | Resend OTP |
| POST | `/api/auth/forgot-password` | Request reset |
| POST | `/api/auth/reset-password` | Reset password |

### Other
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/translate` | Translate text |
| POST | `/api/dissertation` | Generate dissertation |
| POST | `/api/report` | HTML export |
| POST | `/api/data-insight` | Data insights |
| POST | `/api/ml/analyze` | ML analysis |

---

## 🗄️ Database (MongoDB)

### Collections

| Collection | Description |
|------------|-------------|
| `users` | User accounts, auth data |
| `research_results` | Research outputs |
| `saved_queries` | User saved queries |
| `posts` | Community posts |
| `comments` | Post comments |

### Key Functions (`lib/db/mongodb.ts`)

```typescript
// Users
createUser(data)
findUserByEmail(email)
findUserById(id)
validatePassword(email, password)

// Research
createResearchResult(data)
getResearchResult(id)
getResearchHistory(userId)
updateResearchResult(id, data)
deleteResearchResult(id)

// Queries
createSavedQuery(data)
getSavedQueries(userId)
deleteSavedQuery(id)
```

---

## 🎨 UI Components

### Dashboard Sections (`app/dashboard/sections/`)
| Component | Description |
|-----------|-------------|
| `ReportTab.tsx` | Research report + Translation |
| `SourcesTab.tsx` | Source list |
| `DissertationTab.tsx` | Dissertation chapters |
| `SynopsisTab.tsx` | Research synopsis |
| `ProgressTab.tsx` | Progress reports |

### Dashboard Components (`app/dashboard/components/`)
| Component | Description |
|-----------|-------------|
| `DebateMode.tsx` | Pro/Con/Judge UI |
| `GraphSection.tsx` | Agent flow (React Flow) |
| `TrustSection.tsx` | Trust score display |
| `StatsSection.tsx` | Stats cards |
| `SavedQueriesSection.tsx` | Saved queries list |
| `HistoryList.tsx` | Research history |
| `QuerySection.tsx` | Query input |

---

## 🔧 Configuration

All env vars in `.env.local`:

| Variable | Required | Description |
|----------|----------|-------------|
| `MISTRAL_API_KEY` | Yes | AI features |
| `MONGODB_URI` | Yes | Database |
| `NEXTAUTH_SECRET` | Yes | Auth security |
| `NEXTAUTH_URL` | Yes | App URL |
| `GOOGLE_CLIENT_ID` | No | Google OAuth |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth |
| `TAVILY_API_KEY` | No | Web search |
| `EMAIL_*` | No | SMTP for OTP |
| `CLOUDINARY_*` | No | Image uploads |
| `LIBRE_TRANSLATE_URL` | No | Translation |

---

## 📖 Additional Documentation

| Document | Description |
|----------|-------------|
| `DEBUG_GUIDE.md` | Debugging tips |
| `STUDY_GUIDE.md` | Learning the codebase |
| `map.md` | Feature mapping |
| `FILE_ANALYSIS.md` | File review |
| `REFACTORING_GUIDE.md` | Refactoring rules |
| `UIUX.md` | UI/UX decisions |

### Diagrams (`diagrams/`)
| File | Description |
|------|-------------|
| `system-architecture.md` | Mermaid flow diagram |
| `research-pipeline.md` | 13-step pipeline |
| `authentication-flow.md` | Auth flow |
| `database-schema.md` | MongoDB schema |
| `api-flow.md` | API structure |

---

## 🛠️ Development Commands

```bash
# Install dependencies
npm install

# Run development
npm run dev

# Build for production
npm run build

# Lint code
npm run lint
```

---

## 🔗 Quick Links

- **Landing:** http://localhost:3000
- **Dashboard:** http://localhost:3000/dashboard
- **Sign In:** http://localhost:3000/auth/signin
- **Sign Up:** http://localhost:3000/auth/signup
- **Debug:** See `DEBUG_GUIDE.md`