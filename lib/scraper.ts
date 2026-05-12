import { parse, HTMLElement } from "node-html-parser";
import TurndownService from "turndown";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  emDelimiter: "*",
  bulletListMarker: "-",
  hr: "---",
});

export interface ScrapedHeading {
  level: number;
  text: string;
}

export interface ScrapedLink {
  text: string;
  href: string;
  isInternal: boolean;
}

export interface ScrapedImage {
  src: string;
  alt: string;
}

export interface ScrapedPage {
  url: string;
  title: string;
  metaDescription: string;
  headings: ScrapedHeading[];
  paragraphs: string[];
  links: ScrapedLink[];
  images: ScrapedImage[];
  textContent: string;
  markdown: string;
  wordCount: number;
  fetchTimeMs: number;
}

export interface ScrapeResult {
  success: boolean;
  data?: ScrapedPage;
  error?: string;
}

function removeTags(root: HTMLElement, selectors: string[]): void {
  for (const sel of selectors) {
    const elements = root.querySelectorAll(sel);
    for (const el of elements) {
      el.remove();
    }
  }
}

function getInnerHtml(el: HTMLElement): string {
  return el.innerHTML || "";
}

export async function scrapeUrl(url: string): Promise<ScrapeResult> {
  const startTime = Date.now();

  try {
    const parsed = new URL(url);
    if (!parsed.protocol.startsWith("http")) {
      return { success: false, error: "URL must start with http:// or https://" };
    }
  } catch {
    return { success: false, error: "Invalid URL format" };
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; ResearchOS-Scraper/1.0; +https://researchos.ai)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    const html = await response.text();
    const root = parse(html);

    removeTags(root, [
      "script", "style", "nav", "footer", "header",
      "iframe", "noscript", "svg", "form",
    ]);

    const titleTag = root.querySelector("title");
    const h1 = root.querySelector("h1");
    const title = titleTag?.textContent?.trim() || h1?.textContent?.trim() || "";

    const metaEl = root.querySelector('meta[name="description"]');
    const metaDescription = metaEl?.getAttribute("content") || "";

    const headings: ScrapedHeading[] = [];
    for (let level = 1; level <= 6; level++) {
      const els = root.querySelectorAll(`h${level}`);
      for (const el of els) {
        const text = el.textContent?.trim();
        if (text) headings.push({ level, text });
      }
    }

    const paragraphs: string[] = [];
    const pEls = root.querySelectorAll("p");
    for (const el of pEls) {
      const text = el.textContent?.trim();
      if (text) paragraphs.push(text);
    }

    const baseHostname = new URL(url).hostname;
    const links: ScrapedLink[] = [];
    const aEls = root.querySelectorAll("a[href]");
    for (const el of aEls) {
      const text = el.textContent?.trim();
      const href = el.getAttribute("href") || "";
      if (text && href && !href.startsWith("#") && !href.startsWith("javascript:")) {
        try {
          const resolved = new URL(href, url);
          links.push({
            text: text.slice(0, 200),
            href: resolved.href,
            isInternal: resolved.hostname === baseHostname,
          });
        } catch {
          // skip invalid URLs
        }
      }
    }

    const images: ScrapedImage[] = [];
    const imgEls = root.querySelectorAll("img[src]");
    for (const el of imgEls) {
      const src = el.getAttribute("src") || "";
      const alt = el.getAttribute("alt") || "";
      try {
        const resolved = new URL(src, url);
        images.push({ src: resolved.href, alt });
      } catch {
        // skip invalid image URLs
      }
    }

    const body = root.querySelector("body");
    const textContent = body?.textContent?.replace(/\s+/g, " ").trim() || "";
    const bodyHtml = getInnerHtml(body || root);
    const markdown = turndown.turndown(bodyHtml);

    const wordCount = textContent.split(/\s+/).filter(Boolean).length;
    const fetchTimeMs = Date.now() - startTime;

    return {
      success: true,
      data: {
        url,
        title,
        metaDescription,
        headings,
        paragraphs,
        links: links.slice(0, 100),
        images: images.slice(0, 50),
        textContent: textContent.slice(0, 100_000),
        markdown: markdown.slice(0, 100_000),
        wordCount,
        fetchTimeMs,
      },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return { success: false, error: `Scraping failed: ${message}` };
  }
}

export async function searchAndScrape(
  query: string,
  maxResults: number = 5,
): Promise<(ScrapeResult & { searchQuery: string })[]> {
  const { searchWeb } = await import("./websearch");
  const searchResponse = await searchWeb(query, maxResults);

  const results = await Promise.all(
    searchResponse.results.map(async (r) => {
      const scraped = await scrapeUrl(r.url);
      return { ...scraped, searchQuery: query };
    }),
  );

  return results;
}
