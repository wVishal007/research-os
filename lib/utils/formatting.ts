export function formatAnyToString(value: unknown, maxLength = 500): string {
  if (value === null || value === undefined) return "Data unavailable";
  if (typeof value === 'string') return value.slice(0, maxLength);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  
  if (Array.isArray(value)) {
    return value.map(item => formatAnyToString(item, maxLength)).join(' ');
  }
  
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const text = obj.text || obj.content || obj.title || obj.summary || obj.description || obj.name;
    if (text) return String(text).slice(0, maxLength);
    
    const keys = Object.keys(obj).slice(0, 5);
    const parts = keys.map(k => formatAnyToString(obj[k], maxLength / keys.length));
    return parts.join(' | ').slice(0, maxLength);
  }
  
  return String(value).slice(0, maxLength);
}

export function safeRender(value: unknown): string {
  try {
    if (value === null || value === undefined) return "Data unavailable";
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    
    if (Array.isArray(value)) {
      return value.map(item => safeRender(item)).join('\n');
    }
    
    if (typeof value === 'object') {
      const obj = value as Record<string, unknown>;
      const text = obj.text || obj.content || obj.title || obj.summary || obj.description || obj.name;
      if (text) return String(text);
      const desc = obj.description || obj.detailedAnalysis || obj.detailed_analysis;
      if (desc) return String(desc);
      const imp = obj.implications || obj.implications_section;
      if (imp) return String(imp);
      return JSON.stringify(value, null, 2);
    }
    
    return String(value);
  } catch {
    return "Data unavailable";
  }
}

export function getCredibilityBadge(score: number) {
  if (score >= 80) return { label: "HIGH", color: "bg-green-500/20 text-green-400" };
  if (score >= 50) return { label: "MEDIUM", color: "bg-yellow-500/20 text-yellow-400" };
  return { label: "LOW", color: "bg-red-500/20 text-red-400" };
}

export function getConfidenceExplanation(confidenceScore: number, sourceCount: number): string {
  const parts: string[] = [];
  
  if (sourceCount >= 10) parts.push(`${sourceCount} unique sources analyzed`);
  else if (sourceCount >= 5) parts.push(`${sourceCount} sources reviewed`);
  else parts.push(`Limited coverage (${sourceCount} sources)`);
  
  if (confidenceScore >= 80) parts.push("high confidence");
  else if (confidenceScore >= 60) parts.push("moderate confidence");
  else parts.push("lower confidence");
  
  return `Based on: ${parts.join(", ")}`;
}

export function formatTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ${seconds % 60}s`;
}

export function truncate(str: string, length = 100): string {
  return str.length > length ? str.slice(0, length) + '...' : str;
}
