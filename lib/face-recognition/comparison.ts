import type { FaceVerificationResult } from "./types";

const SIMILARITY_THRESHOLD = 0.55;

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) return 0;

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function verifyFaceMatch(
  liveDescriptor: number[],
  storedDescriptor: number[],
): FaceVerificationResult {
  const startTime = performance.now();

  const confidence = cosineSimilarity(liveDescriptor, storedDescriptor);

  return {
    match: confidence >= SIMILARITY_THRESHOLD,
    confidence: Math.round(confidence * 10000) / 10000,
    processingTimeMs: Math.round(performance.now() - startTime),
  };
}

export function euclideanDistance(a: number[], b: number[]): number {
  if (a.length !== b.length) return Infinity;

  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }

  return Math.sqrt(sum);
}
