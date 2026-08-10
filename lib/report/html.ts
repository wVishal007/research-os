/**
 * Editorial modern-style HTML/PDF report rendering for the /api/report export
 * route. Serif body + sans headings on a warm paper tone, shared with the
 * in-app viewer through lib/report/tokens.ts (single token source).
 *
 * `generateAgentHTML` (web viewer) and `generateProfessionalPDFHTML` (print)
 * share one design system in `professionalStyles`, then layer web-only or
 * print-only rules on top.
 */

import { markdownToHtml } from "@/lib/utils/markdownToHtml";
import { composeMarkdownReport } from "@/lib/report/markdown";
import { reportTokenCss } from "@/lib/report/tokens";

export interface ReportData {
  query: string;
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
    markdown?: string;
  };
  dissertation?: {
    title: string;
    chapters: Array<{ number: number; title: string; content: string }>;
    references: string[];
    totalChapters: number;
    wordCount: number;
  };
  synopsis?: {
    title: string;
    introduction: string;
    objectives: string[];
    methodology: string;
    chapterPlan: Array<{ chapter: string; title: string; description: string }>;
    expectedOutcomes: string[];
    references: string[];
  };
  confidenceScore: number;
  sources: string[];
  executionTime: number;
}

const ICON_TARGET = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>`;
const ICON_BOOK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>`;
const ICON_CLOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>`;
const ICON_CHEVRON_UP = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>`;
const CONFIDENCE_HINT =
  "Measures aggregate confidence across sources, reliability, and synthesis.";

const professionalStyles = `
  ${reportTokenCss()}
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
  body {
    font-family: var(--font-body);
    font-size: 12pt;
    line-height: 1.65;
    color: var(--ink);
    background: var(--paper);
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  a { color: var(--accent); }

  /* ---------- Masthead ---------- */
  .masthead {
    text-align: center;
    padding: 10px 0 30px;
    border-bottom: 1px solid var(--hairline);
    margin-bottom: 26px;
  }
  .masthead .eyebrow {
    font-family: var(--font-heading);
    font-size: 9.5pt;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 16px;
  }
  .masthead h1 {
    font-family: var(--font-heading);
    font-weight: 700;
    font-size: 24pt;
    line-height: 1.15;
    color: var(--ink);
    max-width: 22ch;
    margin: 0 auto 10px;
  }
  .masthead .meta { font-size: 10pt; color: var(--muted); }
  .masthead .query {
    max-width: 720px;
    margin: 20px auto 0;
    padding: 12px 18px;
    background: var(--card);
    border: 1px solid var(--hairline);
    border-left: 4px solid var(--accent);
    border-radius: 0 var(--radius) var(--radius) 0;
    font-size: 11pt;
    font-style: italic;
    line-height: 1.6;
    color: var(--ink-soft);
    text-align: left;
    box-shadow: 0 1px 2px var(--shadowSoft);
  }

  /* ---------- At-a-glance ---------- */
  .tldr {
    max-width: 720px;
    margin: 20px auto 0;
    padding: 14px 18px 14px 46px;
    background: var(--highlight);
    border: 1px solid var(--highlightBorder);
    border-radius: var(--radius);
    text-align: left;
    position: relative;
  }
  .tldr::before {
    content: "At a glance";
    display: block;
    font-family: var(--font-heading);
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--highlightInk);
    margin-bottom: 6px;
  }
  .tldr p { font-size: 10.5pt; color: var(--ink); line-height: 1.6; margin: 0; }

  /* ---------- Stat cards ---------- */
  .stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    margin: 26px 0 30px;
  }
  .stat-card {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    background: var(--card);
    border: 1px solid var(--hairline);
    border-radius: var(--radius);
    padding: 14px 16px;
    box-shadow: 0 1px 2px var(--shadowSoft);
  }
  .stat-card .stat-icon {
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 9px;
    background: var(--accent-soft);
    color: var(--accent);
  }
  .stat-card .stat-icon svg { width: 18px; height: 18px; }
  .stat-card .stat-body { flex: 1; min-width: 0; }
  .stat-card .stat-value {
    font-family: var(--font-heading);
    font-size: 18pt;
    font-weight: 700;
    line-height: 1.1;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }
  .stat-card .stat-label {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
    font-family: var(--font-heading);
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .confidence-hint {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 13px;
    height: 13px;
    border-radius: 50%;
    background: var(--muted);
    color: var(--paper);
    font-size: 8pt;
    font-weight: 700;
    line-height: 1;
    cursor: help;
  }
  .stat-meter {
    display: block;
    margin-top: 8px;
    height: 4px;
    border-radius: 2px;
    background: var(--hairline);
    overflow: hidden;
  }
  .stat-meter-fill {
    display: block;
    height: 100%;
    border-radius: 2px;
    background: var(--accent);
  }

  /* ---------- Table of contents ---------- */
  .toc {
    background: var(--card);
    border: 1px solid var(--hairline);
    border-radius: var(--radius);
    padding: 16px 18px;
    box-shadow: 0 1px 2px var(--shadowSoft);
  }
  .toc-heading {
    font-family: var(--font-heading);
    font-size: 10pt;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--accent);
    padding-bottom: 8px;
    margin-bottom: 8px;
    border-bottom: 1px solid var(--hairline);
  }
  .toc-list { list-style: none; }
  .toc-entry a {
    display: flex;
    align-items: baseline;
    gap: 10px;
    padding: 7px 0 7px 12px;
    text-decoration: none;
    color: var(--ink);
    border-left: 3px solid transparent;
    transition: background 0.15s ease, border-color 0.15s ease;
  }
  .toc-entry a:hover {
    background: var(--accent-soft);
    border-left-color: var(--accent);
  }
  .toc-entry .toc-title {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    padding-bottom: 2px;
    border-bottom: 1px dotted var(--rule-strong);
  }
  .toc-entry .toc-num {
    font-family: var(--font-heading);
    font-size: 10pt;
    font-weight: 700;
    color: var(--accent);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .toc-entry.level-3 a { padding-left: 30px; }
  .toc-entry.level-4 a { padding-left: 48px; }
  .toc-entry.level-3 .toc-title,
  .toc-entry.level-4 .toc-title { font-size: 0.92em; padding-bottom: 1px; }

  /* ---------- Article body ---------- */
  .article { color: var(--ink); font-size: 12pt; }
  .article .secnum {
    font-family: var(--font-heading);
    font-weight: 700;
    color: var(--accent);
    margin-right: 0.5em;
  }
  .article h1 {
    font-family: var(--font-heading);
    font-weight: 700;
    font-size: 16pt;
    line-height: 1.25;
    color: var(--accent);
    margin: 24px 0 12px;
  }
  .article h2 {
    font-family: var(--font-heading);
    font-weight: 700;
    font-size: 12pt;
    line-height: 1.3;
    color: var(--accent-strong);
    margin: 20px 0 8px;
  }
  .article h3 {
    font-family: var(--font-heading);
    font-weight: 700;
    font-size: 12pt;
    line-height: 1.3;
    color: var(--accent);
    margin: 16px 0 6px;
  }
  .article h4 {
    font-family: var(--font-heading);
    font-weight: 700;
    font-size: 10.5pt;
    color: var(--accent-strong);
    margin: 12px 0 4px;
  }
  .article p { margin: 0 0 12px; text-align: left; }
  .article strong { color: var(--ink); font-weight: bold; }
  .article a {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .article a:hover { color: var(--accent-strong); }
  .article ul, .article ol { margin: 0 0 14px; padding-left: 26px; }
  .article li { margin: 0 0 6px; }
  .article li > ul, .article li > ol { margin: 4px 0; }
  .article blockquote {
    margin: 16px 0;
    padding: 12px 16px;
    background: var(--card-alt);
    border-left: 4px solid var(--accent);
    font-style: italic;
    color: var(--ink-soft);
    border-radius: 0 var(--radius) var(--radius) 0;
  }
  .article blockquote p { margin-bottom: 6px; text-align: left; }
  .article blockquote p:last-child { margin-bottom: 0; }
  .article hr { border: none; margin: 22px 0; border-top: 1px solid var(--hairline); }
  .article sup.cite {
    font-size: 0.75em;
    font-weight: bold;
    line-height: 0;
    color: var(--red);
    padding: 0 0.1em;
    cursor: pointer;
    text-decoration: none;
  }
  .article code {
    font-family: var(--font-mono);
    font-size: 0.9em;
    background: var(--code-bg);
    color: var(--code-ink);
    padding: 1px 4px;
    border: 1px solid var(--hairline);
    border-radius: 4px;
  }
  .article pre {
    margin: 0 0 14px;
    background: var(--code-bg);
    border: 1px solid var(--hairline);
    border-radius: var(--radius);
    color: var(--code-ink);
    font-family: var(--font-mono);
    font-size: 9.5pt;
    line-height: 1.6;
    overflow-x: auto;
  }
  .article pre code {
    background: transparent;
    border: none;
    color: inherit;
    padding: 0;
    font-size: inherit;
  }
  .codeblock { position: relative; }
  .codeblock .code-lang {
    font-family: var(--font-heading);
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
    padding: 6px 14px;
    border-bottom: 1px solid var(--hairline);
    background: var(--card);
    border-radius: var(--radius) var(--radius) 0 0;
  }
  .codeblock code { display: block; padding: 12px 14px; }
  .tok-kw { color: var(--accent-strong); font-weight: 600; }
  .tok-str { color: var(--highlightInk); }
  .tok-com { color: var(--muted); font-style: italic; }
  .tok-num { color: var(--red); }
  .article img {
    max-width: 100%;
    height: auto;
    border: 1px solid var(--hairline);
    border-radius: var(--radius);
    margin: 8px 0 14px;
  }

  /* ---------- Callouts + pull quote ---------- */
  .article blockquote.callout { font-style: normal; }
  .callout {
    margin: 18px 0;
    padding: 14px 16px;
    background: var(--highlight);
    border: 1px solid var(--highlightBorder);
    border-left: 4px solid var(--highlightBorder);
    border-radius: var(--radius);
    font-style: normal;
  }
  .callout .callout-head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }
  .callout .callout-icon { width: 16px; height: 16px; color: var(--highlightInk); }
  .callout .callout-label {
    font-family: var(--font-heading);
    font-size: 9pt;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--highlightInk);
  }
  .callout .callout-body { color: var(--ink); }
  .callout .callout-body p { margin-bottom: 8px; }
  .callout .callout-body p:last-child { margin-bottom: 0; }
  .callout .callout-body ul,
  .callout .callout-body ol { margin-bottom: 8px; }
  .callout-limitation {
    background: var(--card-alt);
    border-color: var(--hairline);
    border-left-color: var(--muted);
  }
  .callout-limitation .callout-label,
  .callout-limitation .callout-icon { color: var(--muted); }
  .callout-note {
    background: var(--accent-soft);
    border-color: var(--accent);
  }
  .callout-note .callout-label,
  .callout-note .callout-icon { color: var(--accent-strong); }

  .pullquote {
    margin: 26px 0;
    padding: 18px 24px 18px 56px;
    position: relative;
    border-top: 1px solid var(--hairline);
    border-bottom: 1px solid var(--hairline);
  }
  .pullquote .pullquote-mark {
    position: absolute;
    left: 14px;
    top: 16px;
  }
  .pullquote .pullquote-icon { width: 26px; height: 26px; color: var(--accent); }
  .pullquote blockquote {
    margin: 0;
    padding: 0;
    background: transparent;
    border: none;
    font-style: italic;
    font-size: 13.5pt;
    line-height: 1.6;
    color: var(--ink);
  }
  .pullquote blockquote p { margin: 0; }

  /* ---------- Tables ---------- */
  .table-scroll { overflow-x: auto; margin: 0 0 16px; }
  .article table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11pt;
    background: var(--card);
  }
  .article th {
    text-align: left;
    padding: 9px 12px;
    border: 1px solid var(--hairline);
    background: var(--card-alt);
    font-family: var(--font-heading);
    font-weight: 700;
    color: var(--ink);
  }
  .article td {
    padding: 9px 12px;
    border: 1px solid var(--hairline);
    vertical-align: top;
    color: var(--ink);
  }
  .article tbody tr:nth-child(even) { background: var(--card-alt); }
  .article th.num, .article td.num {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  /* ---------- Key findings cards ---------- */
  .article .findings {
    list-style: none;
    padding-left: 0;
    display: grid;
    gap: 10px;
    margin-bottom: 16px;
  }
  .article .finding {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    background: var(--card);
    border: 1px solid var(--hairline);
    border-radius: var(--radius);
    padding: 12px 14px;
    box-shadow: 0 1px 2px var(--shadowSoft);
    margin: 0;
  }
  .article .finding-badge {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: var(--highlight);
    color: var(--highlightInk);
    font-family: var(--font-heading);
    font-size: 10pt;
    font-weight: 700;
    margin-top: 1px;
  }
  .article .finding-text { flex: 1; min-width: 0; }

  /* ---------- References ---------- */
  .article .references { list-style: none; padding-left: 0; }
  .article .reference {
    display: flex;
    align-items: baseline;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 6px;
    transition: background 0.2s ease;
  }
  .article .reference:nth-child(odd) { background: var(--card-alt); }
  .article .reference .ref-marker {
    flex-shrink: 0;
    font-family: var(--font-heading);
    font-size: 9.5pt;
    font-weight: 700;
    color: var(--accent);
  }
  .article .reference .ref-text {
    flex: 1;
    min-width: 0;
    color: var(--ink-soft);
  }
  .article .reference .ref-back {
    flex-shrink: 0;
    color: var(--accent);
    text-decoration: none;
    font-size: 11pt;
  }
  .article .reference .ref-back:hover { color: var(--accent-strong); }
  .article .reference.flash { background: var(--highlight); }
  .article .reference:target { background: var(--highlight); }

  /* ---------- Appendices ---------- */
  .appendix {
    margin: 34px 0 0;
    padding: 26px 28px;
    background: var(--card-alt);
    border: 1px solid var(--hairline);
    border-radius: var(--radius);
  }
  .appendix-head { margin-bottom: 12px; }
  .appendix-chip {
    display: inline-block;
    font-family: var(--font-heading);
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--muted);
    background: var(--card);
    border: 1px solid var(--hairline);
    border-radius: 999px;
    padding: 3px 12px;
  }
  .appendix > h2 { margin-top: 16px; }
  .appendix-intro { color: var(--ink-soft); }
  .chapter-block {
    margin: 14px 0 16px;
    padding: 14px 16px;
    background: var(--card);
    border: 1px solid var(--hairline);
    border-radius: var(--radius);
  }
  .chapter-block h3 { margin-top: 0; }
  .chapter-block p { margin-bottom: 0; text-align: left; }
  .synopsis-block {
    margin: 16px 0;
    padding: 16px 18px;
    background: var(--card);
    border: 1px solid var(--hairline);
    border-radius: var(--radius);
  }
  .synopsis-block > h3 {
    margin-top: 0;
    padding-bottom: 6px;
    border-bottom: 1px solid var(--hairline);
  }
  .chapter-plan {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 10px;
    margin: 12px 0;
  }
  .chapter-item {
    background: var(--card-alt);
    border: 1px solid var(--hairline);
    border-radius: var(--radius);
    padding: 10px 12px;
  }
  .chapter-item h4 { margin: 0 0 4px; }
  .chapter-item p { font-size: 0.92em; color: var(--muted); margin: 0; }

  /* ---------- Footer ---------- */
  .footer-note {
    margin-top: 32px;
    padding-top: 12px;
    border-top: 1px solid var(--hairline);
    text-align: center;
    font-size: 9pt;
    line-height: 1.6;
    color: var(--muted);
  }

  /* ---------- Back to top ---------- */
  .back-to-top {
    position: fixed;
    bottom: 26px;
    right: 26px;
    z-index: 60;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 1px solid var(--hairline);
    background: var(--card);
    color: var(--accent);
    box-shadow: 0 2px 8px var(--shadow);
    cursor: pointer;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s ease, transform 0.2s ease;
  }
  .back-to-top.visible { opacity: 1; pointer-events: auto; }
  .back-to-top:hover { transform: translateY(-2px); background: var(--accent-soft); }
  .back-to-top svg { width: 18px; height: 18px; }

  /* ---------- Citation tooltip ---------- */
  .cite-tip {
    position: fixed;
    z-index: 100;
    max-width: 320px;
    padding: 8px 12px;
    background: var(--ink);
    color: var(--paper);
    font-family: var(--font-body);
    font-size: 9.5pt;
    line-height: 1.5;
    border-radius: 8px;
    box-shadow: 0 4px 16px var(--shadow);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s ease;
  }
  .cite-tip.show { opacity: 1; }

  /* ---------- Print ---------- */
  @media print {
    body, body * {
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body.report-root,
    body.report-root[data-theme="dark"] {
      --paper: #ffffff;
      --card: #ffffff;
      --card-alt: #f2f2f2;
      --ink: #000000;
      --ink-soft: #333333;
      --muted: #595959;
      --hairline: #bfbfbf;
      --rule-strong: #bfbfbf;
      --accent: #2e74b5;
      --accent-strong: #1f4d78;
      --accent-soft: #eaf2fb;
      --red: #c00000;
      --highlight: #fff7e0;
      --highlightBorder: #d9b45b;
      --highlightInk: #7a5d1a;
      --code-bg: #f5f5f5;
      --code-ink: #222222;
    }
    body { background: #fff; color: #000; font-size: 12pt; line-height: 1.5; }
    .article a { color: inherit; text-decoration: none; }
    .article h1, .article h2, .article h3, .article h4 {
      break-after: avoid;
      page-break-after: avoid;
    }
    .article table, .article pre, .article blockquote, .article img,
    .chapter-block, .synopsis-block, .toc, .callout, .finding, .reference {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .article p { orphans: 3; widows: 3; }
    .table-scroll { overflow: visible; }
    .back-to-top, .cite-tip { display: none !important; }
  }
`;

const webStyles = `
  .toolbar {
    position: sticky;
    top: 0;
    z-index: 50;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 10px 28px;
    background: var(--paper);
    border-bottom: 1px solid var(--hairline);
  }
  @supports (background: color-mix(in srgb, red 50%, transparent)) {
    .toolbar {
      background: color-mix(in srgb, var(--paper) 88%, transparent);
      backdrop-filter: blur(10px);
    }
  }
  .toolbar .brand {
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: var(--font-heading);
    font-size: 14pt;
    font-weight: 700;
    color: var(--ink);
    white-space: nowrap;
  }
  .toolbar .brand .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--accent);
  }
  .toolbar .toolbar-title {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 10.5pt;
    color: var(--muted);
  }
  .toolbar .toolbar-actions { display: flex; gap: 10px; }
  .btn {
    font-family: var(--font-heading);
    font-size: 10.5pt;
    font-weight: 700;
    padding: 6px 14px;
    cursor: pointer;
    border: 1px solid var(--accent);
    background: var(--accent);
    color: #fff;
    border-radius: 8px;
  }
  .btn:hover { background: var(--accent-strong); }
  .btn-outline { background: transparent; color: var(--accent); }
  .btn-outline:hover { background: var(--accent-soft); }
  .layout {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 30px;
    max-width: 1120px;
    margin: 0 auto;
    padding: 28px 28px 48px;
  }
  .sidebar { min-width: 0; }
  .toc { position: sticky; top: 72px; }
  .content { min-width: 0; }
  @media (max-width: 920px) {
    .layout { grid-template-columns: 1fr; padding: 20px 16px 32px; }
    .sidebar { display: none; }
    .masthead h1 { font-size: 18pt; }
  }
  @media (max-width: 560px) {
    .stats { grid-template-columns: 1fr; gap: 10px; }
    .toolbar { padding: 8px 16px; }
    .toolbar .toolbar-title { display: none; }
  }
  @media print {
    .toolbar { display: none; }
    .layout { display: block; max-width: 100%; padding: 0; }
    .sidebar { display: none; }
    .stats { margin-bottom: 0; }
  }
`;

const pdfStyles = `
  @page {
    size: A4;
    margin: 18mm 17mm 20mm 17mm;
    @top-center {
      content: "ResearchOS";
      font-family: "Inter", "Segoe UI", Arial, sans-serif;
      font-size: 7.5pt;
      font-weight: 600;
      letter-spacing: 0.32em;
      color: #cfcfcf;
    }
    @bottom-right {
      content: counter(page);
      font-family: "Inter", "Segoe UI", Arial, sans-serif;
      font-size: 8pt;
      color: #595959;
    }
  }
  body.pdf-doc { background: #ffffff; padding: 30px 16px; }
  body.pdf-doc .paper {
    background: #fff;
    max-width: 860px;
    margin: 0 auto;
    padding: 48px 56px;
    box-shadow: 0 2px 12px var(--shadow);
  }
  .cover {
    text-align: center;
    padding: 70px 0 46px;
    page-break-after: always;
  }
  .cover .eyebrow {
    font-family: var(--font-heading);
    font-size: 9.5pt;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 20px;
  }
  .cover-title {
    font-family: var(--font-heading);
    font-weight: 700;
    font-size: 30pt;
    line-height: 1.12;
    color: var(--ink);
    max-width: 16ch;
    margin: 0 auto 18px;
  }
  .cover-query {
    max-width: 560px;
    margin: 0 auto 26px;
    font-size: 12pt;
    font-style: italic;
    color: var(--ink-soft);
  }
  .cover-meta {
    font-size: 10pt;
    color: var(--muted);
    display: flex;
    justify-content: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .cover-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    max-width: 640px;
    margin: 34px auto 0;
  }
  .cover .tldr { margin-top: 34px; text-align: left; }
  .print-footer { display: none; }
  @media print {
    body.pdf-doc { background: #fff; padding: 0; }
    body.pdf-doc .paper { box-shadow: none; max-width: 100%; margin: 0; padding: 0; }
    body.pdf-doc .stats { margin-bottom: 0; }
    .appendix { page-break-before: always; }
    .print-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: fixed;
      bottom: 6mm;
      left: 17mm;
      right: 17mm;
      font-size: 8pt;
      color: #595959;
    }
    .print-footer .pf-page::after { content: counter(page); }
  }
`;

interface TocEntry {
  id: string;
  level: number;
  number: string;
  title: string;
}

// ---------------------------------------------------------------------------
// Content helpers
// ---------------------------------------------------------------------------

function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_~#>|[\]]/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface ReadingStats {
  words: number;
  minutes: number;
}

/** Words + reading time (~200 wpm) from a Markdown string. */
export function readingStats(markdown: string): ReadingStats {
  const words = stripMarkdown(markdown).split(" ").filter(Boolean).length;
  return { words, minutes: Math.max(1, Math.round(words / 200)) };
}

/** First N sentences of the executive summary — a "TL;DR" hook. */
export function tldr(summary: string, maxSentences = 3): string {
  const text = (summary || "").trim();
  if (!text) return "";
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  return sentences.slice(0, maxSentences).join(" ").trim() || text;
}

function numberForLevel(level: number, counts: number[]): string {
  if (level === 2) return `${counts[1]}.`;
  if (level === 3) return `${counts[1]}.${counts[2]}.`;
  if (level === 4) return `${counts[1]}.${counts[2]}.${counts[3]}.`;
  return "";
}

/** Add section numbers + ids to h1-h4 and collect a TOC. */
export function numberHeadings(html: string): { html: string; toc: TocEntry[] } {
  const counts = [0, 0, 0, 0];
  const toc: TocEntry[] = [];
  let index = 0;

  const numbered = html.replace(
    /<h([1-4])>(.*?)<\/h\1>/g,
    (_match, level: string, inner: string) => {
      const l = Number(level);
      counts[l - 1] += 1;
      for (let j = l; j < 4; j += 1) counts[j] = 0;
      const number = numberForLevel(l, counts);
      const id = `section-${++index}`;
      toc.push({
        id,
        level: l,
        number,
        title: inner.replace(/<[^>]+>/g, ""),
      });
      const label = number ? `<span class="secnum">${number}</span>` : "";
      return `<h${level} id="${id}">${label}${inner}</h${level}>`;
    },
  );

  return { html: numbered, toc };
}

/** Wrap the Key Findings <ol> into numbered finding cards. */
export function decorateKeyFindings(html: string): string {
  let findingIndex = 0;
  return html.replace(
    /(<h[12][^>]*>)([\s\S]*?)(<\/h[12]>)(\s*)(<ol>)([\s\S]*?)(<\/ol>)/g,
    (match, open: string, inner: string, close: string, ws: string, olOpen: string, listBody: string, olClose: string) => {
      const text = inner.replace(/<[^>]+>/g, "").trim();
      if (!/^Key Findings/i.test(text)) return match;
      const items = listBody.match(/<li>[\s\S]*?<\/li>/g) || [];
      const decorated = items
        .map((li) => {
          findingIndex += 1;
          return li
            .replace(
              /^<li>/,
              `<li class="finding"><span class="finding-badge">${findingIndex}</span><span class="finding-text">`,
            )
            .replace(/<\/li>$/, "</span></li>");
        })
        .join("");
      return `${open}${inner}${close}${ws}<ol class="findings">${decorated}</ol>`;
    },
  );
}

/**
 * Give the first in-text occurrence of each citation number an anchor id so
 * reference back-links can target it. Returns the number -> anchor map.
 */
export function decorateCitations(html: string): { html: string; anchors: Map<number, string> } {
  const firstAnchor = new Map<number, string>();
  let anchorCount = 0;

  const decorated = html.replace(
    /<sup class="cite"([^>]*)>([\s\S]*?)<\/sup>/g,
    (match, attrs: string, body: string) => {
      const citeMatch = attrs.match(/data-cite="([\d,]+)"/);
      if (!citeMatch) return match;
      const ids = citeMatch[1].split(",").map(Number);
      const unseen = ids.filter((id) => !firstAnchor.has(id));
      let anchorId = "";
      if (unseen.length > 0) {
        anchorCount += 1;
        anchorId = `cite-${anchorCount}`;
        for (const id of unseen) firstAnchor.set(id, anchorId);
      }
      const idAttr = anchorId ? ` id="${anchorId}"` : "";
      return `<sup class="cite"${idAttr}${attrs}>${body}</sup>`;
    },
  );

  return { html: decorated, anchors: firstAnchor };
}

/** Restyle the References <ol> with markers, ids, and reciprocal back-links. */
export function decorateReferences(html: string, anchors: Map<number, string>): string {
  let refIndex = 0;
  return html.replace(
    /(<h[12][^>]*>)([\s\S]*?)(<\/h[12]>)(\s*)(<ol>)([\s\S]*?)(<\/ol>)/g,
    (match, open: string, inner: string, close: string, ws: string, olOpen: string, listBody: string, olClose: string) => {
      const text = inner.replace(/<[^>]+>/g, "").trim();
      if (!/^References/i.test(text)) return match;
      const items = listBody.match(/<li>[\s\S]*?<\/li>/g) || [];
      const decorated = items
        .map((li) => {
          refIndex += 1;
          const liInner = li.replace(/^<li>/, "").replace(/<\/li>$/, "");
          const marker = liInner.match(/^\[(\d+)\]\s*([\s\S]*)$/);
          const markerNum = marker ? Number(marker[1]) : refIndex;
          const textContent = marker ? marker[2] : liInner;
          const anchor = anchors.get(markerNum);
          const back = anchor
            ? `<a class="ref-back" href="#${anchor}" title="Jump to first citation">&#8617;</a>`
            : "";
          return `<li class="reference" id="ref-${refIndex}"><span class="ref-marker">[${markerNum}]</span><span class="ref-text">${textContent}</span>${back}</li>`;
        })
        .join("");
      return `${open}${inner}${close}${ws}<ol id="references-list" class="references">${decorated}</ol>`;
    },
  );
}

/** Drop a leading <h1> (the article title) — used by the PDF cover flow. */
function stripLeadingTitle(html: string): string {
  return html.replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/i, "");
}

function truncateTitle(title: string, max = 72): string {
  const clean = title.trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}\u2026` : clean;
}

// ---------------------------------------------------------------------------
// Article assembly
// ---------------------------------------------------------------------------

function buildArticle(data: ReportData): {
  articleHtml: string;
  toc: TocEntry[];
  stats: ReadingStats;
} {
  const { report } = data;
  const agentMarkdown = (report.markdown || "").trim();
  const composedMarkdown = composeMarkdownReport({
    title: report.title,
    executiveSummary: report.executiveSummary,
    introduction: report.introduction,
    keyFindings: report.keyFindings || [],
    detailedAnalysis: report.detailedAnalysis,
    implications: report.implications,
    limitations: report.limitations,
    conclusion: report.conclusion,
    references: report.references || [],
  });
  const markdown =
    agentMarkdown.length >= composedMarkdown.length ? agentMarkdown : composedMarkdown;

  let html = markdownToHtml(markdown);
  const numbered = numberHeadings(html);
  html = decorateKeyFindings(numbered.html);
  const citations = decorateCitations(html);
  html = decorateReferences(citations.html, citations.anchors);

  return { articleHtml: html, toc: numbered.toc, stats: readingStats(markdown) };
}

function tocHtml(toc: TocEntry[]): string {
  const entries = toc.filter((entry) => entry.level > 1);
  if (entries.length === 0) return "";

  return `
    <nav class="toc">
      <h3 class="toc-heading">Contents</h3>
      <ol class="toc-list">
        ${entries
          .map(
            (entry) => `
          <li class="toc-entry level-${entry.level}">
            <a href="#${entry.id}">
              <span class="toc-title">${escapeHtml(entry.title)}</span>
              ${entry.number ? `<span class="toc-num">${entry.number.replace(/\.$/, "")}</span>` : ""}
            </a>
          </li>`,
          )
          .join("")}
      </ol>
    </nav>`;
}

function statCardsHtml(data: ReportData): string {
  const clampedConfidence = Math.min(100, Math.max(0, Math.round(data.confidenceScore)));
  return `
    <div class="stat-card">
      <span class="stat-icon">${ICON_TARGET}</span>
      <div class="stat-body">
        <span class="stat-value">${data.confidenceScore}%</span>
        <span class="stat-label">Confidence<span class="confidence-hint" tabindex="0" title="${CONFIDENCE_HINT}">i</span></span>
        <span class="stat-meter"><span class="stat-meter-fill" style="width:${clampedConfidence}%"></span></span>
      </div>
    </div>
    <div class="stat-card">
      <span class="stat-icon">${ICON_BOOK}</span>
      <div class="stat-body">
        <span class="stat-value">${data.sources.length}</span>
        <span class="stat-label">Sources</span>
      </div>
    </div>
    <div class="stat-card">
      <span class="stat-icon">${ICON_CLOCK}</span>
      <div class="stat-body">
        <span class="stat-value">${(data.executionTime / 1000).toFixed(1)}s</span>
        <span class="stat-label">Execution Time</span>
      </div>
    </div>`;
}

function tldrHtml(data: ReportData): string {
  const summary = tldr(data.report.executiveSummary);
  return summary ? `<div class="tldr"><p>${escapeHtml(summary)}</p></div>` : "";
}

// ---------------------------------------------------------------------------
// Appendices (shared by web export + PDF + in-app viewer)
// ---------------------------------------------------------------------------

export function dissertationSection(
  dissertation: NonNullable<ReportData["dissertation"]> | null,
): string {
  if (!dissertation || !dissertation.chapters || dissertation.chapters.length === 0) {
    return "";
  }

  return `
    <section class="appendix">
      <div class="appendix-head"><span class="appendix-chip">Appendix</span></div>
      <h2 id="appendix-dissertation">Dissertation</h2>
      <p class="appendix-intro"><strong>${escapeHtml(dissertation.title || "Academic Dissertation")}</strong> &mdash; ${dissertation.totalChapters || 6} chapters &middot; approx. ${dissertation.wordCount || 0} words</p>
      ${dissertation.chapters
        .map(
          (chapter) => `
        <div class="chapter-block">
          <h3>Chapter ${chapter.number}: ${escapeHtml(toString(chapter.title))}</h3>
          <p>${escapeHtml(toString(chapter.content))}</p>
        </div>`,
        )
        .join("")}
    </section>`;
}

export function synopsisSection(synopsis: NonNullable<ReportData["synopsis"]> | null): string {
  if (!synopsis) return "";

  return `
    <section class="appendix">
      <div class="appendix-head"><span class="appendix-chip">Appendix</span></div>
      <h2 id="appendix-synopsis">Research Synopsis</h2>
      <div class="synopsis-block">
        <h3>${escapeHtml(synopsis.title || "Synopsis")}</h3>
        ${synopsis.introduction ? `<p>${escapeHtml(synopsis.introduction)}</p>` : ""}

        ${
          synopsis.objectives && synopsis.objectives.length > 0
            ? `
          <h3>Objectives</h3>
          <ul>${synopsis.objectives.map((o) => `<li>${escapeHtml(toString(o))}</li>`).join("")}</ul>`
            : ""
        }

        ${
          synopsis.methodology
            ? `
          <h3>Methodology</h3>
          <p>${escapeHtml(synopsis.methodology)}</p>`
            : ""
        }

        ${
          synopsis.chapterPlan && synopsis.chapterPlan.length > 0
            ? `
          <h3>Chapter Plan</h3>
          <div class="chapter-plan">
            ${synopsis.chapterPlan
              .map(
                (chapter) => `
              <div class="chapter-item">
                <h4>Chapter ${chapter.chapter}: ${escapeHtml(toString(chapter.title))}</h4>
                <p>${escapeHtml(toString(chapter.description))}</p>
              </div>`,
              )
              .join("")}
          </div>`
            : ""
        }

        ${
          synopsis.expectedOutcomes && synopsis.expectedOutcomes.length > 0
            ? `
          <h3>Expected Outcomes</h3>
          <ul>${synopsis.expectedOutcomes.map((o) => `<li>${escapeHtml(toString(o))}</li>`).join("")}</ul>`
            : ""
        }
      </div>
    </section>`;
}

// ---------------------------------------------------------------------------
// Generators
// ---------------------------------------------------------------------------

const WEB_SCRIPT = `
  var isDark = false;
  function toggleTheme() {
    isDark = !isDark;
    document.body.setAttribute('data-theme', isDark ? 'dark' : 'light');
    var btn = document.getElementById('themeBtn');
    if (btn) btn.textContent = isDark ? 'Light' : 'Dark';
  }

  window.addEventListener('scroll', function () {
    var btn = document.querySelector('.back-to-top');
    if (btn) {
      if (window.scrollY > 600) btn.classList.add('visible');
      else btn.classList.remove('visible');
    }
  }, { passive: true });
  function scrollTopSmooth() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

  var tipEl = null;
  function refTextFor(id) {
    var el = document.getElementById('ref-' + id);
    if (!el) return '';
    var t = el.querySelector('.ref-text');
    return (t ? t.textContent : el.textContent).trim();
  }
  function hideTip() { if (tipEl) tipEl.classList.remove('show'); }
  function showTip(cite) {
    var ids = (cite.getAttribute('data-cite') || '').split(',').filter(Boolean);
    var text = ids.map(function (n) { return '[' + n + '] ' + refTextFor(n); }).join('   ');
    if (!text) return;
    if (!tipEl) {
      tipEl = document.createElement('div');
      tipEl.className = 'cite-tip';
      document.body.appendChild(tipEl);
    }
    tipEl.textContent = text;
    var rect = cite.getBoundingClientRect();
    var left = Math.min(rect.left, window.innerWidth - 340);
    tipEl.style.top = (rect.bottom + 8) + 'px';
    tipEl.style.left = Math.max(8, left) + 'px';
    tipEl.classList.add('show');
  }
  document.addEventListener('mouseover', function (e) {
    var cite = e.target && e.target.closest ? e.target.closest('.cite') : null;
    if (cite) showTip(cite); else hideTip();
  });
  document.addEventListener('click', function (e) {
    var cite = e.target && e.target.closest ? e.target.closest('.cite') : null;
    if (!cite) return;
    var ids = (cite.getAttribute('data-cite') || '').split(',');
    var target = document.getElementById('ref-' + ids[0]);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.classList.add('flash');
      setTimeout(function () { target.classList.remove('flash'); }, 2200);
    }
  });
  document.addEventListener('scroll', hideTip, true);
`;

export function generateAgentHTML(data: ReportData): string {
  const { query, report, confidenceScore, sources, executionTime } = data;
  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const { articleHtml, toc, stats } = buildArticle(data);
  const pdfContent = generateProfessionalPDFHTML(data);
  const pdfJson = JSON.stringify(pdfContent).replace(/<\/script/gi, "<\\/script");
  const title = report.title || "Research Report";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} - ResearchOS</title>
  <style>
${professionalStyles}
${webStyles}
  </style>
</head>
<body class="report-root">
  <header class="toolbar">
    <div class="brand"><span class="dot"></span>ResearchOS</div>
    <div class="toolbar-title">${escapeHtml(title)}</div>
    <div class="toolbar-actions">
      <button class="btn btn-outline" id="themeBtn" onclick="toggleTheme()">Dark</button>
      <button class="btn" onclick="downloadPDF()">Download PDF</button>
      <button class="btn btn-outline" onclick="window.print()">Print</button>
    </div>
  </header>

  <div class="layout">
    <aside class="sidebar">${tocHtml(toc)}</aside>

    <main class="content">
      <header class="masthead">
        <div class="eyebrow">Autonomous Research Report</div>
        <h1>${escapeHtml(title)}</h1>
        <p class="meta">Prepared by ResearchOS &middot; ${date} &middot; ${stats.minutes} min read &middot; ${stats.words} words</p>
        ${query ? `<div class="query">${escapeHtml(query)}</div>` : ""}
        ${tldrHtml(data)}
      </header>

      <div class="stats">
        ${statCardsHtml(data)}
      </div>

      <article class="article">
        ${articleHtml}
        ${dissertationSection(data.dissertation ?? null)}
        ${synopsisSection(data.synopsis ?? null)}
      </article>

      <footer class="footer-note">
        <p>Generated by ResearchOS — Autonomous AI Research System</p>
        <p>This report is for informational purposes only.</p>
      </footer>
    </main>
  </div>

  <button class="back-to-top" onclick="scrollTopSmooth()" aria-label="Back to top">${ICON_CHEVRON_UP}</button>

  <script>
    var pdfHtml = ${pdfJson};

    function downloadPDF() {
      var win = window.open('', '_blank');
      win.document.write(pdfHtml);
      win.document.close();
    }
${WEB_SCRIPT}
  </script>
</body>
</html>`;
}

export function generateProfessionalPDFHTML(data: ReportData): string {
  const { query, report } = data;
  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const { articleHtml, toc, stats } = buildArticle(data);
  const title = report.title || "Research Report";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} - ResearchOS</title>
  <style>
${professionalStyles}
${pdfStyles}
  </style>
</head>
<body class="pdf-doc report-root">
  <div class="paper">
    <section class="cover">
      <div class="eyebrow">Autonomous Research Report</div>
      <h1 class="cover-title">${escapeHtml(title)}</h1>
      ${query ? `<p class="cover-query">${escapeHtml(query)}</p>` : ""}
      <div class="cover-meta">
        <span>${date}</span><span>&middot;</span><span>${stats.minutes} min read</span>
      </div>
      <div class="cover-stats">
        ${statCardsHtml(data)}
      </div>
      ${tldrHtml(data)}
    </section>

    ${tocHtml(toc)}

    <article class="article">
      ${stripLeadingTitle(articleHtml)}
      ${dissertationSection(data.dissertation ?? null)}
      ${synopsisSection(data.synopsis ?? null)}
    </article>

    <footer class="footer-note">
      <p>This report is for informational purposes only.</p>
    </footer>
  </div>

  <div class="print-footer">
    <span>${escapeHtml(truncateTitle(title))}</span>
    <span class="pf-page"></span>
  </div>

  <script>
    window.addEventListener('load', function () {
      window.print();
    });
  </script>
</body>
</html>`;
}

function escapeHtml(text: unknown): string {
  if (!text) return "";
  if (typeof text !== "string") return String(text);
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function toString(val: unknown): string {
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (Array.isArray(val)) return val.map(toString).join(", ");
  if (val && typeof val === "object") return JSON.stringify(val);
  return "";
}
