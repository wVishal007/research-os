import fs from "fs";
import path from "path";

export interface FeedbackEntry {
  query: string;
  topic: string;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  sourcesCount: number;
  success: boolean;
  failures: string[];
  correctionsMade: number;
  timestamp: string;
}

export interface FeedbackMemory {
  entries: FeedbackEntry[];
  lastUpdated: string;
}

const MEMORY_FILE = path.join(process.cwd(), "data", "feedback-memory.json");

function ensureDataDir(): void {
  const dir = path.dirname(MEMORY_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadMemory(): FeedbackMemory {
  try {
    if (fs.existsSync(MEMORY_FILE)) {
      const data = fs.readFileSync(MEMORY_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.warn("[FeedbackMemory] Failed to load:", error);
  }
  return { entries: [], lastUpdated: new Date().toISOString() };
}

function saveMemory(memory: FeedbackMemory): void {
  try {
    ensureDataDir();
    fs.writeFileSync(MEMORY_FILE, JSON.stringify(memory, null, 2));
  } catch (error) {
    console.error("[FeedbackMemory] Failed to save:", error);
  }
}

export function recordFeedback(
  query: string,
  topic: string,
  scores: {
    trustScore: number;
    plagiarismScore: number;
    sourceReliability: number;
    contradictionCount: number;
    sourcesCount: number;
  },
  success: boolean,
  failures: string[] = [],
  correctionsMade: number = 0
): void {
  const memory = loadMemory();
  
  const entry: FeedbackEntry = {
    query: query.slice(0, 200),
    topic: topic.slice(0, 100),
    trustScore: scores.trustScore,
    plagiarismScore: scores.plagiarismScore,
    sourceReliability: scores.sourceReliability,
    contradictionCount: scores.contradictionCount,
    sourcesCount: scores.sourcesCount,
    success,
    failures,
    correctionsMade,
    timestamp: new Date().toISOString(),
  };

  memory.entries.push(entry);
  
  if (memory.entries.length > 1000) {
    memory.entries = memory.entries.slice(-1000);
  }
  
  memory.lastUpdated = new Date().toISOString();
  saveMemory(memory);
  
  console.log("[FeedbackMemory] Recorded:", {
    query: entry.query.slice(0, 50),
    trustScore: entry.trustScore,
    success: entry.success,
  });
}

export function getImprovements(): {
  avgTrustScore: number;
  avgPlagiarismScore: number;
  commonFailures: string[];
  avgCorrections: number;
} {
  const memory = loadMemory();
  
  if (memory.entries.length === 0) {
    return {
      avgTrustScore: 0,
      avgPlagiarismScore: 0,
      commonFailures: [],
      avgCorrections: 0,
    };
  }

  const recentEntries = memory.entries.slice(-100);
  
  const totalTrust = recentEntries.reduce((sum, e) => sum + e.trustScore, 0);
  const totalPlagiarism = recentEntries.reduce((sum, e) => sum + e.plagiarismScore, 0);
  const totalCorrections = recentEntries.reduce((sum, e) => sum + e.correctionsMade, 0);

  const failureCounts = new Map<string, number>();
  for (const entry of recentEntries) {
    for (const failure of entry.failures) {
      failureCounts.set(failure, (failureCounts.get(failure) || 0) + 1);
    }
  }

  const commonFailures = Array.from(failureCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([failure]) => failure);

  return {
    avgTrustScore: Math.round(totalTrust / recentEntries.length),
    avgPlagiarismScore: Math.round(totalPlagiarism / recentEntries.length),
    commonFailures,
    avgCorrections: Math.round((totalCorrections / recentEntries.length) * 10) / 10,
  };
}

export function getPromptsAdjustment(): {
  extraSources: boolean;
  moreValidation: boolean;
  stricterChecks: boolean;
} {
  const improvements = getImprovements();
  
  return {
    extraSources: improvements.avgTrustScore < 70,
    moreValidation: improvements.commonFailures.includes("validation"),
    stricterChecks: improvements.avgPlagiarismScore > 40,
  };
}