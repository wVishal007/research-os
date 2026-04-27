/**
 * Data Migration Script - Cleans legacy data in MongoDB
 * 
 * This script normalizes all existing research results to ensure
 * consistent schema across the database.
 * 
 * Usage:
 *   npx tsx scripts/clean-old-data.ts
 * 
 * Or with dry run (no actual changes):
 *   DRY_RUN=true npx tsx scripts/clean-old-data.ts
 */

import { connectToDatabase, getCollection } from '../lib/db/mongodb';
import { normalizeResearch, validateNormalized } from '../lib/normalizer/normalizeResearch';

interface RawResearchData {
  query?: string;
  depth?: string;
  confidenceScore?: number;
  executionTime?: number;
  graphData?: any;
  
  reportResult?: {
    title?: string;
    executiveSummary?: string;
    sections?: any[];
    keyFindings?: any[];
    detailedAnalysis?: any;
    implications?: any;
    limitations?: any;
    conclusion?: string;
    references?: any[];
    markdown?: string;
  };
  
  dissertationResult?: any;
  synopsisResult?: any;
  progressReports?: any;
  
  debateResult?: {
    forPosition?: { arguments?: any[] };
    againstPosition?: { arguments?: any[] };
    judgeAnalysis?: {
      winner?: string;
      reasoning?: string;
      score?: { pro?: number; con?: number };
      keyInsights?: any[];
    };
    balancedConclusion?: string;
  };
  
  researchResult?: {
    webResults?: any[];
    findings?: any[];
  };
  
  factCheckResult?: {
    overallReliability?: number;
  };
  
  contradictionResult?: {
    contradictions?: any[];
  };
}

interface ResearchDocument {
  _id?: string;
  report?: any;
  dissertation?: any;
  synopsis?: any;
  progressReports?: any;
  debate?: any;
  sources?: any[];
  trustScore?: number;
  confidenceScore?: number;
  plagiarismScore?: number;
  sourceReliability?: number;
  contradictionCount?: number;
  executionTime?: number;
  graphData?: any;
  [key: string]: any;
}

interface CleanupStats {
  total: number;
  processed: number;
  updated: number;
  skipped: number;
  errors: number;
  legacyFormat: number;
  alreadyClean: number;
}

async function migrateResearchResults(): Promise<void> {
  const isDryRun = process.env.DRY_RUN === 'true';
  
  console.log('='.repeat(60));
  console.log('ResearchOS Data Migration Script');
  console.log('Mode:', isDryRun ? 'DRY RUN (no changes will be made)' : 'LIVE');
  console.log('='.repeat(60));
  console.log('');
  
  const stats: CleanupStats = {
    total: 0,
    processed: 0,
    updated: 0,
    skipped: 0,
    errors: 0,
    legacyFormat: 0,
    alreadyClean: 0,
  };
  
  try {
    await connectToDatabase();
    const collection = await getCollection('research_results');
    
    console.log('Fetching all research results...');
    const documents = await collection.find({}).toArray();
    stats.total = documents.length;
    console.log(`Found ${stats.total} documents to process\n`);
    
    for (const doc of documents) {
      stats.processed++;
      const docId = doc._id?.toString() || doc.id || 'unknown';
      
      try {
        const isLegacyFormat = !doc.report || !doc.debate || !doc.sources;
        const hasRawFormat = doc.reportResult || doc.dissertationResult || doc.debateResult;
        
        if (hasRawFormat) {
          stats.legacyFormat++;
          console.log(`[${stats.processed}/${stats.total}] Migrating legacy format: ${docId}`);
          
          const rawData: RawResearchData = {
            query: doc.query,
            depth: doc.depth,
            reportResult: doc.reportResult,
            dissertationResult: doc.dissertationResult,
            synopsisResult: doc.synopsisResult,
            progressReports: doc.progressReports,
            debateResult: doc.debateResult,
            researchResult: { webResults: doc.researchResult?.webResults || doc.sources },
            factCheckResult: doc.factCheckResult,
            contradictionResult: doc.contradictionResult,
            executionTime: doc.executionTime,
            graphData: doc.graphData,
          };
          
          const normalized = normalizeResearch(rawData);
          const validation = validateNormalized(normalized);
          
          if (!validation.valid) {
            console.log(`  ⚠ Validation warnings: ${validation.issues.join(', ')}`);
          }
          
          const updateDoc: Partial<ResearchDocument> = {
            report: normalized.report,
            dissertation: normalized.dissertation,
            synopsis: normalized.synopsis,
            progressReports: normalized.progressReports,
            debate: normalized.debate,
            sources: normalized.sources,
            trustScore: normalized.trustScore,
            confidenceScore: normalized.confidenceScore,
            plagiarismScore: normalized.plagiarismScore,
            sourceReliability: normalized.sourceReliability,
            contradictionCount: normalized.contradictionCount,
            executionTime: normalized.executionTime,
            graphData: normalized.graphData,
          };
          
          if (!isDryRun) {
            await collection.updateOne(
              { _id: doc._id },
              { $set: { ...updateDoc, updatedAt: new Date(), migrated: true, migratedAt: new Date() } }
            );
          }
          
          stats.updated++;
          console.log(`  ✓ Normalized successfully`);
          
        } else if (isLegacyFormat) {
          console.log(`[${stats.processed}/${stats.total}] Skipping malformed doc: ${docId} (no recognizable format)`);
          stats.skipped++;
          
        } else {
          stats.alreadyClean++;
          console.log(`[${stats.processed}/${stats.total}] Already clean: ${docId}`);
        }
        
      } catch (error) {
        stats.errors++;
        console.error(`  ✗ Error processing ${docId}:`, error);
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('Migration Complete');
    console.log('='.repeat(60));
    console.log(`Total documents:   ${stats.total}`);
    console.log(`Processed:        ${stats.processed}`);
    console.log(`Legacy format:    ${stats.legacyFormat}`);
    console.log(`Already clean:    ${stats.alreadyClean}`);
    console.log(`Updated:          ${stats.updated}`);
    console.log(`Skipped:          ${stats.skipped}`);
    console.log(`Errors:           ${stats.errors}`);
    console.log('');
    
    if (isDryRun) {
      console.log('⚠ This was a DRY RUN. No changes were made to the database.');
      console.log('  Run without DRY_RUN=true to apply changes.');
    } else {
      console.log('✓ All changes have been applied to the database.');
    }
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrateResearchResults().catch(console.error);