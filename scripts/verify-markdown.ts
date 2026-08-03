/**
 * TEMP verification fixture for markdownToHtml.ts (deleted before finishing).
 * Run: npx.cmd tsc scripts/verify-markdown.ts lib/utils/markdownToHtml.ts
 *      --outDir <tmp> --module commonjs --target es2020 --esModuleInterop --strict --skipLibCheck
 *      node <tmp>/scripts/verify-markdown.js
 */

import { markdownToHtml } from "../lib/utils/markdownToHtml";

let passed = 0;
let failed = 0;

function check(name: string, actual: string, predicate: (html: string) => boolean) {
  if (predicate(actual)) {
    passed += 1;
    console.log(`PASS ${name}`);
  } else {
    failed += 1;
    console.error(`FAIL ${name}`);
    console.error("  got:", JSON.stringify(actual));
  }
}

function noInjection(html: string): boolean {
  return (
    !html.includes("<script") &&
    !html.includes('href="javascript:') &&
    !html.includes('href="vbscript:') &&
    !html.includes("<img")
  );
}

// 1. Script injection inside a callout
check("callout escapes script", markdownToHtml("> [!KEY] <script>alert(1)</script>"), (h) => {
  return (
    h.includes('class="callout callout-key"') &&
    h.includes("Key Finding") &&
    h.includes("&lt;script&gt;") &&
    noInjection(h)
  );
});

// 2. Script injection in a plain paragraph
check("paragraph escapes script", markdownToHtml("hello <script>alert(1)</script> world"), (h) => {
  return h.includes("&lt;script&gt;") && noInjection(h);
});

// 3. javascript: links are dropped (rendered as literal escaped text)
check("drops javascript links", markdownToHtml("[click](javascript:alert(1))"), (h) => {
  return !h.includes('href="javascript:') && !h.includes("<a") && noInjection(h);
});

// 4. vbscript images are dropped
check("drops vbscript images", markdownToHtml("![x](vbscript:msgbox)"), (h) => {
  return !h.includes("<img") && noInjection(h);
});

// 5. Code fence escapes + tokenizes
check("fence escapes code", markdownToHtml("```js\nconst s = '<script>';\n```"), (h) => {
  return (
    h.includes('class="codeblock"') &&
    h.includes('<div class="code-lang">js</div>') &&
    h.includes('class="tok-kw"') &&
    h.includes("&lt;script&gt;") &&
    noInjection(h)
  );
});

// 6. Table cell injection
check("table escapes cell", markdownToHtml("| a | b |\n| --- | --- |\n| x | <img onerror=1> |"), (h) => {
  return h.includes("<table>") && h.includes("&lt;img onerror=1&gt;") && noInjection(h);
});

// 7. Citations: expanded data-cite + compact display, reference line untouched,
//    ampersand expressions fall back to literal escaped text
const citeHtml = markdownToHtml(
  "Evidence shows this [1], and that [2, 3], plus ranges [4-6].\n\n[1] Author, 2024. A study.",
);
check("citations expand data-cite", citeHtml, (h) => {
  return (
    h.includes('data-cite="1"') &&
    h.includes('data-cite="2,3"') &&
    h.includes('data-cite="4,5,6"') &&
    h.includes('data-cite="2,3">2,3</sup>') &&
    !h.includes('<sup class="cite">[1]') &&
    noInjection(h)
  );
});

// 7b. Ampersand citation stays literal and escaped
check("ampersand citation literal", markdownToHtml("ref [1 & 3] kept"), (h) => {
  return h.includes("[1 &amp; 3]") && !h.includes('data-cite="1,3"');
});

// 8. Plain blockquote preserved
check("plain blockquote", markdownToHtml("> just a quote"), (h) => {
  return h.includes("<blockquote>") && !h.includes("callout") && !h.includes("pullquote");
});

// 9. <br> line joins
check("br line joins", markdownToHtml("line one\nline two"), (h) => {
  return h.includes("<p>line one<br>line two</p>");
});

// 10. Numeric columns
check("numeric columns", markdownToHtml("| Study | Time |\n| --- | --- |\n| A | 25% |\n| B | 1,200 |"), (h) => {
  return h.includes('<th class="num">') && h.includes('<td class="num">') && h.includes("table-scroll");
});

// 11. Pull quote
check("pull quote", markdownToHtml("> [!QUOTE] Standout sentence."), (h) => {
  return h.includes('<figure class="pullquote">') && h.includes("Standout sentence.");
});

// 12. Unknown marker falls back to plain blockquote
check("unknown marker fallback", markdownToHtml("> [!BOGUS] text"), (h) => {
  return h.includes("<blockquote>") && !h.includes("callout");
});

// 13. Callout with multi-line content + list
check("callout multi-line", markdownToHtml("> [!NOTE] First\n> Second\n> - item"), (h) => {
  return h.includes('class="callout callout-note"') && h.includes("<ul>") && h.includes("Second");
});

// 14. Limitation variant
check("limitation variant", markdownToHtml("> [!LIMITATION] gap"), (h) => {
  return h.includes('class="callout callout-limitation"') && h.includes("Limitation");
});

// 15. lang-less fence renders plain (no false highlighting, still escaped)
check("plain fence", markdownToHtml("```\nif x: pass\n```"), (h) => {
  return h.includes('<div class="code-lang">code</div>') && h.includes("if x: pass") && !h.includes("tok-kw");
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
