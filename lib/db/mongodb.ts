/**
 * MongoDB Database Layer
 * 
 * This file handles all database connections and operations.
 * Simplified for MERN developers - no complex generics!
 * 
 * Key changes:
 * - Removed generic <T> typeParameter from getCollection
 * - Simplified the deep ResearchDocument interface
 * - Made functions more explicit and readable
 */

import { MongoClient, Db, Collection } from 'mongodb';
import { config } from '../config';

// Get connection settings from config
const MONGODB_URI = config.mongodbUri;
const DB_NAME = config.dbName;

// Keep client and db in memory ( singleton pattern )
let client: MongoClient | null = null;
let db: Db | null = null;

// Connection settings - these help with connection pooling
const connectionOptions = {
  maxPoolSize: 10,
  minPoolSize: 2,
  socketTimeoutMS: 45000,
  serverSelectionTimeoutMS: 5000,
};

/**
 * Connect to MongoDB
 * Returns the database connection. Reuses existing connection if available.
 */
export async function connectToDatabase(): Promise<Db> {
  // If already connected, return existing connection
  if (db) return db;

  try {
    client = new MongoClient(MONGODB_URI, connectionOptions);
    await client.connect();
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB');
    
    // Create indexes to make queries faster
    await createIndexes(db);
    return db;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

/**
 * Create database indexes
 * Indexes help speed up queries - like a book table of contents
 */
async function createIndexes(database: Db) {
  try {
    const researchCollection = database.collection('research_results');
    const queriesCollection = database.collection('saved_queries');
    
    // Index for finding user's research history
    await researchCollection.createIndex({ userId: 1, createdAt: -1 });
    // Index for searching by query text
    await researchCollection.createIndex({ query: 1, depth: 1 });
    // Index for user's saved queries
    await queriesCollection.createIndex({ userId: 1, createdAt: -1 });
    
    console.log('Database indexes created');
  } catch (error) {
    console.error('Error creating indexes:', error);
  }
}

/**
 * Get a collection by name
 * 
 * Simple version - just pass the collection name as a string!
 * No generic types needed for basic operations.
 */
export async function getCollection(name: string): Promise<Collection> {
  const database = await connectToDatabase();
  return database.collection(name);
}

/**
 * Get MongoDB client
 * This is used by NextAuth for the adapter
 * Returns the client promise for auth
 */
async function getClient(): Promise<MongoClient> {
  if (client) return client;
  client = new MongoClient(MONGODB_URI, connectionOptions);
  await client.connect();
  return client;
}

// Export default for backward compatibility (NextAuth adapter needs this)
// This is what NextAuth expects
const clientPromise = getClient();
export default clientPromise;

/**
 * Base interface for all documents
 * Every document in our DB has these fields
 */
interface BaseDocument {
  _id?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Research Result - simplified structure
 * This stores the complete research output
 */
interface ResearchDocument extends BaseDocument {
  userId?: string;
  id: string;
  query: string;
  depth: string;
  status: string;
  
  // Planner output - the questions we planned to research
  plannerOutput: {
    subQuestions: string[];
    searchTerms: string[];
  };
  
  // Research findings from web search
  researchResult: {
    findings: any[];
    connections: string[];
    knowledgeGaps: string[];
    overallSummary: string;
  };
  
  // Fact checking results
  factCheckResult: {
    validatedClaims: any[];
    overallReliability: number;
    verificationNotes: string;
  };
  
  // Contradiction analysis
  contradictionResult: {
    contradictions: any[];
    overallConsistency: number;
  };
  
  // Synthesis results (combined findings)
  synthesisResult: {
    title: string;
    executiveSummary: string;
    keyInsights: string[];
    sections: any[];
    detailedAnalysis: string;
    implications: string;
    limitations: string;
    conclusion: string;
    references: string[];
    confidenceScore: number;
  };
  
  // Final report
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
  
  // Optional: full dissertation
  dissertationResult?: any;
  
  // Optional: synopsis
  synopsisResult?: any;
  
  // Optional: progress reports
  progressReports?: any;
  
  // Confidence score (0-100)
  confidenceScore: number;
  
  // Debate analysis
  debateResult?: any;
  
  // How long it took to generate (ms)
  executionTime: number;
  
  // Graph data for visualization
  graphData: any;
}

/**
 * Saved Query - for user's saved searches
 */
interface SavedQuery extends BaseDocument {
  userId?: string;
  id: string;
  query: string;
  title: string;
  preview: string;
  confidenceScore: number;
}

/**
 * Cached Research - for caching results
 */
interface CachedResearch extends BaseDocument {
  query: string;
  depth: string;
  result: any;
}

// ============================================
// CRUD Operations (Simple versions)
// ============================================

/**
 * Save a research result to database
 * Returns the ID of the inserted document
 */
export async function saveResearchResult(result: any): Promise<string> {
  const collection = await getCollection('research_results');
  
  // Add timestamps
  const document = {
    ...result,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const insertResult = await collection.insertOne(document);
  return insertResult.insertedId.toString();
}

/**
 * Get a research result by ID
 */
export async function getResearchResult(id: string): Promise<any | null> {
  try {
    const collection = await getCollection('research_results');
    const { ObjectId } = await import('mongodb');
    return await collection.findOne({ _id: new ObjectId(id) });
  } catch (error) {
    console.error('Error fetching research result:', error);
    return null;
  }
}

/**
 * Get recent research results
 * Optionally filter by userId
 */
export async function getRecentResearch(userId?: string, limit: number = 10): Promise<any[]> {
  const collection = await getCollection('research_results');
  const filter = userId ? { userId } : {};
  return collection.find(filter).sort({ createdAt: -1 }).limit(limit).toArray();
}

/**
 * Save a query that user wants to reuse
 */
export async function saveQuery(
  userId: string,
  query: string,
  title: string,
  preview: string,
  confidenceScore: number,
): Promise<string> {
  const collection = await getCollection('saved_queries');
  
  const document = {
    userId,
    id: Math.random().toString(36).substring(2, 15),
    query,
    title,
    preview,
    confidenceScore,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const insertResult = await collection.insertOne(document);
  return insertResult.insertedId.toString();
}

/**
 * Get all saved queries for a user
 */
export async function getSavedQueries(userId?: string): Promise<any[]> {
  const collection = await getCollection('saved_queries');
  const filter = userId ? { userId } : {};
  return collection.find(filter).sort({ createdAt: -1 }).toArray();
}

/**
 * Delete a saved query
 */
export async function deleteSavedQuery(id: string): Promise<boolean> {
  const collection = await getCollection('saved_queries');
  const result = await collection.deleteOne({ id });
  return result.deletedCount > 0;
}

/**
 * Save research to cache (for quick lookup)
 * Uses upsert - inserts or updates
 */
export async function saveCachedResearch(
  query: string,
  depth: string,
  result: any,
): Promise<void> {
  const collection = await getCollection('cached_research');
  await collection.updateOne(
    { query, depth },
    {
      $set: {
        result,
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

/**
 * Get cached research if available
 */
export async function getCachedResearch(
  query: string,
  depth: string,
): Promise<any | null> {
  try {
    const collection = await getCollection('cached_research');
    const cached = await collection.findOne({ query, depth });
    return cached?.result || null;
  } catch (error) {
    console.error('Error fetching cached research:', error);
    return null;
  }
}

/**
 * Get all cached research
 */
export async function getAllCachedResearch(): Promise<any[]> {
  const collection = await getCollection('cached_research');
  return collection.find({}).sort({ createdAt: -1 }).toArray();
}

/**
 * Delete cached research
 */
export async function deleteCachedResearch(query: string): Promise<boolean> {
  const collection = await getCollection('cached_research');
  const result = await collection.deleteOne({ query });
  return result.deletedCount > 0;
}

/**
 * Close database connection
 * Call this when shutting down the app
 */
export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}

// Export interfaces for backward compatibility
export type { ResearchDocument, SavedQuery, CachedResearch };