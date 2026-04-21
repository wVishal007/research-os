import type { Plugin, PluginContext, PluginResult } from "../types/schema";

interface OutputFormatterConfig {
  removeObjectLiterals: boolean;
  ensureJson: boolean;
  maxDepth: number;
  sanitizeKeys: boolean;
}

const DEFAULT_CONFIG: OutputFormatterConfig = {
  removeObjectLiterals: true,
  ensureJson: true,
  maxDepth: 10,
  sanitizeKeys: true,
};

function sanitizeValue(value: unknown, depth: number, config: OutputFormatterConfig): unknown {
  if (depth > config.maxDepth) {
    return "[max depth reached]";
  }

  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string") {
    let cleaned = value;

    if (config.removeObjectLiterals) {
      cleaned = cleaned.replace(/\[object Object\]/g, "{}");
      cleaned = cleaned.replace(/\[object Array\]/g, "[]");
    }

    if (config.sanitizeKeys) {
      cleaned = cleaned.replace(/undefined/g, "");
      cleaned = cleaned.replace(/null/g, "");
    }

    return cleaned.trim();
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => sanitizeValue(item, depth + 1, config))
      .filter((item) => item !== "" && item !== undefined);
  }

  if (typeof value === "object") {
    const sanitized: Record<string, unknown> = {};

    for (const [key, val] of Object.entries(value)) {
      if (val === undefined) continue;
      sanitized[key] = sanitizeValue(val, depth + 1, config);
    }

    return sanitized;
  }

  return String(value);
}

export async function outputFormatterPlugin(context: PluginContext): Promise<PluginResult> {
  try {
    const { output } = context;

    if (!output) {
      return { success: false, error: "No output to format" };
    }

    const config = DEFAULT_CONFIG;
    const formatted = sanitizeValue(output, 0, config);

    return {
      success: true,
      data: formatted,
      metadata: { formatted: true },
    };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Formatting failed" };
  }
}

export const outputFormatter: Plugin = {
  name: "output-formatter",
  execute: outputFormatterPlugin,
};
