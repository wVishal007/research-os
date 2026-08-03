/**
 * Server-side Markdown -> HTML renderer used by the report export route.
 * Intentionally dependency-free (no remark/rehype on the server) and XSS-safe:
 * all text is HTML-escaped first, then a restricted set of Markdown patterns is
 * applied on top so untrusted LLM output can never inject markup or scripts.
 *
 * Block extensions (all additive / non-breaking):
 *   - `> [!KEY] / [!LIMITATION] / [!NOTE]` -> labeled callout boxes
 *   - `> [!QUOTE]` -> enlarged pull quote
 *   - fenced code blocks -> language top bar + lightweight token coloring
 *   - pipe tables -> scroll wrapper + auto right-aligned numeric columns
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function safeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^(https?:|mailto:|#|\/)/i.test(trimmed)) return trimmed;
  return "";
}

// ---------------------------------------------------------------------------
// Inline processing
// ---------------------------------------------------------------------------

/** Expand a citation expression ("1", "2,3", "4-6") into explicit ids. */
function expandCitations(expr: string): number[] {
  const ids: number[] = [];
  for (const part of expr.split(/[,\s&]+/)) {
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) continue;
    const start = Number(match[1]);
    if (match[2] === undefined) {
      ids.push(start);
      continue;
    }
    const end = Number(match[2]);
    const lo = Math.min(start, end);
    const hi = Math.max(start, end);
    for (let n = lo; n <= hi; n += 1) ids.push(n);
  }
  return ids;
}

function inline(text: string): string {
  let out = escapeHtml(text);

  out = out.replace(/`([^`]+)`/g, (_match, code: string) => `<code>${code}</code>`);

  out = out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_match, alt: string, src: string) => {
    const url = safeUrl(src);
    if (!url) return escapeHtml(`![${alt}](${src})`);
    return `<img src="${url}" alt="${escapeHtml(alt)}" loading="lazy">`;
  });

  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label: string, href: string) => {
    const url = safeUrl(href);
    if (!url) return escapeHtml(`[${label}](${href})`);
    return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });

  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  out = out.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");
  out = out.replace(/(?<!_)_([^_]+)_(?!_)/g, "<em>$1</em>");
  out = out.replace(/~~([^~]+)~~/g, "<s>$1</s>");

  // Inline citations like [1], [1,2], [3-5] become superscript markers.
  // Only converted when not at the start of a line so reference lists ("[1] Author")
  // are left untouched (callers feed each line separately for that reason).
  out = out.replace(/(?<!^)\[(\d+(?:\s*[,-]\s*\d+)*)\]/g, (_match, expr: string) => {
    const ids = expandCitations(expr);
    if (ids.length === 0) return `<sup class="cite">${escapeHtml(expr)}</sup>`;
    const display = escapeHtml(expr.replace(/\s+/g, ""));
    return `<sup class="cite" data-cite="${ids.join(",")}">${display}</sup>`;
  });

  return out;
}

// ---------------------------------------------------------------------------
// Code tokenization (safe: input is escaped piece-by-piece after matching)
// ---------------------------------------------------------------------------

const JS_KEYWORDS = [
  "const", "let", "var", "function", "return", "if", "else", "for", "while",
  "do", "switch", "case", "break", "continue", "new", "class", "extends",
  "import", "export", "from", "default", "async", "await", "try", "catch",
  "finally", "throw", "typeof", "instanceof", "delete", "void", "this",
  "super", "null", "undefined", "true", "false",
];

const PY_KEYWORDS = [
  "def", "return", "if", "elif", "else", "for", "while", "in", "import",
  "from", "as", "class", "try", "except", "finally", "raise", "with",
  "lambda", "pass", "break", "continue", "yield", "global", "nonlocal",
  "assert", "del", "is", "not", "and", "or", "None", "True", "False", "self",
];

const BASH_KEYWORDS = [
  "if", "then", "else", "elif", "fi", "for", "while", "do", "done", "case",
  "esac", "function", "return", "local", "export", "set", "unset", "echo",
  "read", "test", "exit",
];

const SQL_KEYWORDS = [
  "SELECT", "FROM", "WHERE", "INSERT", "UPDATE", "DELETE", "CREATE", "TABLE",
  "JOIN", "ON", "GROUP", "BY", "ORDER", "LIMIT", "AS", "AND", "OR", "NOT",
  "NULL", "VALUES", "INTO", "SET", "PRIMARY", "KEY", "DISTINCT", "HAVING",
];

const CODE_KEYWORDS: Record<string, string[]> = {
  javascript: JS_KEYWORDS,
  typescript: JS_KEYWORDS,
  jsx: JS_KEYWORDS,
  tsx: JS_KEYWORDS,
  python: PY_KEYWORDS,
  bash: BASH_KEYWORDS,
  sql: SQL_KEYWORDS,
};

const CODE_ALIASES: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  node: "javascript",
  py: "python",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
};

function keywordListFor(lang: string): string[] | null {
  if (!lang) return null;
  const resolved = CODE_ALIASES[lang.toLowerCase()] ?? lang.toLowerCase();
  const list = CODE_KEYWORDS[resolved];
  return list && list.length > 0 ? list : null;
}

function tokenizeCode(code: string, lang: string): string {
  const keywords = keywordListFor(lang);
  if (!keywords) return escapeHtml(code);

  const patterns = [
    '"(?:\\\\.|[^"\\\\\\n])*"',
    "'(?:\\\\.|[^'\\\\\\n])*'",
    "`(?:\\\\.|[^`\\\\\\n])*`",
    "\\/\\/[^\\n]*",
    "\\/\\*[\\s\\S]*?\\*\\/",
    "\\b0[xX][\\da-fA-F]+\\b",
    "\\b\\d[\\d_]*(?:\\.[\\d_]+)?\\b",
    `\\b(?:${keywords
      .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|")})\\b`,
  ];

  const regex = new RegExp(patterns.join("|"), "g");
  let result = "";
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(code)) !== null) {
    if (match.index > lastIndex) {
      result += escapeHtml(code.slice(lastIndex, match.index));
    }
    const token = match[0];
    let className = "tok-kw";
    const first = token[0];
    if (first === '"' || first === "'" || first === "`") className = "tok-str";
    else if (token.startsWith("//") || token.startsWith("/*")) className = "tok-com";
    else if (/^\d/.test(token)) className = "tok-num";
    result += `<span class="${className}">${escapeHtml(token)}</span>`;
    lastIndex = match.index + token.length;
    if (token.length === 0) regex.lastIndex += 1;
  }

  if (lastIndex < code.length) result += escapeHtml(code.slice(lastIndex));
  return result;
}

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------

function isTableSeparator(line: string): boolean {
  if (!line.includes("|")) return false;
  const cells = line
    .replace(/^\s*\|/, "")
    .replace(/\|\s*$/, "")
    .split("|");
  if (cells.length === 0) return false;
  return cells.every((cell) => /^\s*:?-{1,}:?\s*$/.test(cell));
}

function parseTableRow(line: string): string[] {
  return line
    .replace(/^\s*\|/, "")
    .replace(/\|\s*$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isNumericCell(cell: string): boolean {
  return /^\s*-?\d[\d,.\s%\u2013-]*\s*$/.test(cell);
}

function isBlank(line: string): boolean {
  return line.trim() === "";
}

function isFence(line: string): boolean {
  return /^```\s*$/.test(line);
}

// ---------------------------------------------------------------------------
// Callout / pull-quote helpers
// ---------------------------------------------------------------------------

function calloutIcon(type: "key" | "limitation" | "note"): string {
  if (type === "limitation") {
    return `<svg class="callout-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2 1.5 13.5h13L8 2Z"/><path d="M8 6.6v3.2"/><path d="M8 11.2v.4"/></svg>`;
  }
  if (type === "note") {
    return `<svg class="callout-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M8 7.4v3.8"/><path d="M8 4.6v.4"/></svg>`;
  }
  return `<svg class="callout-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1a5.2 5.2 0 0 0-3.6 8.9c.6.6.9 1.2 1 1.9h5.2c.1-.7.4-1.3 1-1.9A5.2 5.2 0 0 0 8 1Z"/><path d="M6.6 12.6h2.8"/><path d="M7 13.9h2"/></svg>`;
}

function quoteIcon(): string {
  return `<svg class="pullquote-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 12.4c0-3.2 1.1-5.7 3.6-7.4l.8 1.2C5.7 7.6 5 8.9 4.9 10.3c.4-.2.9-.3 1.4-.2 1 .1 1.8.9 1.8 2 0 1.2-1.1 2.1-2.2 2.1-1.3 0-2.7-1.1-2.7-3.8Zm7 0c0-3.2 1.1-5.7 3.6-7.4l.8 1.2c-1.9.8-2.6 2.1-2.7 3.5.4-.2.9-.3 1.4-.2 1 .1 1.8.9 1.8 2 0 1.2-1.1 2.1-2.2 2.1-1.3 0-2.7-1.1-2.7-3.8Z"/></svg>`;
}

const CALLOUT_LABELS: Record<string, string> = {
  key: "Key Finding",
  limitation: "Limitation",
  note: "Note",
};

// ---------------------------------------------------------------------------
// Main renderer
// ---------------------------------------------------------------------------

export function markdownToHtml(markdown: string): string {
  if (!markdown) return "";

  const lines = markdown.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    const fenceMatch = line.match(/^```([A-Za-z0-9_.+-]*)\s*$/);
    if (fenceMatch) {
      const language = fenceMatch[1];
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !isFence(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      const languageLabel = escapeHtml(language || "code");
      const languageClass = language ? ` class="language-${languageLabel}"` : "";
      const body = tokenizeCode(codeLines.join("\n"), language);
      html.push(
        `<pre class="codeblock"><div class="code-lang">${languageLabel}</div><code${languageClass}>${body}</code></pre>`,
      );
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      html.push(`<h${level}>${inline(headingMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    if (/^(\s*)(-{3,}|\*{3,}|_{3,})(\s*)$/.test(line)) {
      html.push("<hr>");
      i++;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      const marker = quoteLines[0].match(/^\[\s*!([a-z]+)\s*\]\s*(.*)$/i);
      const type = marker ? marker[1].toLowerCase() : "";
      const restOfFirst = marker ? marker[2] : "";

      if (type === "key" || type === "limitation" || type === "note") {
        const body = markdownToHtml(
          [restOfFirst, ...quoteLines.slice(1)].filter((q) => q.trim() !== "").join("\n"),
        );
        html.push(
          `<blockquote class="callout callout-${type}"><div class="callout-head">${calloutIcon(type)}<span class="callout-label">${CALLOUT_LABELS[type]}</span></div><div class="callout-body">${body}</div></blockquote>`,
        );
      } else if (type === "quote") {
        const body = markdownToHtml(
          [restOfFirst, ...quoteLines.slice(1)].filter((q) => q.trim() !== "").join("\n"),
        );
        html.push(
          `<figure class="pullquote"><span class="pullquote-mark">${quoteIcon()}</span><blockquote>${body}</blockquote></figure>`,
        );
      } else {
        html.push(`<blockquote>${markdownToHtml(quoteLines.join("\n"))}</blockquote>`);
      }
      continue;
    }

    const unorderedMatch = line.match(/^\s*[-*+]\s+(.*)$/);
    if (unorderedMatch) {
      const items: string[] = [unorderedMatch[1]];
      i++;
      while (i < lines.length) {
        const itemMatch = lines[i].match(/^\s*[-*+]\s+(.*)$/);
        if (itemMatch) {
          items.push(itemMatch[1]);
          i++;
          continue;
        }
        if (isBlank(lines[i]) && lines[i + 1] && /^\s*[-*+]\s+/.test(lines[i + 1])) {
          i++;
          continue;
        }
        break;
      }
      html.push(`<ul>${items.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`);
      continue;
    }

    const orderedMatch = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    if (orderedMatch) {
      const items: string[] = [orderedMatch[2]];
      i++;
      while (i < lines.length) {
        const itemMatch = lines[i].match(/^\s*(\d+)[.)]\s+(.*)$/);
        if (itemMatch) {
          items.push(itemMatch[2]);
          i++;
          continue;
        }
        if (isBlank(lines[i]) && lines[i + 1] && /^\s*\d+[.)]\s+/.test(lines[i + 1])) {
          i++;
          continue;
        }
        break;
      }
      html.push(`<ol>${items.map((item) => `<li>${inline(item)}</li>`).join("")}</ol>`);
      continue;
    }

    if (line.includes("|") && lines[i + 1] && isTableSeparator(lines[i + 1])) {
      const headerCells = parseTableRow(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].includes("|") && !isBlank(lines[i])) {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      const numericCols = headerCells.map((_header, colIndex) =>
        rows.length > 0 && rows.every((row) => isNumericCell(row[colIndex] ?? "")),
      );
      const thead = `<thead><tr>${headerCells
        .map((cell, colIndex) => {
          const cls = numericCols[colIndex] ? ' class="num"' : "";
          return `<th${cls}>${inline(cell)}</th>`;
        })
        .join("")}</tr></thead>`;
      const tbody =
        rows.length > 0
          ? `<tbody>${rows
              .map(
                (row) =>
                  `<tr>${row
                    .map((cell, colIndex) => {
                      const cls = numericCols[colIndex] ? ' class="num"' : "";
                      return `<td${cls}>${inline(cell)}</td>`;
                    })
                    .join("")}</tr>`,
              )
              .join("")}</tbody>`
          : "";
      html.push(`<div class="table-scroll"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      !isBlank(lines[i]) &&
      !/^(#{1,4})\s/.test(lines[i]) &&
      !/^```/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i]) &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !/^(\s*)(-{3,}|\*{3,}|_{3,})(\s*)$/.test(lines[i]) &&
      !(lines[i].includes("|") && lines[i + 1] && isTableSeparator(lines[i + 1]))
    ) {
      paragraphLines.push(lines[i]);
      i++;
    }

    if (paragraphLines.length > 0) {
      html.push(`<p>${paragraphLines.map((lineText) => inline(lineText)).join("<br>")}</p>`);
      continue;
    }

    i++;
  }

  return html.join("\n");
}
