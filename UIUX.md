# ResearchOS - UI/UX Design Documentation

## Overview

ResearchOS is an autonomous AI research platform built with Next.js, featuring multi-agent research pipelines, academic paper discovery, and data insight capabilities. The UI follows a glass-morphism design language with violet/purple accent colors, supporting both light and dark themes.

---

## Design System

### Color Palette (CSS Variables)

The design uses CSS variables defined in `app/globals.css` for theme consistency:

#### Dark Mode (Default)
| Variable | HSL | Hex | Usage |
|----------|-----|-----|------|
| --background | 224 71.4% 4.1% | #0c0c0f | Main background |
| --foreground | 210 40% 98% | #fafafa | Primary text |
| --card | 224 71.4% 6.5% | #121218 | Card surfaces |
| --primary | 262.83 83.27% 57.8% | #8b5cf6 | CTAs, highlights |
| --secondary | 223 47% 11.2% | #1e1e26 | Secondary surfaces |
| --muted | 223 47% 15.2% | #26262e | Muted backgrounds |
| --border | 223 47% 17.2% | #2e2e3a | Borders |
| --destructive | 0 62.8% 30.6% | #7f1f1f | Error states |

#### Light Mode
| Variable | HSL | Hex | Usage |
|----------|-----|-----|------|
| --background | 0 0% 98% | #fafafa | Main background |
| --foreground | 222 84% 4.4% | #09090b | Primary text |
| --card | 0 0% 100% | #ffffff | Card surfaces |
| --primary | 262.83 83.27% 57.8% | #8b5cf6 | CTAs, highlights |
| --secondary | 210 40% 96.1% | #f1f5f9 | Secondary surfaces |
| --muted | 210 40% 90% | #e2e8f0 | Muted backgrounds |
| --border | 214 31.8% 91.4% | #e2e8f0 | Borders |
| --destructive | 0 84.2% 60.2% | #dc2626 | Error states |

### Typography

- **Font Family**: `Inter` (via Geist/Next.js)
- **Headings**: Bold, tight letter-spacing
- **Body**: Regular, 16px base, 1.6 line-height
- **Monospace**: For code/inline data

### Visual Effects

- **Glass Cards**: Uses `var(--border)` + gradient backgrounds
- **Gradients**: `bg-gradient-to-br from-violet-600 to-purple-600` for brand elements
- **Shadows**: Dynamic based on theme (darker in dark mode, subtle paper-like in light mode)
- **Animations**: Framer Motion for transitions

---

## Pages

### 1. Landing Page (`/`)

**Purpose**: Marketing homepage to attract users and drive sign-ups.

#### Layout Structure

```
┌─────────────────────────────────────────┐
│  HEADER (Fixed, Sticky, Glass-blur)         │
│  [Logo] Nav Links [Theme] [Auth CTA]     │
├─────────────────────────────────────────┤
│  HERO SECTION                           │
│  ┌─────────────────────────────────┐   │
│  │ Badge: "AI-Powered Platform"      │   │
│  │ Headline: "Autonomous AI        │   │
│  │   Research & Dissertations"     │   │
│  │ Subheadline                   │   │
│  │ [Get Started] [Learn More]     │   │
│  └─────────────────────────────────┘   │
├─────────────────────────────────────────┤
│  FEATURES SECTION                       │
│  ┌────────┬────────┬────────┬────────┐  │
│  │ Feature│ Feature│ Feature│ Feature│        │
│  │  Card  │  Card  │  Card  │  Card  │        │
│  └────────┴────────┴────────┴──��─────┘  │
├─────────────────────────────────────────┤
│  CTA SECTION                            │
│  "Ready to Transform?" [Start Free]     │
├─────────────────────────────────────────┤
│  FOOTER                                 │
│  Links | Social | Copyright             │
└─────────────────────────────────────────┘
```

---

### 2. Sign In Page (`/auth/signin`)

**Purpose**: Authentication entry point with Google OAuth.

#### Layout Structure

```
┌─────────────────────────────────────────┐
│  ┌─────────────────────────────────┐   │
│  │         LOGIN CARD               │   │
│  │  ┌─────────────────────────┐    │   │
│  │  │    [Brain Logo]    │    │   │
│  │  └─────────────────────────┘    │   │
│  │  "Welcome to ResearchOS"       │   │
│  │  [Continue with Google]         │   │
│  │  ──────────── OR ───────────    │   │
│  │  [Continue as Guest]             │   │
│  └─────────────────────────────────┘   │
│  ← Back to Home                         │
└─────────────────────────────────────────┘
```

---

### 3. About Page (`/about`)

**Purpose**: Developer profile and portfolio showcase.

Layout features sections for Profile, Skills, Experience, Projects, Achievements, and Certifications.

---

### 4. Dashboard Page (`/dashboard`) - MAIN APP

**Purpose**: Primary research interface with tabs for Research, History, Papers, Insights.

#### Layout Structure

```
┌────────────────────────────────────────────────────────────────────────────────────┐
│  HEADER (Sticky, Glass)                                                       │
│  [☰] [Brain Logo] ResearchOS         [Analytics⚡] [Theme] [Test] [User][Logout] │
├──────────────────────┬───────────────────────────────────────────────────────┤
│  SIDEBAR (Grouped)   │  MAIN CONTENT AREA                                 │
│                      │                                                     │
│  RESEARCH            │  ┌──────────────────┐                              │
│  ├─ New Research     │  │  RESEARCH INPUT   │                              │
│  ├─ History         │  │  Heading + Chips │                              │
│                      │  │  [Input] [Start]│                              │
│  EXPLORE              │  │  [Depth][Badge]  │                              │
│  ├─ Analytics       │  └──────────────────┐                              │
│  ├─ Papers          │                                                     │
│  ├─ Data Insights   │  ┌──────────────────┐                              │
│                      │  │  PROGRESS        │                              │
│  ACCOUNT            │  │  (During Run)   │                              │
│  ├─ Home           │  └──────────────────┘                              │
│  └─ Logout          │                                                     │
│                    │  ┌──────────────────────────┐                       │
│                    │  │  RESULTS                 │                       │
│                    │  │  [KPI Cards + Charts]     │                       │
│                    │  │  [Tabs: Report|Debate|..]│                       │
│                    │  └──────────────────────────┘                       │
└──────────────────────┴───────────────────────────────────────────────────────┘
```

#### Input Section Updates (2024)

- **Heading**: "What do you want to research today?"
- **Placeholder**: "Ask anything about AI, finance, health..."
- **Suggestion Chips**: Static buttons that populate the query
  - "AI in healthcare"
  - "Future of jobs"
  - "Climate change solutions"
- **Micro-interactions**: Framer Motion animations on hover/tap

#### Sidebar Updates (2024)

- **Grouped items** with section headers:
  - **Research**: New Research, History
  - **Explore**: Analytics, Papers, Data Insights
  - **Account**: Home, Logout
- **Active indicator**: Left border highlight
- **Hover animation**: Slide right effect

#### Empty States (2024)

- **Saved queries empty**: Icon + "No saved queries yet" + CTA button
- **History empty**: "No research history yet" + "Start Your First Research" button

---

### 5. Paper Finder Component

**Purpose**: Search academic papers via Tavily API.

Features:
- Search input with debounce
- Date range filter
- Include/exclude terms
- Paper cards with:
  - Title, authors, source, year badges
  - Relevance score indicator
  - Open in new tab + copy citation buttons
- Empty state with icon

---

### 6. Data Insight Engine Component

**Purpose**: Upload and analyze CSV files.

Features:
- File upload with drag-drop + click
- CSV parsing via papaparse
- Summary cards with gradients (Rows, Columns, Duplicates, Issues)
- Auto column profiling
- Visualizations (Bar, Line, Scatter, Heatmap)
- Outlier detection
- Correlation analysis
- AI-generated insights

---

## Component Library

### UI Components (from shadcn/ui)

| Component | Usage | File |
|-----------|-------|------|
| Button | All CTAs | `components/ui/button.tsx` |
| Input | Text inputs | `components/ui/input.tsx` |
| Card | Container | `components/ui/card.tsx` |
| Tabs | Content switching | `components/ui/tabs.tsx` |
| Badge | Labels, counts | `components/ui/badge.tsx` |
| Select | Dropdowns | `components/ui/select.tsx` |
| Dialog | Modals | `components/ui/dialog.tsx` |
| Accordion | Collapsible sections | `components/ui/accordion.tsx` |
| Progress | Loading bars | `components/ui/progress.tsx` |

### Custom Components

| Component | Purpose | File |
|-----------|---------|------|
| AgentGraph | Agent flow visualization | `components/AgentGraph.tsx` |
| AnalyticsCharts | Recharts visualizations | `components/AnalyticsCharts.tsx` |
| ResearchProgress | Status + progress bar | `components/ResearchProgress.tsx` |
| DebateMode | Debate UI | `components/DebateModeUI.tsx` |
| Toast | Notifications | `components/Toast.tsx` |

---

## Theme Support

### Light/Dark Mode

- Uses `next-themes` for theming
- Toggle in header (sun/moon icon)
- Persists to localStorage
- System preference detection
- Also supports `.light_mode` class

### Glass-morphism (Theme-aware)

```css
.glass-card {
  background: linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02));
  border: 1px solid var(--border);
}

/* Light mode */
.light .glass-card,
[data-theme="light"] .glass-card,
.light_mode .glass-card {
  background: linear-gradient(135deg, rgba(248,250,252,0.95), rgba(248,250,252,0.85));
  border: 1px solid var(--border);
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
}
```

---

## Recent UI/UX Updates (2024)

### 1. Research Input Section
- ✅ Changed heading to "What do you want to research today?"
- ✅ Updated placeholder to "Ask anything about AI, finance, health..."
- ✅ Added suggestion chips (static UI-only)
- ✅ Added gradient background
- ✅ Larger input field (py-6)

### 2. Sidebar
- ✅ Grouped navigation items (Research, Explore, Account)
- ✅ Section headers with uppercase tracking
- ✅ Left border active indicator
- ✅ Hover slide animation

### 3. Empty States
- ✅ Saved queries: Icon + message + CTA
- ✅ History: Icon + message + "Start Research" button

### 4. Color Scheme
- ✅ Fixed CSS variables for light mode
- ✅ Added proper shadows
- ✅ `.light_mode` class support
- ✅ All colors use CSS variables

### 5. Micro-interactions
- ✅ Button hover/tap animations
- ✅ Tab transitions
- ✅ Fade-in results

---

## Accessibility

- **Semantic HTML**: Proper heading hierarchy
- **ARIA Labels**: Toggle buttons, icons
- **Focus States**: Visible focus rings
- **Keyboard Nav**: Tab navigation
- **Color Contrast**: WCAG AA compliant

---

## File Structure

```
app/
├── layout.tsx           # Root layout
├── page.tsx            # Landing page
├── globals.css         # Global styles + theme
├── about/
│   └── page.tsx        # About page
├── auth/
│   └── signin/
│       └── page.tsx   # Sign in page
└── dashboard/
    └── page.tsx        # Main dashboard

components/
├── ui/                # shadcn/ui components
├── dashboard/          # Dashboard components
│   ├── PaperFinder.tsx
│   ├── DataInsight.tsx
│   ├── DashboardLayout.tsx  # NEW: AI OS layout
│   ├── CommandInput.tsx       # NEW: Centerpiece UI
│   ├── ResearchResultCard.tsx # NEW: Result cards
│   └── ...
├── AgentGraph.tsx
├── AnalyticsCharts.tsx
├── ResearchProgress.tsx
├── DebateModeUI.tsx
└── Toast.tsx

lib/
├── config.ts
├── db/
├── langgraph/
├── types/
│   └── dashboard.ts
└── utils/
    └── formatting.ts
```

---

## Summary

ResearchOS UI/UX features:

1. **Unified Design**: Glass-morphism with violet accents
2. **Responsive**: Mobile-first, works on all screens
3. **Interactive**: Framer Motion animations
4. **Data-Rich**: Charts, graphs, visualizations
5. **Accessible**: Keyboard nav, ARIA labels
6. **Themed**: Proper Light/dark mode support with CSS variables
7. **Modular**: Reusable component library
8. **Grouped Navigation**: Organized sidebar sections
9. **Suggestion Chips**: Quick query inputs
10. **Enhanced Empty States**: Better UX for empty content

### Recent Updates (2024)
- Research input with heading and suggestion chips
- Grouped sidebar navigation
- Improved empty states
- Fixed light mode color scheme with proper shadows
- All colors via CSS variables

Built with:
- Next.js 14 (App Router)
- Tailwind CSS
- shadcn/ui components
- Framer Motion
- Recharts
- Lucide React icons
- next-themes

---

## NEW Components (2024 AI OS Redesign)

### DashboardLayout.tsx
Futuristic AI OS-style layout with:
- Fixed top header with glass blur
- Collapsible sidebar with grouped navigation (Research, Explore, Account)
- Framer Motion animations
- Responsive mobile support

### CommandInput.tsx
Centerpiece research input with:
- Large centered textarea design
- "What do you want to research today?" heading
- Suggestion chips (AI in healthcare, Future of jobs, etc.)
- Focus/hover gradient effects
- Keyboard hint (Press Enter to start)
- Depth selector + estimated time

### ResearchResultCard.tsx
Enhanced results with:
- Metric cards with gradients (Confidence, Sources, Time)
- Hover scale animations
- Confidence color indicators
- Status badges
- Glass card design

### Key Design Principles
- Dark-first UI (#0c0c0f background)
- Violet accent (#8b5cf6)
- Subtle glassmorphism (NOT overused)
- Soft borders (white/10)
- Low opacity backgrounds
- Framer Motion micro-interactions