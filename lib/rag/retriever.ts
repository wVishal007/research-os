import {
  generateEmbeddings,
  searchVectorStore,
  createVectorStore,
  calculateCosineSimilarity,
  type VectorStore,
  type Chunk,
} from "./embeddings";

export interface RetrievedDocument {
  content: string;
  score: number;
  source?: string;
  metadata: Record<string, unknown>;
}

export interface RetrievalResult {
  documents: RetrievedDocument[];
  query: string;
  topK: number;
}

export class MultiHopRetriever {
  private vectorStore: VectorStore | null = null;
  private hopCount: number = 2;

  async initialize(documents: string[]) {
    this.vectorStore = await createVectorStore(documents);
  }

  setHopCount(count: number) {
    this.hopCount = Math.max(1, Math.min(count, 5));
  }

  async retrieve(query: string, topK: number = 5): Promise<RetrievalResult> {
    if (!this.vectorStore) {
      return {
        documents: [],
        query,
        topK,
      };
    }

    const queryEmbedding = await generateEmbeddings(query);
    if (queryEmbedding.length === 0) {
      return {
        documents: [],
        query,
        topK,
      };
    }

    const results = this.multiHopRetrieve(queryEmbedding, topK);

    return {
      documents: results.map((doc) => ({
        content: doc.content,
        score: doc.score,
        source: doc.source,
        metadata: doc.metadata,
      })),
      query,
      topK,
    };
  }

  private multiHopRetrieve(
    queryEmbedding: number[],
    topK: number,
  ): RetrievedDocument[] {
    const allResults: RetrievedDocument[] = [];
    const seenContents = new Set<string>();

    let currentQueryEmbedding = queryEmbedding;

    for (let hop = 0; hop < this.hopCount; hop++) {
      if (!this.vectorStore) break;

      const retrievedChunks = searchVectorStore(
        this.vectorStore,
        currentQueryEmbedding,
        topK,
      );

      for (const chunk of retrievedChunks) {
        const content = chunk.text;
        if (!seenContents.has(content)) {
          seenContents.add(content);
          allResults.push({
            content,
            score: 1 - hop * 0.2,
            source: chunk.metadata.source,
            metadata: chunk.metadata,
          });
        }
      }

      if (retrievedChunks.length > 0 && retrievedChunks[0].embedding) {
        currentQueryEmbedding = retrievedChunks[0].embedding;
      }
    }

    return allResults.slice(0, topK);
  }
}

export class SimpleRetriever {
  private chunks: Chunk[] = [];

  async initialize(documents: string[], chunkSize: number = 1000) {
    const { chunkText, createVectorStore } = await import("./embeddings");
    this.chunks = documents.flatMap((doc) => chunkText(doc, chunkSize));

    const vectorStore = await createVectorStore(documents);
    this.chunks = vectorStore.chunks;
  }

  async retrieve(query: string, topK: number = 5): Promise<RetrievalResult> {
    const queryEmbedding = await generateEmbeddings(query);

    if (queryEmbedding.length === 0 || this.chunks.length === 0) {
      return { documents: [], query, topK };
    }

    const similarities = this.chunks.map((chunk) => ({
      chunk,
      similarity: chunk.embedding
        ? calculateCosineSimilarity(queryEmbedding, chunk.embedding)
        : 0,
    }));

    similarities.sort((a, b) => b.similarity - a.similarity);

    const documents: RetrievedDocument[] = similarities
      .slice(0, topK)
      .map((s) => ({
        content: s.chunk.text,
        score: s.similarity,
        source: s.chunk.metadata.source,
        metadata: s.chunk.metadata,
      }));

    return { documents, query, topK };
  }
}

export const defaultRetriever = new SimpleRetriever();
