export function formatKeyFinding(finding: unknown): { text: string; evidence?: string; implication?: string } {
  if (typeof finding === 'string') {
    return { text: finding };
  }
  if (typeof finding === 'object' && finding !== null) {
    const obj = finding as Record<string, unknown>;
    return {
      text: String(obj.text || obj.content || obj.title || obj.summary || JSON.stringify(obj).slice(0, 200)),
      evidence: obj.evidence ? String(obj.evidence) : undefined,
      implication: obj.implication ? String(obj.implication) : undefined,
    };
  }
  return { text: "Data unavailable" };
}

export function formatReference(ref: unknown, index: number): { text: string; url?: string; year?: string; authors?: string } {
  if (typeof ref === 'string') {
    const urlMatch = ref.match(/(https?:\/\/[^\s]+)/);
    const yearMatch = ref.match(/\b(19|20)\d{2}\b/);
    return {
      text: ref,
      url: urlMatch?.[1],
      year: yearMatch?.[0],
    };
  }
  if (typeof ref === 'object' && ref !== null) {
    const obj = ref as Record<string, unknown>;
    return {
      text: String(obj.title || obj.name || obj.text || `Source ${index + 1}`),
      url: obj.url ? String(obj.url) : undefined,
      year: obj.year ? String(obj.year) : undefined,
      authors: obj.authors ? String(obj.authors) : undefined,
    };
  }
  return { text: `Source ${index + 1}` };
}

export function parseImplications(text: string): string[] {
  if (!text) return [];
  const lines = text.split(/[•\n·]/).filter(l => l.trim().length > 10);
  if (lines.length > 0) return lines.map(l => l.trim()).slice(0, 5);
  return text.split('. ').filter(l => l.trim().length > 20).slice(0, 5);
}

export function parseLimitations(text: string): string[] {
  if (!text) return [];
  return text.split(/[•\n·;]/).filter(l => l.trim().length > 10).slice(0, 5);
}

export function calculateCredibilityBadge(score: number): "HIGH" | "MEDIUM" | "LOW" {
  if (score >= 80) return "HIGH";
  if (score >= 50) return "MEDIUM";
  return "LOW";
}

export function getCredibilityColor(badge: "HIGH" | "MEDIUM" | "LOW"): string {
  switch (badge) {
    case "HIGH": return "text-green-500";
    case "MEDIUM": return "text-yellow-500";
    case "LOW": return "text-red-500";
  }
}

export function generateConfidenceExplanation(
  confidenceScore: number,
  sourceCount: number,
  reliability: number,
  consistency: number,
): string {
  const parts: string[] = [];
  
  if (sourceCount >= 10) {
    parts.push(`${sourceCount} unique sources analyzed`);
  } else if (sourceCount >= 5) {
    parts.push(`${sourceCount} sources reviewed`);
  } else {
    parts.push(`Limited source coverage (${sourceCount})`);
  }
  
  if (reliability >= 80) {
    parts.push("high fact-check reliability");
  } else if (reliability >= 50) {
    parts.push("moderate source credibility");
  } else {
    parts.push("some unverified claims");
  }
  
  if (consistency >= 80) {
    parts.push("high consensus among sources");
  } else if (consistency >= 50) {
    parts.push("mixed perspectives identified");
  } else {
    parts.push("conflicting viewpoints detected");
  }
  
  return `Based on: ${parts.join(", ")}. Overall confidence: ${confidenceScore}%`;
}

export function truncateText(text: string, maxLength: number = 500): string {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "...";
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}