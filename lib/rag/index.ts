import { createVectorStore, generateEmbeddings, searchVectorStore } from "./embeddings";
import { SimpleRetriever, RetrievalResult } from "./retriever";
import type { VectorStore } from "./embeddings";

interface RagContext {
  sources: string[];
  query: string;
  retrievedContext: string[];
  topK: number;
}

interface RagConfig {
  enabled: boolean;
  chunkSize: number;
  overlap: number;
  topK: number;
}

const DEFAULT_CONFIG: RagConfig = {
  enabled: true,
  chunkSize: 1000,
  overlap: 200,
  topK: 5,
};

class RagContextManager {
  private vectorStore: VectorStore | null = null;
  private config: RagConfig;
  private retriever: SimpleRetriever;

  constructor(config: RagConfig = DEFAULT_CONFIG) {
    this.config = config;
    this.retriever = new SimpleRetriever();
  }

  async initializeWithSources(sources: string[], content: string): Promise<void> {
    if (!this.config.enabled || sources.length === 0) {
      return;
    }

    try {
      const allContent = [content, ...sources.filter(s => typeof s === 'string')];
      this.vectorStore = await createVectorStore(allContent);
      await this.retriever.initialize(allContent, this.config.chunkSize);
    } catch (error) {
      console.error("[RAG] Failed to initialize vector store:", error);
    }
  }

  async retrieveContext(query: string): Promise<RetrievalResult> {
    if (!this.config.enabled) {
      return { documents: [], query, topK: this.config.topK };
    }

    try {
      return await this.retriever.retrieve(query, this.config.topK);
    } catch (error) {
      console.error("[RAG] Retrieval error:", error);
      return { documents: [], query, topK: this.config.topK };
    }
  }

  async enhanceResearch(
    query: string,
    currentContent: string,
    sources: string[]
  ): Promise<{ enhancedQuery: string; context: string[] }> {
    if (!this.config.enabled) {
      return { enhancedQuery: query, context: [] };
    }

    if (!this.vectorStore && sources.length > 0) {
      await this.initializeWithSources(sources, currentContent);
    }

    if (!this.vectorStore) {
      return { enhancedQuery: query, context: [] };
    }

    try {
      const queryEmbedding = await generateEmbeddings(query);
      
      if (queryEmbedding.length === 0) {
        return { enhancedQuery: query, context: [] };
      }

      const results = searchVectorStore(
        this.vectorStore,
        queryEmbedding,
        this.config.topK
      );

      const context = results
        .filter(r => r.text.length > 50)
        .map(r => r.text.slice(0, 500));

      return {
        enhancedQuery: context.length > 0 
          ? `${query}\n\nRelated context:\n${context.join("\n\n")}`
          : query,
        context
      };
    } catch (error) {
      console.error("[RAG] Enhancement error:", error);
      return { enhancedQuery: query, context: [] };
    }
  }

  getConfig(): RagConfig {
    return { ...this.config };
  }

  setConfig(config: Partial<RagConfig>): void {
    this.config = { ...this.config, ...config };
  }

  clear(): void {
    this.vectorStore = null;
  }
}

export const ragContextManager = new RagContextManager();

export function formatRagContext(context: RetrievalResult): string {
  if (context.documents.length === 0) {
    return "";
  }

  return context.documents
    .slice(0, 5)
    .map((doc, i) => `[Context ${i + 1}]: ${doc.content.slice(0, 300)}`)
    .join("\n\n");
}

export async function getRagContextForSynthesis(
  query: string,
  synthesisContent: string
): Promise<string> {
  const result = await ragContextManager.retrieveContext(query);
  return formatRagContext(result);
}

export type { RagConfig, RagContext, RetrievalResult };