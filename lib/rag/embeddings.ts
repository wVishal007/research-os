import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { getGeminiApiKey } from "../config";

const BATCH_SIZE = 10;

let embeddings: GoogleGenerativeAIEmbeddings | null = null;

function getEmbeddings(): GoogleGenerativeAIEmbeddings | null {
  if (embeddings) return embeddings;
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    console.warn("GEMINI_API_KEY not set — embeddings disabled");
    return null;
  }
  try {
    embeddings = new GoogleGenerativeAIEmbeddings({
      apiKey,
      modelName: "gemini-embedding-001",
    });
    return embeddings;
  } catch (error) {
    console.error("Failed to initialize GoogleGenerativeAIEmbeddings:", error);
    return null;
  }
}

export interface Chunk {
  id: string;
  text: string;
  metadata: {
    source?: string;
    page?: number;
    chunkIndex: number;
  };
  embedding?: number[];
}

export async function generateEmbeddings(text: string): Promise<number[]> {
  const emb = getEmbeddings();
  if (!emb) return [];

  try {
    const embedding = await emb.embedQuery(text);
    return embedding;
  } catch (error) {
    console.error("Embedding generation error:", error);
    return [];
  }
}

export async function generateEmbeddingsBatch(
  texts: string[],
): Promise<number[][]> {
  if (texts.length === 0) return [];

  const emb = getEmbeddings();
  if (!emb) return texts.map(() => []);

  const results: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    try {
      const batchEmbeddings = await emb.embedDocuments(batch);
      results.push(...batchEmbeddings);
    } catch (error) {
      console.error(`Batch embedding error (batch ${Math.floor(i / BATCH_SIZE) + 1}):`, error);
      results.push(...batch.map(() => []));
    }
  }

  return results;
}

export function chunkText(
  text: string,
  chunkSize: number = 1000,
  overlap: number = 200,
): Chunk[] {
  const chunks: Chunk[] = [];
  const words = text.split(/\s+/);
  let currentChunk: string[] = [];
  let currentLength = 0;
  let chunkIndex = 0;

  for (const word of words) {
    currentChunk.push(word);
    currentLength += word.length + 1;

    if (currentLength >= chunkSize) {
      const chunkText = currentChunk.join(" ");
      chunks.push({
        id: `chunk_${chunkIndex}`,
        text: chunkText,
        metadata: {
          chunkIndex,
        },
      });

      const overlapWords = currentChunk
        .slice(-Math.floor(overlap / 5))
        .join(" ")
        .split(" ");
      currentChunk = overlapWords;
      currentLength = overlapWords.join(" ").length;
      chunkIndex++;
    }
  }

  if (currentChunk.length > 0) {
    chunks.push({
      id: `chunk_${chunkIndex}`,
      text: currentChunk.join(" "),
      metadata: {
        chunkIndex,
      },
    });
  }

  return chunks;
}

export function calculateCosineSimilarity(a: number[], b: number[]): number {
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

export interface VectorStore {
  chunks: Chunk[];
  embeddings: number[][];
}

export async function createVectorStore(texts: string[]): Promise<VectorStore> {
  const chunks = texts.flatMap((text) => chunkText(text));
  const embeddings = await generateEmbeddingsBatch(chunks.map((c) => c.text));

  chunks.forEach((chunk, i) => {
    chunk.embedding = embeddings[i];
  });

  return { chunks, embeddings };
}

export function searchVectorStore(
  store: VectorStore,
  queryEmbedding: number[],
  topK: number = 5,
): Chunk[] {
  const similarities = store.chunks.map((chunk, index) => ({
    chunk,
    similarity: chunk.embedding
      ? calculateCosineSimilarity(queryEmbedding, chunk.embedding)
      : 0,
    index,
  }));

  similarities.sort((a, b) => b.similarity - a.similarity);

  return similarities.slice(0, topK).map((s) => s.chunk);
}