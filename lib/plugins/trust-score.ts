import { z } from "zod";
import type { Plugin, PluginContext, PluginResult, TrustScoreResult, TrustFactor, ReliabilityLevel } from "../types/schema";

const TrustFactorSchema = z.object({
  name: z.string(),
  score: z.number(),
  weight: z.number(),
  description: z.string(),
});

const TrustScoreResultSchema = z.object({
  trustScore: z.number().default(0),
  sourceReliability: z.number().default(0),
  sourceCount: z.number().default(0),
  contradictionCount: z.number().default(0),
  factors: z.array(TrustFactorSchema).default([]),
  reliability: z.enum(["low", "medium", "high"]).default("low"),
});

function calculateSourceCountScore(sources: unknown[]): TrustFactor {
  const count = sources.length;
  let score: number;

  if (count >= 10) {
    score = 100;
  } else if (count >= 5) {
    score = 70 + (count - 5) * 6;
  } else if (count >= 2) {
    score = 40 + (count - 2) * 10;
  } else {
    score = Math.min(count * 15, 35);
  }

  return {
    name: "Source Count",
    score,
    weight: 0.3,
    description: `Found ${count} sources (target: 10+)`,
  };
}

function calculateSourceReliabilityScore(sources: unknown[]): TrustFactor {
  if (!Array.isArray(sources) || sources.length === 0) {
    return {
      name: "Source Reliability",
      score: 0,
      weight: 0.4,
      description: "No sources available",
    };
  }

  const reliabilityScores = sources.map((s) => {
    const source = s as Record<string, unknown>;
    const url = String(source.url || "");
    
    const academicDomains = [".edu", ".gov", ".org", ".ac.uk", ".edu.au"];
    const highQualityDomains = ["arxiv", "nature", "science", "ieee", "acm"];
    
    let reliability = 50;

    for (const domain of academicDomains) {
      if (url.includes(domain)) {
        reliability = 90;
        break;
      }
    }

    if (reliability === 50) {
      for (const domain of highQualityDomains) {
        if (url.includes(domain)) {
          reliability = 85;
          break;
        }
      }
    }

    return reliability;
  });

  const avgReliability = reliabilityScores.reduce((a, b) => a + b, 0) / reliabilityScores.length;

  return {
    name: "Source Reliability",
    score: Math.round(avgReliability),
    weight: 0.4,
    description: `Average source quality: ${Math.round(avgReliability)}%`,
  };
}

function calculateConsistencyScore(contradictionResult: unknown): TrustFactor {
  let contradictions = 0;
  
  if (contradictionResult && typeof contradictionResult === "object") {
    const cr = contradictionResult as Record<string, unknown>;
    if (Array.isArray(cr.contradictions)) {
      contradictions = cr.contradictions.length;
    } else if (typeof cr.overallConsistency === "number") {
      contradictions = Math.floor((100 - cr.overallConsistency) / 10);
    }
  }

  const score = Math.max(0, 100 - contradictions * 10);

  return {
    name: "Consistency Score",
    score,
    weight: 0.2,
    description: `${contradictions} contradictions found`,
  };
}

function calculateCitationCoverage(sections: unknown[]): TrustFactor {
  if (!Array.isArray(sections) || sections.length === 0) {
    return {
      name: "Citation Coverage",
      score: 0,
      weight: 0.1,
      description: "No sections to analyze",
    };
  }

  let citedSections = 0;
  for (const section of sections) {
    if (section && typeof section === "object") {
      const s = section as Record<string, unknown>;
      const content = String(s.content || "");
      if (content.match(/\[\d+\]|\(\d+\)|[A-Z][a-z]+\s+\d{4}/)) {
        citedSections++;
      }
    }
  }

  const coverage = Math.round((citedSections / sections.length) * 100);

  return {
    name: "Citation Coverage",
    score: coverage,
    weight: 0.1,
    description: `${coverage}% of claims backed by citations`,
  };
}

function determineReliabilityLevel(score: number): ReliabilityLevel {
  if (score >= 75) return "high";
  if (score >= 50) return "medium";
  return "low";
}

export async function trustScorePlugin(context: PluginContext): Promise<PluginResult<TrustScoreResult>> {
  try {
    const { output } = context;

    if (!output || typeof output !== "object") {
      return { success: false, error: "No output to score" };
    }

    const o = output as Record<string, unknown>;
    const sources = (o.sources as unknown[]) || [];
    const sections = (o.sections as unknown[]) || [];
    const contradictionResult = o.contradictionResult;

    const sourceCountFactor = calculateSourceCountScore(sources);
    const sourceReliabilityFactor = calculateSourceReliabilityScore(sources);
    const consistencyFactor = calculateConsistencyScore(contradictionResult);
    const citationFactor = calculateCitationCoverage(sections);

    const factors = [sourceCountFactor, sourceReliabilityFactor, consistencyFactor, citationFactor];

    const trustScore = factors.reduce((total, factor) => {
      return total + factor.score * factor.weight;
    }, 0);

    const roundedScore = Math.round(trustScore);

    let contradictionCount = 0;
    if (contradictionResult && typeof contradictionResult === "object") {
      const cr = contradictionResult as Record<string, unknown>;
      if (Array.isArray(cr.contradictions)) {
        contradictionCount = cr.contradictions.length;
      }
    }

    const pluginOutput = {
      trustScore: roundedScore,
      sourceReliability: sourceReliabilityFactor.score,
      sourceCount: sources.length,
      contradictionCount,
      factors,
      reliability: determineReliabilityLevel(roundedScore),
    };
    const zodCheck = TrustScoreResultSchema.safeParse(pluginOutput);
    if (!zodCheck.success) {
      console.warn("[TrustScorePlugin] Zod validation failed:", zodCheck.error.issues.slice(0, 2).map(i => i.message).join(", "));
    }

    return { success: true, data: pluginOutput };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Trust score calculation failed" };
  }
}

export const trustScoreCalculationPlugin: Plugin = {
  name: "trust-score",
  execute: trustScorePlugin,
};
