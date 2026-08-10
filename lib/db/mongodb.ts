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
    // Reuse client if getClient already created one
    if (!client) {
      client = new MongoClient(MONGODB_URI, connectionOptions);
      await client.connect();
    }
    db = client.db(DB_NAME);
    console.log('✓ Connected to MongoDB');
    
    // Create indexes to make queries faster
    await createIndexes(db);
    return db;
  } catch (error: any) {
    console.error('✗ MongoDB connection error:', error.message || error);
    throw error;
  }
}

/**
 * Create database indexes
 * Indexes help speed up queries - like a book table of contents
 * Each index is created independently so a single failure (e.g. a unique
 * constraint that existing data violates) never blocks the others.
 */
async function createIndexes(database: Db) {
  const researchCollection = database.collection('research_results');
  const queriesCollection = database.collection('saved_queries');
  const usersCollection = database.collection('users');
  const cachedCollection = database.collection('cached_research');
  const notificationsCollection = database.collection('notifications');
  const postsCollection = database.collection('posts');
  const commentsCollection = database.collection('comments');
  const documentsCollection = database.collection('documents');
  const chunksCollection = database.collection('document_chunks');
  const mlCollection = database.collection('ml_analyses');
  const insightsCollection = database.collection('insights_analyses');

  const createIndex = async (collection: Collection, keys: any, options: any = {}) => {
    try {
      await collection.createIndex(keys, options);
    } catch (error) {
      console.error(`Error creating index on ${collection.collectionName}:`, error);
    }
  };

  await createIndex(researchCollection, { userId: 1, createdAt: -1 });
  await createIndex(researchCollection, { published: 1, publishedAt: -1 });
  await createIndex(researchCollection, { userId: 1, published: 1, publishedAt: -1 });
  await createIndex(queriesCollection, { userId: 1, createdAt: -1 });
  await createIndex(cachedCollection, { query: 1, depth: 1 });
  await createIndex(usersCollection, { id: 1 }, { unique: true });
  await createIndex(usersCollection, { email: 1 }, { unique: true });
  await createIndex(notificationsCollection, { userId: 1, createdAt: -1 });
  await createIndex(postsCollection, { createdAt: -1 });
  await createIndex(postsCollection, { userId: 1, createdAt: -1 });
  await createIndex(commentsCollection, { postId: 1, createdAt: 1 });
  await createIndex(documentsCollection, { userId: 1, createdAt: -1 });
  await createIndex(chunksCollection, { documentId: 1, userId: 1 });
  await createIndex(mlCollection, { userId: 1, createdAt: -1 });
  await createIndex(insightsCollection, { userId: 1, createdAt: -1 });

  // The legacy { query, depth } index on research_results was pure write
  // overhead — cache reads hit cached_research instead.
  try {
    await researchCollection.dropIndex('query_1_depth_1');
  } catch {
    // Index may not exist yet; nothing to drop.
  }

  console.log('Database indexes created');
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

// Eager init for NextAuth — call connectToDatabase on first import so
// both getClient and connectToDatabase share the same client instance
connectToDatabase().catch(() => {});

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
 * This stores the complete research output in normalized canonical format
 * plus optional raw agent state for backward compatibility
 */
interface ResearchDocument extends BaseDocument {
  userId?: string;
  id: string;
  query: string;
  depth: string;
  status: string;

  // ── Canonical normalized fields ──────────────────────────
  report: {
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
    sections: { heading: string; content: string }[];
  };
  debate: {
    pro: { claim: string; evidence: string; source?: string }[];
    con: { claim: string; evidence: string; source?: string }[];
    judge: {
      winner: string;
      verdict: string;
      reasoning: string;
      confidence: number;
      score: { pro: number; con: number };
      keyInsights: string[];
    };
    balancedConclusion: string;
  };
  sources: { title: string; url: string; snippet?: string }[];
  trustScore: number;
  confidenceScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  executionTime: number;
  graphData: any;

  // Optional: dissertation, synopsis, progress
  dissertation?: any;
  synopsis?: any;
  progressReports?: any;

  // ── Legacy raw agent state (optional) ────────────────────
  plannerOutput?: any;
  researchResult?: any;
  factCheckResult?: any;
  contradictionResult?: any;
  synthesisResult?: any;
  reportResult?: any;
  dissertationResult?: any;
  synopsisResult?: any;
  debateResult?: any;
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
 * Always normalizes the input to ensure canonical format
 * Returns the ID of the inserted document
 */
export async function saveResearchResult(result: any): Promise<string> {
  const collection = await getCollection('research_results');

  // Explicit field allowlist — never spread arbitrary input into the document
  const document = {
    id: result.id,
    userId: result.userId || null,
    parentQueryId: result.parentQueryId || null,
    followUpIndex: typeof result.followUpIndex === 'number' ? result.followUpIndex : 0,
    query: typeof result.query === 'string' ? result.query : '',
    depth: typeof result.depth === 'string' ? result.depth : 'medium',
    status: typeof result.status === 'string' ? result.status : 'completed',
    report: result.report || null,
    debate: result.debate || null,
    sources: Array.isArray(result.sources) ? result.sources : [],
    trustScore: typeof result.trustScore === 'number' ? result.trustScore : 0,
    confidenceScore: typeof result.confidenceScore === 'number' ? result.confidenceScore : 0,
    plagiarismScore: typeof result.plagiarismScore === 'number' ? result.plagiarismScore : 0,
    sourceReliability: typeof result.sourceReliability === 'number' ? result.sourceReliability : 0,
    contradictionCount: typeof result.contradictionCount === 'number' ? result.contradictionCount : 0,
    executionTime: typeof result.executionTime === 'number' ? result.executionTime : 0,
    graphData: result.graphData || { nodes: [], edges: [] },
    dissertation: result.dissertation || null,
    synopsis: result.synopsis || null,
    progressReports: result.progressReports || null,
    plannerOutput: result.plannerOutput || null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const insertResult = await collection.insertOne(document);
  return insertResult.insertedId.toString();
}

/**
 * Get a research result by ID
 * Returns document in normalized format (migrates legacy on read)
 */
export async function getResearchResult(id: string): Promise<any | null> {
  try {
    const collection = await getCollection('research_results');
    const { ObjectId } = await import('mongodb');
    const doc = await collection.findOne({ _id: new ObjectId(id) });
    if (!doc) return null;
    // Ensure normalized format — if legacy, normalize fixes it
    return ensureNormalized(doc);
  } catch (error) {
    console.error('Error fetching research result:', error);
    return null;
  }
}

/**
 * Ensure document has normalized ResearchOutput fields.
 * If legacy format (has reportResult but no report), convert in-memory.
 */
function ensureNormalized(doc: any): any {
  if (!doc) return doc;
  if (doc.report || doc.report === null) return doc; // already canonical

  // Legacy format detected — convert to canonical via normalizeResearch
  console.log('[MongoDB] Converting legacy document format');
  const { normalizeResearch } = require('@/lib/normalizer/normalizeResearch');
  const rawData: any = {
    query: doc.query,
    depth: doc.depth,
    reportResult: doc.reportResult,
    debateResult: doc.debateResult,
    dissertationResult: doc.dissertationResult,
    synopsisResult: doc.synopsisResult,
    progressReports: doc.progressReports,
    researchResult: doc.researchResult,
    factCheckResult: doc.factCheckResult,
    contradictionResult: doc.contradictionResult,
    executionTime: doc.executionTime,
    graphData: doc.graphData,
    trustScore: doc.trustScore,
    sourceReliability: doc.sourceReliability,
    plagiarismScore: doc.plagiarismScore,
    contradictionCount: doc.contradictionCount,
  };

  try {
    const normalized = normalizeResearch(rawData);
    return { ...doc, ...normalized, __legacy: true, __migrated: true };
  } catch (e) {
    console.warn('[MongoDB] Legacy normalization failed, returning raw doc:', e);
    return { ...doc, __legacy: true };
  }
}

/**
 * Get recent research results
 * Optionally filter by userId
 */
export async function getRecentResearch(userId?: string, limit: number = 10): Promise<any[]> {
  const collection = await getCollection('research_results');
  const filter = userId ? { userId } : {};
  const docs = await collection.find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit).toArray();
  return docs.map(ensureNormalized);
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
    id: crypto.randomUUID(),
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
  return collection.find(filter).sort({ createdAt: -1, _id: -1 }).toArray();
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
 * Get a single saved query by ID
 */
export async function getSavedQuery(id: string): Promise<any | null> {
  const collection = await getCollection('saved_queries');
  return collection.findOne({ id });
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
  return collection.find({}).sort({ createdAt: -1, _id: -1 }).toArray();
}

/**
 * Delete cached research
 */
export async function deleteCachedResearch(query: string): Promise<boolean> {
  const collection = await getCollection('cached_research');
  const result = await collection.deleteOne({ query });
  return result.deletedCount > 0;
}

// ============================================
// Publish Research Functions
// ============================================

export async function togglePublishResearch(researchId: string, userId: string): Promise<{ published: boolean; research: any } | null> {
  try {
    const collection = await getCollection('research_results');
    const { ObjectId } = await import('mongodb');

    // First get the current research to check ownership and current status
    const research = await collection.findOne({ _id: new ObjectId(researchId), userId });
    if (!research) {
      return null;
    }

    const newPublishedStatus = !research.published;

    const result = await collection.updateOne(
      { _id: new ObjectId(researchId), userId },
      {
        $set: {
          published: newPublishedStatus,
          publishedAt: newPublishedStatus ? new Date() : null,
          updatedAt: new Date(),
        },
      }
    );

    if (result.modifiedCount === 0) {
      return null;
    }

    const updated = await collection.findOne({ _id: new ObjectId(researchId) });
    return {
      published: newPublishedStatus,
      research: updated,
    };
  } catch (error) {
    console.error('Error toggling publish status:', error);
    return null;
  }
}

export async function getPublishedResearch(limit: number = 20, offset: number = 0): Promise<any[]> {
  try {
    const collection = await getCollection('research_results');
    return collection
      .find({ published: true })
      .sort({ publishedAt: -1, _id: -1 })
      .skip(offset)
      .limit(limit)
      .toArray();
  } catch (error) {
    console.error('Error fetching published research:', error);
    return [];
  }
}

export async function getUserPublishedResearch(userId: string, limit: number = 20): Promise<any[]> {
  try {
    const collection = await getCollection('research_results');
    return collection
      .find({ userId, published: true })
      .sort({ publishedAt: -1, _id: -1 })
      .limit(limit)
      .toArray();
  } catch (error) {
    console.error('Error fetching user published research:', error);
    return [];
  }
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

// ============================================
// ML Analyses (Dataset Intelligence)
// ============================================

export interface MLAnalysisDocument {
  _id?: string;
  userId?: string;
  id: string;
  fileName: string;
  analysis: any;
  problemType: string;
  models: any[];
  code: string;
  explanation: any[];
  requirements: string[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Save ML analysis result to database
 */
export async function saveMLAnalysis(result: Omit<MLAnalysisDocument, "_id" | "createdAt" | "updatedAt">): Promise<string> {
  const collection = await getCollection('ml_analyses');
  
  const document = {
    ...result,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const insertResult = await collection.insertOne(document);
  return insertResult.insertedId.toString();
}

/**
 * Get ML analysis by ID
 */
export async function getMLAnalysis(id: string): Promise<any | null> {
  try {
    const collection = await getCollection('ml_analyses');
    const { ObjectId } = await import('mongodb');
    return await collection.findOne({ _id: new ObjectId(id) });
  } catch (error) {
    console.error('Error fetching ML analysis:', error);
    return null;
  }
}

/**
 * Get all ML analyses for a user
 */
export async function getUserMLAnalyses(userId?: string, limit: number = 20): Promise<any[]> {
  const collection = await getCollection('ml_analyses');
  const filter = userId ? { userId } : {};
  return collection.find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit).toArray();
}

/**
 * Delete ML analysis by ID
 */
export async function deleteMLAnalysis(id: string): Promise<boolean> {
  try {
    const collection = await getCollection('ml_analyses');
    const { ObjectId } = await import('mongodb');
    const result = await collection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  } catch (error) {
    console.error('Error deleting ML analysis:', error);
    return false;
  }
}

// ============================================
// Community Posts
// ============================================

export interface Post {
  _id?: string;
  userId: string;
  id: string;
  title: string;
  content: string;
  researchId?: string;
  likes: string[];
  reposts: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment {
  _id?: string;
  id: string;
  postId: string;
  userId: string;
  content: string;
  createdAt: Date;
}

/**
 * Create a new post
 */
export async function createPost(post: Omit<Post, "_id" | "createdAt" | "updatedAt">): Promise<string> {
  const collection = await getCollection('posts');
  const document = {
    ...post,
    likes: post.likes || [],
    reposts: post.reposts || [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const result = await collection.insertOne(document);
  return result.insertedId.toString();
}

/**
 * Get all posts (with optional user filter)
 */
export async function getPosts(userId?: string, limit: number = 50, offset: number = 0): Promise<any[]> {
  const collection = await getCollection('posts');
  const filter = userId ? { userId } : {};
  return collection
    .find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip(offset)
    .limit(limit)
    .toArray();
}

/**
 * Get a single post by ID
 */
export async function getPost(id: string): Promise<Post | null> {
  try {
    const collection = await getCollection('posts');
    const { ObjectId } = await import('mongodb');
    const doc = await collection.findOne({ _id: new ObjectId(id) });
    if (!doc) return null;
    return {
      _id: doc._id?.toString(),
      userId: doc.userId,
      id: doc.id,
      title: doc.title,
      content: doc.content,
      researchId: doc.researchId,
      likes: doc.likes || [],
      reposts: doc.reposts || [],
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  } catch (error) {
    console.error('Error fetching post:', error);
    return null;
  }
}

/**
 * Delete a post
 */
export async function deletePost(id: string, userId: string): Promise<boolean> {
  try {
    const collection = await getCollection('posts');
    const { ObjectId } = await import('mongodb');
    const result = await collection.deleteOne({ _id: new ObjectId(id), userId });
    return result.deletedCount > 0;
  } catch (error) {
    console.error('Error deleting post:', error);
    return false;
  }
}

/**
 * Toggle like on a post
 */
export async function toggleLike(postId: string, userId: string): Promise<{ liked: boolean; count: number }> {
  const collection = await getCollection('posts');
  const { ObjectId } = await import('mongodb');
  
  const post = await collection.findOne({ _id: new ObjectId(postId) });
  if (!post) {
    return { liked: false, count: 0 };
  }
  
  const likes: string[] = post.likes || [];
  const liked = likes.includes(userId);
  
  if (liked) {
    await collection.updateOne(
      { _id: new ObjectId(postId) },
      { $pull: { likes: userId as any } }
    );
  } else {
    await collection.updateOne(
      { _id: new ObjectId(postId) },
      { $addToSet: { likes: userId } }
    );
  }
  
  const updated = await collection.findOne({ _id: new ObjectId(postId) });
  return { liked: !liked, count: updated?.likes?.length || 0 };
}

/**
 * Toggle repost on a post
 */
export async function toggleRepost(postId: string, userId: string): Promise<{ reposted: boolean; count: number }> {
  const collection = await getCollection('posts');
  const { ObjectId } = await import('mongodb');
  
  const post = await collection.findOne({ _id: new ObjectId(postId) });
  if (!post) {
    return { reposted: false, count: 0 };
  }
  
  const reposts: string[] = post.reposts || [];
  const reposted = reposts.includes(userId);
  
  if (reposted) {
    await collection.updateOne(
      { _id: new ObjectId(postId) },
      { $pull: { reposts: userId as any } }
    );
  } else {
    await collection.updateOne(
      { _id: new ObjectId(postId) },
      { $addToSet: { reposts: userId } }
    );
  }
  
  const updated = await collection.findOne({ _id: new ObjectId(postId) });
  return { reposted: !reposted, count: updated?.reposts?.length || 0 };
}

/**
 * Add a comment to a post
 */
export async function addComment(comment: Omit<Comment, "_id" | "createdAt">): Promise<string> {
  const collection = await getCollection('comments');
  const document = {
    ...comment,
    createdAt: new Date(),
  };
  const result = await collection.insertOne(document);
  return result.insertedId.toString();
}

/**
 * Get comments for a post
 */
export async function getComments(postId: string, limit: number = 50): Promise<Comment[]> {
  const collection = await getCollection('comments');
  const docs = await collection
    .find({ postId })
    .sort({ createdAt: 1 })
    .limit(limit)
    .toArray();
  return docs.map(doc => ({
    _id: doc._id?.toString(),
    id: doc.id,
    postId: doc.postId,
    userId: doc.userId,
    content: doc.content,
    createdAt: doc.createdAt,
  }));
}

/**
 * Delete a comment
 */
export async function deleteComment(id: string, userId: string): Promise<boolean> {
  try {
    const collection = await getCollection('comments');
    const { ObjectId } = await import('mongodb');
    const result = await collection.deleteOne({ _id: new ObjectId(id), userId });
    return result.deletedCount > 0;
  } catch (error) {
    console.error('Error deleting comment:', error);
    return false;
  }
}

// ============================================
// User Management (Email/Password Auth)
// ============================================

export interface AuthUser {
  _id?: string;
  id: string;
  name: string;
  email: string;
  image?: string;
  bio?: string;
  followers?: string[];
  following?: string[];
  password?: string;
  isVerified: boolean;
  provider: "google" | "email";
  otp?: string;
  otpExpiry?: Date;
  otpAttempts?: number;
  otpLockedUntil?: Date;
  resetToken?: string;
  resetTokenExpiry?: Date;
  faceIdEnabled?: boolean;
  faceVerified?: boolean;
  faceDescriptor?: number[];
  faceRegisteredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export async function createUser(user: Omit<AuthUser, "_id" | "createdAt" | "updatedAt">): Promise<string> {
  const collection = await getCollection('users');
  const document = {
    ...user,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const result = await collection.insertOne(document);
  return result.insertedId.toString();
}

export async function findUserByEmail(email: string): Promise<AuthUser | null> {
  const collection = await getCollection('users');
  const doc = await collection.findOne({ email: email.toLowerCase() });
  if (!doc) return null;
  return {
    _id: doc._id?.toString(),
    id: doc.id,
    name: doc.name,
    email: doc.email,
    image: doc.image,
    bio: doc.bio,
    followers: doc.followers || [],
    following: doc.following || [],
    password: doc.password,
    isVerified: doc.isVerified || false,
    provider: doc.provider || "email",
    otp: doc.otp,
    otpExpiry: doc.otpExpiry,
    otpAttempts: doc.otpAttempts || 0,
    otpLockedUntil: doc.otpLockedUntil,
    resetToken: doc.resetToken,
    resetTokenExpiry: doc.resetTokenExpiry,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function findUserById(id: string): Promise<AuthUser | null> {
  try {
    const collection = await getCollection('users');
    const doc = await collection.findOne({ id });
    if (!doc) return null;
    return {
      _id: doc._id?.toString(),
      id: doc.id,
      name: doc.name,
      email: doc.email,
      image: doc.image,
      bio: doc.bio,
      followers: doc.followers || [],
      following: doc.following || [],
      password: doc.password,
      isVerified: doc.isVerified || false,
      provider: doc.provider || "email",
      otp: doc.otp,
      otpExpiry: doc.otpExpiry,
      otpAttempts: doc.otpAttempts || 0,
      otpLockedUntil: doc.otpLockedUntil,
      resetToken: doc.resetToken,
      resetTokenExpiry: doc.resetTokenExpiry,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

export async function updateUserOTP(email: string, otp: string, otpExpiry: Date): Promise<boolean> {
  const collection = await getCollection('users');
  const result = await collection.updateOne(
    { email: email.toLowerCase() },
    { $set: { otp, otpExpiry, updatedAt: new Date() } }
  );
  return result.modifiedCount > 0;
}

export async function incrementOTPAttempts(email: string): Promise<{ attempts: number; lockedUntil: Date | null }> {
  const collection = await getCollection('users');
  const user = await collection.findOne({ email: email.toLowerCase() });
  const attempts = ((user as any)?.otpAttempts || 0) + 1;
  const MAX_ATTEMPTS = 5;
  const LOCK_MINUTES = 15;

  if (attempts >= MAX_ATTEMPTS) {
    const lockedUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
    await collection.updateOne(
      { email: email.toLowerCase() },
      { $set: { otpAttempts: attempts, otpLockedUntil: lockedUntil, updatedAt: new Date() } }
    );
    return { attempts, lockedUntil };
  }

  await collection.updateOne(
    { email: email.toLowerCase() },
    { $set: { otpAttempts: attempts, updatedAt: new Date() } }
  );
  return { attempts, lockedUntil: null };
}

export async function resetOTPAttempts(email: string): Promise<void> {
  const collection = await getCollection('users');
  await collection.updateOne(
    { email: email.toLowerCase() },
    { $set: { otpAttempts: 0, otpLockedUntil: null, updatedAt: new Date() } }
  );
}

export async function verifyUserEmail(email: string): Promise<boolean> {
  const collection = await getCollection('users');
  const result = await collection.updateOne(
    { email: email.toLowerCase() },
    { $set: { isVerified: true, otp: null, otpExpiry: null, updatedAt: new Date() } }
  );
  return result.modifiedCount > 0;
}

export async function setUserPassword(email: string, password: string): Promise<boolean> {
  const bcrypt = await import('bcryptjs');
  const hashedPassword = await bcrypt.hash(password, 12);
  const collection = await getCollection('users');
  const result = await collection.updateOne(
    { email: email.toLowerCase() },
    { $set: { password: hashedPassword, updatedAt: new Date() } }
  );
  return result.modifiedCount > 0;
}

export async function createPasswordResetToken(email: string, token: string, expiry: Date): Promise<boolean> {
  const collection = await getCollection('users');
  const result = await collection.updateOne(
    { email: email.toLowerCase() },
    { $set: { resetToken: token, resetTokenExpiry: expiry, updatedAt: new Date() } }
  );
  return result.modifiedCount > 0;
}

export async function resetPasswordWithToken(token: string, newPassword: string): Promise<boolean> {
  const bcrypt = await import('bcryptjs');
  const hashedPassword = await bcrypt.hash(newPassword, 12);
  const collection = await getCollection('users');
  const result = await collection.findOneAndUpdate(
    { resetToken: token, resetTokenExpiry: { $gt: new Date() } },
    { $set: { password: hashedPassword, resetToken: null, resetTokenExpiry: null, updatedAt: new Date() } },
    { returnDocument: 'before' }
  );
  return !!result;
}

export async function validatePassword(email: string, password: string): Promise<AuthUser | null> {
  const user = await findUserByEmail(email);
  if (!user || !user.password) return null;
  
  const bcrypt = await import('bcryptjs');
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return null;
  
  return user;
}

export async function userExists(email: string): Promise<boolean> {
  const collection = await getCollection('users');
  const user = await collection.findOne({ email: email.toLowerCase() });
  return !!user;
}

// ============================================
// Follow/Unfollow Functions
// ============================================

export async function followUser(userId: string, targetUserId: string): Promise<boolean> {
  if (userId === targetUserId) return false;

  const collection = await getCollection('users');

  try {
    const result1 = await collection.updateOne(
      { id: userId },
      { $addToSet: { following: targetUserId }, $set: { updatedAt: new Date() } }
    );

    const result2 = await collection.updateOne(
      { id: targetUserId },
      { $addToSet: { followers: userId }, $set: { updatedAt: new Date() } }
    );

    return result1.modifiedCount > 0 && result2.modifiedCount > 0;
  } catch (error) {
    console.error('Error following user:', error);
    return false;
  }
}

export async function unfollowUser(userId: string, targetUserId: string): Promise<boolean> {
  if (userId === targetUserId) return false;

  const collection = await getCollection('users');

  try {
    const result1 = await collection.updateOne(
      { id: userId },
      { $pull: { following: targetUserId }, $set: { updatedAt: new Date() } } as any
    );

    const result2 = await collection.updateOne(
      { id: targetUserId },
      { $pull: { followers: userId }, $set: { updatedAt: new Date() } } as any
    );

    return result1.modifiedCount > 0 || result2.modifiedCount > 0;
  } catch (error) {
    console.error('Error unfollowing user:', error);
    return false;
  }
}

export async function getFollowers(userId: string, limit: number = 50, offset: number = 0): Promise<any[]> {
  try {
    const collection = await getCollection('users');

    const user = await collection.findOne({ id: userId });
    if (!user || !user.followers || user.followers.length === 0) return [];

    const followerIds = user.followers.slice(offset, offset + limit);
    const followers = await collection.find(
      { id: { $in: followerIds } }
    ).toArray();

    return followers.map((u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image,
      bio: u.bio,
    }));
  } catch (error) {
    console.error('Error fetching followers:', error);
    return [];
  }
}

export async function getFollowing(userId: string, limit: number = 50, offset: number = 0): Promise<any[]> {
  try {
    const collection = await getCollection('users');

    const user = await collection.findOne({ id: userId });
    if (!user || !user.following || user.following.length === 0) return [];

    const followingIds = user.following.slice(offset, offset + limit);
    const following = await collection.find(
      { id: { $in: followingIds } }
    ).toArray();

    return following.map((u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image,
      bio: u.bio,
    }));
  } catch (error) {
    console.error('Error fetching following:', error);
    return [];
  }
}

export async function isFollowing(userId: string, targetUserId: string): Promise<boolean> {
  try {
    const collection = await getCollection('users');

    const user = await collection.findOne(
      { id: userId, following: targetUserId }
    );
    return !!user;
  } catch (error) {
    console.error('Error checking follow status:', error);
    return false;
  }
}

// ============================================
// Document Upload & RAG Functions
// ============================================

export interface DocumentRecord {
  _id?: string;
  id: string;
  userId: string;
  name: string;
  size: number;
  pageCount: number;
  status: "processing" | "ready" | "error";
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentChunk {
  _id?: string;
  documentId: string;
  userId: string;
  index: number;
  text: string;
  pageNumber: number;
  embedding: number[];
  createdAt: Date;
}

export async function saveDocument(doc: Omit<DocumentRecord, "_id" | "createdAt" | "updatedAt">): Promise<string> {
  const collection = await getCollection("documents");
  const result = await collection.insertOne({
    ...doc,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return result.insertedId.toString();
}

export async function updateDocumentStatus(id: string, status: DocumentRecord["status"]): Promise<void> {
  const collection = await getCollection("documents");
  await collection.updateOne(
    { id },
    { $set: { status, updatedAt: new Date() } }
  );
}

export async function getUserDocuments(userId: string): Promise<DocumentRecord[]> {
  const collection = await getCollection("documents");
  const docs = await collection
    .find({ userId })
    .sort({ createdAt: -1, _id: -1 })
    .toArray();
  return docs as unknown as DocumentRecord[];
}

export async function getDocument(id: string, userId: string): Promise<DocumentRecord | null> {
  const collection = await getCollection("documents");
  const doc = await collection.findOne({ id, userId });
  return doc as unknown as DocumentRecord | null;
}

export async function deleteDocument(id: string, userId: string): Promise<void> {
  const collection = await getCollection("documents");
  const chunksCollection = await getCollection("document_chunks");
  await chunksCollection.deleteMany({ documentId: id, userId });
  await collection.deleteOne({ id, userId });
}

export async function saveDocumentChunks(chunks: Omit<DocumentChunk, "_id" | "createdAt">[]): Promise<void> {
  const collection = await getCollection("document_chunks");
  if (chunks.length === 0) return;
  await collection.insertMany(
    chunks.map((c) => ({ ...c, createdAt: new Date() }))
  );
}

export async function getDocumentChunks(documentId: string, userId: string): Promise<DocumentChunk[]> {
  const collection = await getCollection("document_chunks");
  const docs = await collection
    .find({ documentId, userId })
    .sort({ index: 1 })
    .toArray();
  return docs as unknown as DocumentChunk[];
}

export async function deleteDocumentChunks(documentId: string, userId: string): Promise<void> {
  const collection = await getCollection("document_chunks");
  await collection.deleteMany({ documentId, userId });
}