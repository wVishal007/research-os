import { MongoClient, Db, Collection } from "mongodb";
import { config } from "../config";

const MONGODB_URI = config.mongodbUri;
const DB_NAME = config.dbName;

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectToDatabase(): Promise<Db> {
  if (db) return db;

  try {
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db(DB_NAME);
    console.log("Connected to MongoDB");
    return db;
  } catch (error) {
    console.error("MongoDB connection error:", error);
    throw error;
  }
}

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
  confidenceScore: number;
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
  id: string;
  query: string;
  title: string;
  preview: string;
  confidenceScore: number;
  createdAt: Date;
}

export async function saveResearchResult(
  result: Omit<ResearchDocument, "_id" | "createdAt" | "updatedAt">,
): Promise<string> {
  const collection = await getCollection<ResearchDocument>("research_results");

  const document: Omit<ResearchDocument, "_id"> = {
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
      await getCollection<ResearchDocument>("research_results");
    const { ObjectId } = await import("mongodb");
    return await collection.findOne({ _id: new ObjectId(id) } as any);
  } catch (error) {
    console.error("Error fetching research result:", error);
    return null;
  }
}

export async function getRecentResearch(
  limit: number = 10,
): Promise<ResearchDocument[]> {
  const collection = await getCollection<ResearchDocument>("research_results");
  return collection.find({}).sort({ createdAt: -1 }).limit(limit).toArray();
}

export async function saveQuery(
  query: string,
  title: string,
  preview: string,
  confidenceScore: number,
): Promise<string> {
  const collection = await getCollection<SavedQuery>("saved_queries");

  const document: Omit<SavedQuery, "_id"> = {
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

export async function getSavedQueries(): Promise<SavedQuery[]> {
  const collection = await getCollection<SavedQuery>("saved_queries");
  return collection.find({}).sort({ createdAt: -1 }).toArray();
}

export async function deleteSavedQuery(id: string): Promise<boolean> {
  const collection = await getCollection<SavedQuery>("saved_queries");
  const result = await collection.deleteOne({ id } as FilterQuery);
  return result.deletedCount > 0;
}

type FilterQuery = { id: string };

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
