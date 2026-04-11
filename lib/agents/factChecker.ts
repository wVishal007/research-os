import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { createFastModel } from "../model";

let model: ReturnType<typeof createFastModel> | null = null;

function getModel() {
  if (!model) {
    model = createFastModel(0.3);
  }
  return model;
}

const factCheckPrompt =
  ChatPromptTemplate.fromTemplate(`You are an expert fact-checker and claim validator. Your role is to rigorously validate information against reliable sources.

Research Content to Validate:
{researchContent}

Query Context: {query}

Your task:
1. Identify all factual claims in the research
2. Verify claims against known facts and sources
3. Flag any claims that need additional verification
4. Rate the overall reliability of the content

For each claim found, provide:
- Claim text
- Verification status: VERIFIED | UNVERIFIED | DISPUTED | FALSE
- Confidence level: 0-100%
- Supporting/contradicting evidence

Return a JSON object:
{{
  "validatedClaims": [
    {{"claim": "...", "status": "VERIFIED|UNVERIFIED|DISPUTED|FALSE", "confidence": 85, "evidence": "..."}}
  ],
  "overallReliability": 0-100,
  "verificationNotes": "..."
}}`);
export interface FactCheckResult {
  validatedClaims: Array<{
    claim: string;
    status: "VERIFIED" | "UNVERIFIED" | "DISPUTED" | "FALSE";
    confidence: number;
    evidence: string;
  }>;
  overallReliability: number;
  verificationNotes: string;
}

export async function factCheckerAgent(
  researchContent: string,
  query: string,
): Promise<FactCheckResult> {
  try {
    const chatModel = getModel();
    const chain = factCheckPrompt.pipe(chatModel).pipe(new StringOutputParser());
    const result = await chain.invoke({ researchContent, query });

    try {
      const parsed = JSON.parse(result);
      return {
        validatedClaims: parsed.validatedClaims || [],
        overallReliability: parsed.overallReliability || 70,
        verificationNotes: parsed.verificationNotes || "",
      };
    } catch {
      const claims = extractClaims(researchContent);
      return {
        validatedClaims: claims.map((claim) => ({
          claim,
          status: "UNVERIFIED" as const,
          confidence: 70,
          evidence: "Claim extracted for review",
        })),
        overallReliability: 70,
        verificationNotes: result.slice(0, 500),
      };
    }
  } catch (error) {
    console.error("Fact checker error:", error);
    return {
      validatedClaims: [],
      overallReliability: 50,
      verificationNotes: "Fact checking failed due to error",
    };
  }
}

function extractClaims(text: string): string[] {
  const claimIndicators = [
    /([A-Z][^.!?]*is[^.!?]+)/g,
    /([A-Z][^.!?]*are[^.!?]+)/g,
    /([A-Z][^.!?]*will[^.!?]+)/g,
    /([A-Z][^.!?]*can[^.!?]+)/g,
  ];

  const claims: string[] = [];
  claimIndicators.forEach((pattern) => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const claim = match[1].trim();
      if (claim.length > 20 && claim.length < 300 && !claims.includes(claim)) {
        claims.push(claim);
      }
    }
  });

  return claims.slice(0, 10);
}