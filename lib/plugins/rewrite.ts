import type { Plugin, PluginContext, PluginResult } from "../types/schema";

function detectProblematicPatterns(text: string): string[] {
  const issues: string[] = [];
  
  const patterns = [
    { regex: /\[object Object\]/g, message: "Contains [object Object]" },
    { regex: /\[object Array\]/g, message: "Contains [object Array]" },
    { regex: /undefined/g, message: "Contains undefined" },
    { regex: /null,/g, message: "Contains null" },
  ];

  for (const pattern of patterns) {
    if (pattern.regex.test(text)) {
      issues.push(pattern.message);
    }
  }

  return issues;
}

function rewriteTextContent(content: string): string {
  let rewritten = content;

  rewritten = rewritten.replace(/\[object Object\]/g, "{}");
  rewritten = rewritten.replace(/\[object Array\]/g, "[]");
  rewritten = rewritten.replace(/undefined/g, "");
  rewritten = rewritten.replace(/null/g, "");

  rewritten = rewritten.replace(/\b(\w+)\s+\1\b/gi, "$1");

  const sentences = rewritten.split(/(?<=[.!?])\s+/);
  if (sentences.length > 1) {
    const unique = [...new Set(sentences)];
    rewritten = unique.join(" ");
  }

  return rewritten.trim();
}

export async function rewritePlugin(context: PluginContext): Promise<PluginResult> {
  try {
    const { output, metadata } = context;

    if (!output || typeof output !== "object") {
      return { success: false, error: "No output to rewrite" };
    }

    const o = output as Record<string, unknown>;
    const issues = detectProblematicPatterns(JSON.stringify(o));

    if (issues.length === 0) {
      return {
        success: true,
        data: o,
        metadata: { issues: [], rewritten: false },
      };
    }

    const rewritten: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(o)) {
      if (typeof value === "string") {
        rewritten[key] = rewriteTextContent(value);
      } else if (Array.isArray(value)) {
        rewritten[key] = value.map((item) =>
          typeof item === "string" ? rewriteTextContent(item) : item
        );
      } else {
        rewritten[key] = value;
      }
    }

    return {
      success: true,
      data: rewritten,
      metadata: { issues, rewritten: true },
    };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Rewrite failed" };
  }
}

export const rewriteContentPlugin: Plugin = {
  name: "rewrite",
  execute: rewritePlugin,
};