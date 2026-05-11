"use client";

import TrustBreakdown from "./TrustBreakdown";
import { ResearchResult } from "@/lib/types/dashboard";

export interface TrustSectionProps {
  result: ResearchResult | null;
}

interface TrustFactor {
  name: string;
  score: number;
  weight: number;
  description: string;
}

export function TrustSection({ result }: TrustSectionProps) {
  if (!result) return null;

  const confidenceScore = result.confidenceScore || 0;
  const sourceReliability = result.sourceReliability || 0;
  const sourcesCount = result.sources?.length || 0;

  const trustScore = Math.round(confidenceScore * 0.6 + sourceReliability * 0.4);

  const factors: TrustFactor[] = [
    {
      name: "Confidence Score",
      score: Math.round(confidenceScore),
      weight: 0.4,
      description: "Overall research confidence",
    },
    {
      name: "Source Reliability",
      score: Math.round(sourceReliability),
      weight: 0.35,
      description: "Fact-checker reliability rating",
    },
    {
      name: "Source Count",
      score: Math.min(100, (sourcesCount / 20) * 100),
      weight: 0.25,
      description: `${sourcesCount} unique sources analyzed`,
    },
  ];

  const reliability =
    confidenceScore >= 75 ? "high" : confidenceScore >= 50 ? "medium" : "low";

  return (
    <TrustBreakdown
      trustScore={trustScore}
      factors={factors}
      reliability={reliability}
    />
  );
}
