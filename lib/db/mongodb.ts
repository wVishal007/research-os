import { MongoClient, Db, Collection } from 'mongodb';
import { config } from '../config';

const MONGODB_URI = config.mongodbUri;
const DB_NAME = config.dbName;

let client: MongoClient | null = null;
let db: Db | null = null;

const connectionOptions = {
  maxPoolSize: 10,
  minPoolSize: 2,
  socketTimeoutMS: 45000,
  serverSelectionTimeoutMS: 5000,
};

export async function connectToDatabase(): Promise<Db> {
  if (db) return db;

  try {
    client = new MongoClient(MONGODB_URI, connectionOptions);
    await client.connect();
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB');
    
    await createIndexes(db);
    return db;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

async function createIndexes(database: Db) {
  try {
    const researchCollection = database.collection('research_results');
    const queriesCollection = database.collection('saved_queries');
    
    await researchCollection.createIndex({ userId: 1, createdAt: -1 });
    await researchCollection.createIndex({ query: 1, depth: 1 });
    
    await queriesCollection.createIndex({ userId: 1, createdAt: -1 });
    
    console.log('Database indexes created');
  } catch (error) {
    console.error('Error creating indexes:', error);
  }
}

async function getClient(): Promise<MongoClient> {
  if (client) return client;
  client = new MongoClient(MONGODB_URI, connectionOptions);
  await client.connect();
  return client;
}

export default getClient;

export async function getCollection<T extends Document>(
  name: string,
): Promise<Collection<T>> {
  const database = await connectToDatabase();
  return database.collection<T>(name);
}

export interface Document {
  _id?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResearchDocument extends Document {
  userId?: string;
  id: string;
  query: string;
  depth: string;
  status: string;
  plannerOutput: {
    subQuestions: string[];
    searchTerms: string[];
  };
  researchResult: {
    findings: Array<{
      question: string;
      answer: string;
      sources: string[];
      confidence: number;
    }>;
    connections: string[];
    knowledgeGaps: string[];
    overallSummary: string;
  };
  factCheckResult: {
    validatedClaims: Array<{
      claim: string;
      status: string;
      confidence: number;
      evidence: string;
    }>;
    overallReliability: number;
    verificationNotes: string;
  };
  contradictionResult: {
    contradictions: Array<{
      statement1: string;
      statement2: string;
      severity: string;
      resolution: string;
    }>;
    overallConsistency: number;
  };
  synthesisResult: {
    title: string;
    executiveSummary: string;
    keyInsights: string[];
    sections: Array<{
      heading: string;
      content: string;
    }>;
    detailedAnalysis: string;
    implications: string;
    limitations: string;
    conclusion: string;
    references: string[];
    confidenceScore: number;
  };
  reportResult: {
    title: string;
    executiveSummary: string;
    introduction: string;
    keyFindings: string[];
    detailedAnalysis: string;
    implications: string;
    limitations: string;
    conclusion: string;
    references: string[];
    markdown: string;
  };
  dissertationResult?: {
    title: string;
    chapters: Array<{ number: number; title: string; content: string }>;
    references: string[];
    totalChapters: number;
    wordCount: number;
  };
  synopsisResult?: {
    title: string;
    introduction: string;
    objectives: string[];
    methodology: string;
    chapterPlan: Array<{ chapter: string; title: string; description: string }>;
    expectedOutcomes: string[];
    references: string[];
  };
  progressReports?: {
    reports: Array<{
      reportNumber: number;
      title: string;
      period: string;
      status: string;
      sections: Array<{ heading: string; content: string }>;
      completedTasks: string[];
      pendingTasks: string[];
      overallProgress: number;
    }>;
    totalProgress: number;
    currentPhase: string;
    estimatedCompletion: string;
  };
  confidenceScore: number;
  debateResult?: {
    forPosition: {
      arguments: Array<{ claim: string; evidence: string; sources: string[] }>;
      evidence: string;
      strongestPoint: string;
    };
    againstPosition: {
      arguments: Array<{ claim: string; evidence: string; sources: string[] }>;
      evidence: string;
      strongestPoint: string;
    };
    balancedConclusion: string;
    judgeAnalysis: {
      winner: "pro" | "con" | "tie";
      score: { pro: number; con: number };
      reasoning: string;
      keyInsights: string[];
    };
  };
  executionTime: number;
  graphData: {
    nodes: Array<{
      id: string;
      label: string;
      status: string;
      duration?: number;
    }>;
    edges: Array<{
      source: string;
      target: string;
    }>;
  };
}

export interface SavedQuery extends Document {
  userId?: string;
  id: string;
  query: string;
  title: string;
  preview: string;
  confidenceScore: number;
}

export interface CachedResearch extends Document {
  query: string;
  depth: string;
  result: {
    report: ResearchDocument['reportResult'] | null;
    dissertation: ResearchDocument['dissertationResult'] | null;
    synopsis: ResearchDocument['synopsisResult'] | null;
    progressReports: ResearchDocument['progressReports'] | null;
    confidenceScore: number;
    sources: string[];
    graphData: ResearchDocument['graphData'];
    executionTime: number;
  };
}

export async function saveResearchResult(
  result: Omit<ResearchDocument, '_id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const collection = await getCollection<ResearchDocument>('research_results');
  const document: Omit<ResearchDocument, '_id'> = {
    ...result,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const insertResult = await collection.insertOne(
    document as unknown as ResearchDocument,
  );
  return insertResult.insertedId.toString();
}

export async function getResearchResult(
  id: string,
): Promise<ResearchDocument | null> {
  try {
    const collection =
      await getCollection<ResearchDocument>('research_results');
    const { ObjectId } = await import('mongodb');
    return await collection.findOne({ _id: new ObjectId(id) } as any);
  } catch (error) {
    console.error('Error fetching research result:', error);
    return null;
  }
}

export async function getRecentResearch(
  userId?: string,
  limit: number = 10,
): Promise<ResearchDocument[]> {
  const collection = await getCollection<ResearchDocument>('research_results');
  const filter = userId ? { userId } : {};
  return collection.find(filter).sort({ createdAt: -1 }).limit(limit).toArray();
}

export async function saveQuery(
  userId: string,
  query: string,
  title: string,
  preview: string,
  confidenceScore: number,
): Promise<string> {
  const collection = await getCollection<SavedQuery>('saved_queries');
  const document: Omit<SavedQuery, '_id'> = {
    userId,
    id: Math.random().toString(36).substring(2, 15),
    query,
    title,
    preview,
    confidenceScore,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const insertResult = await collection.insertOne(
    document as unknown as SavedQuery,
  );
  return insertResult.insertedId.toString();
}

export async function getSavedQueries(userId?: string): Promise<SavedQuery[]> {
  const collection = await getCollection<SavedQuery>('saved_queries');
  const filter = userId ? { userId } : {};
  return collection.find(filter).sort({ createdAt: -1 }).toArray();
}

export async function deleteSavedQuery(id: string): Promise<boolean> {
  const collection = await getCollection<SavedQuery>('saved_queries');
  const result = await collection.deleteOne({ id } as { id: string });
  return result.deletedCount > 0;
}

export async function saveCachedResearch(
  query: string,
  depth: string,
  result: CachedResearch['result'],
): Promise<void> {
  const collection = await getCollection<CachedResearch>('cached_research');
  await collection.updateOne(
    { query, depth },
    {
      $set: {
        ...result,
        query,
        depth,
        updatedAt: new Date(),
      },
      $setOnInsert: {
        createdAt: new Date(),
      },
    },
    { upsert: true },
  );
}

export async function getCachedResearch(
  query: string,
  depth: string,
): Promise<CachedResearch['result'] | null> {
  try {
    const collection = await getCollection<CachedResearch>('cached_research');
    const cached = await collection.findOne({ query, depth });
    return cached?.result || null;
  } catch (error) {
    console.error('Error fetching cached research:', error);
    return null;
  }
}

export async function getAllCachedResearch(): Promise<CachedResearch[]> {
  const collection = await getCollection<CachedResearch>('cached_research');
  return collection.find({}).sort({ createdAt: -1 }).toArray();
}

export async function deleteCachedResearch(query: string): Promise<boolean> {
  const collection = await getCollection<CachedResearch>('cached_research');
  const result = await collection.deleteOne({ query });
  return result.deletedCount > 0;
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}