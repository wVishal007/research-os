import type { Plugin, PluginContext, PluginResult, ValidationResult, ValidationError, ValidationWarning } from "../types/schema";

function validateStructure(output: unknown): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  if (!output || typeof output !== "object") {
    errors.push({ field: "output", message: "Output is not an object", severity: "error" });
    return { isValid: false, errors, warnings };
  }

  const o = output as Record<string, unknown>;

  if (!o.title || typeof o.title !== "string" || o.title.length === 0) {
    errors.push({ field: "title", message: "Title is required", severity: "error" });
  }

  if (!o.summary || typeof o.summary !== "string" || o.summary.length < 10) {
    errors.push({ field: "summary", message: "Summary must be at least 10 characters", severity: "error" });
  }

  if (!Array.isArray(o.sections) || o.sections.length === 0) {
    errors.push({ field: "sections", message: "At least one section is required", severity: "error" });
  } else {
    (o.sections as unknown[]).forEach((section, i) => {
      if (!section || typeof section !== "object") {
        errors.push({ field: `sections[${i}]`, message: "Section must be an object", severity: "error" });
      } else {
        const s = section as Record<string, unknown>;
        if (!s.heading || typeof s.heading !== "string") {
          errors.push({ field: `sections[${i}].heading`, message: "Section heading required", severity: "error" });
        }
        if (!s.content || typeof s.content !== "string") {
          errors.push({ field: `sections[${i}].content`, message: "Section content required", severity: "error" });
        }
      }
    });
  }

  if (JSON.stringify(o).includes("[object Object]")) {
    warnings.push({ field: "output", message: "Contains [object Object] literals", severity: "warning" });
  }

  if (JSON.stringify(o).includes("undefined")) {
    warnings.push({ field: "output", message: "Contains undefined values", severity: "warning" });
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

export async function validatePlugin(context: PluginContext): Promise<PluginResult<ValidationResult>> {
  try {
    const { output, query } = context;

    if (!output) {
      return { success: false, error: "No output to validate" };
    }

    const validation = validateStructure(output);

    if (!validation.isValid) {
      return {
        success: false,
        data: validation,
        error: `Validation failed: ${validation.errors.map(e => e.message).join(", ")}`,
      };
    }

    if (query && typeof output === "object") {
      const o = output as Record<string, unknown>;
      const title = String(o.title || "").toLowerCase();
      const queryLower = query.toLowerCase();
      const queryTerms = queryLower.split(/\s+/).filter(t => t.length > 3);
      
      const hasMatch = queryTerms.some(term => title.includes(term));
      if (!hasMatch && queryTerms.length > 0) {
        validation.warnings.push({
          field: "topic",
          message: "Output topic may not match query intent",
          severity: "warning",
        });
      }
    }

    return { success: true, data: validation };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Validation error" };
  }
}

export const validatorPlugin: Plugin = {
  name: "validator",
  execute: validatePlugin,
};
