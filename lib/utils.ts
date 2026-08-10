import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function validateAndCleanOutput(obj: Record<string, unknown>, preserveNulls = false): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    if (value === null || value === undefined) {
      cleaned[key] = preserveNulls ? null : "";
      continue;
    }
    
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed.length === 0) {
        cleaned[key] = "";
        continue;
      }
      cleaned[key] = removeDuplicateSentences(trimmed);
      continue;
    }
    
    if (Array.isArray(value)) {
      if (value.length === 0) {
        cleaned[key] = [];
        continue;
      }
      if (typeof value[0] === "string") {
        cleaned[key] = value.map((v: string) => removeDuplicateSentences(v.trim())).filter(Boolean);
      } else {
        cleaned[key] = value.map((v: unknown) => 
          typeof v === "object" && v !== null ? validateAndCleanOutput(v as Record<string, unknown>, preserveNulls) : v
        );
      }
      continue;
    }
    
    if (typeof value === "object") {
      cleaned[key] = validateAndCleanOutput(value as Record<string, unknown>, preserveNulls);
      continue;
    }
    
    cleaned[key] = value;
  }
  
  return cleaned;
}

function removeDuplicateSentences(text: string): string {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const seen = new Set<string>();
  const unique: string[] = [];
  
  for (const sentence of sentences) {
    const normalized = sentence.toLowerCase().trim().slice(0, 50);
    if (!seen.has(normalized)) {
      seen.add(normalized);
      unique.push(sentence);
    }
  }
  
  return unique.join(" ");
}
