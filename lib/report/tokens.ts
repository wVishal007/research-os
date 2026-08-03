/**
 * Single source of truth for the research report design tokens (palette +
 * fonts). Consumed by:
 *   - lib/report/html.ts (web + PDF export inline <style>)
 *   - components/FullReportDialog.tsx (injected <style> for the in-app viewer)
 *   - components/full-report-doc.css (as var(--...) references only)
 *
 * Keep every value here; never hardcode palette colors in the CSS surfaces.
 */

export const FONT_BODY =
  '"Source Serif 4", Georgia, "Times New Roman", serif';
export const FONT_HEADING =
  '"Inter", "Segoe UI", Arial, Helvetica, sans-serif';
export const FONT_MONO =
  'Consolas, "Courier New", monospace';

export interface ReportTokens {
  paper: string;
  card: string;
  cardAlt: string;
  ink: string;
  inkSoft: string;
  muted: string;
  hairline: string;
  ruleStrong: string;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  red: string;
  highlight: string;
  highlightBorder: string;
  highlightInk: string;
  codeBg: string;
  codeInk: string;
  shadow: string;
  shadowSoft: string;
  radius: string;
}

export const LIGHT_TOKENS: ReportTokens = {
  paper: "#fdfcfa",
  card: "#ffffff",
  cardAlt: "#f6f4ef",
  ink: "#1c1a17",
  inkSoft: "#45423c",
  muted: "#6f6a61",
  hairline: "#dcd7cd",
  ruleStrong: "#c8c2b5",
  accent: "#2e74b5",
  accentStrong: "#1f4d78",
  accentSoft: "#e8f0fa",
  red: "#c00000",
  highlight: "#f7eccf",
  highlightBorder: "#d9b45b",
  highlightInk: "#7a5d1a",
  codeBg: "#f4f2ec",
  codeInk: "#2b2a26",
  shadow: "rgba(45, 40, 25, 0.12)",
  shadowSoft: "rgba(45, 40, 25, 0.06)",
  radius: "10px",
};

export const DARK_TOKENS: ReportTokens = {
  paper: "#191a1f",
  card: "#212228",
  cardAlt: "#2a2b31",
  ink: "#e9e6df",
  inkSoft: "#bcb8ae",
  muted: "#8f8c82",
  hairline: "#36373e",
  ruleStrong: "#40414a",
  accent: "#6ea8dc",
  accentStrong: "#8fbbe6",
  accentSoft: "#1f2d3d",
  red: "#e07a7a",
  highlight: "#3a3120",
  highlightBorder: "#b58f3d",
  highlightInk: "#e4c877",
  codeBg: "#24252b",
  codeInk: "#d8d5cd",
  shadow: "rgba(0, 0, 0, 0.45)",
  shadowSoft: "rgba(0, 0, 0, 0.25)",
  radius: "10px",
};

const TOKEN_KEYS = [
  "paper",
  "card",
  "cardAlt",
  "ink",
  "inkSoft",
  "muted",
  "hairline",
  "ruleStrong",
  "accent",
  "accentStrong",
  "accentSoft",
  "red",
  "highlight",
  "highlightBorder",
  "highlightInk",
  "codeBg",
  "codeInk",
  "shadow",
  "shadowSoft",
  "radius",
] as const;

const FONT_VARS = `
  --font-body: ${FONT_BODY};
  --font-heading: ${FONT_HEADING};
  --font-mono: ${FONT_MONO};
`;

function blockFor(tokens: ReportTokens): string {
  const entries = TOKEN_KEYS.map((key) => `--${key}: ${tokens[key]};`);
  return entries.join("\n  ");
}

/** Canonical, scoped token CSS. In-app wrapper carries [data-theme]. */
export function reportTokenCss(): string {
  return `
  .report-root {
    ${blockFor(LIGHT_TOKENS)}
    ${FONT_VARS}
  }
  .report-root[data-theme="dark"] {
    ${blockFor(DARK_TOKENS)}
  }
  `;
}
