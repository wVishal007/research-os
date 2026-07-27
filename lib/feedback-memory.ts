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

const MAX_ENTRIES = 1000;
const MAX_RECENT = 100;
const MAX_FAILURES = 5;

let memory: FeedbackMemory = {
  entries: [],
  lastUpdated: new Date().toISOString(),
};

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

  if (memory.entries.length > MAX_ENTRIES) {
    memory.entries = memory.entries.slice(-MAX_ENTRIES);
  }

  memory.lastUpdated = new Date().toISOString();
}

export function getImprovements(): {
  avgTrustScore: number;
  avgPlagiarismScore: number;
  commonFailures: string[];
  avgCorrections: number;
} {
  if (memory.entries.length === 0) {
    return {
      avgTrustScore: 0,
      avgPlagiarismScore: 0,
      commonFailures: [],
      avgCorrections: 0,
    };
  }

  const recentEntries = memory.entries.slice(-MAX_RECENT);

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
    .slice(0, MAX_FAILURES)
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
