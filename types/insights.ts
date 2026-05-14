/**
 * Centralized types for the Unified Insights System
 * Used by insightsStore, insights engine, and InsightsTab
 */
import { ColumnInfo, DatasetAnalysis, detectColumnType } from "@/lib/ml/analyzer";
export type { ColumnInfo, DatasetAnalysis };
export { detectColumnType };

// =====================
// CSV Data
// =====================

export interface CSVData {
  fileName: string;
  fileSize: number;
  rowCount: number;
  columnCount: number;
  headers: string[];
  rows: string[][];
  rawText: string;
}

// =====================
// Parsed Data
// =====================

export interface ParsedData {
  analysis: DatasetAnalysis | null;
  targetColumn: string | null;
}

// =====================
// ML Results
// =====================

export interface MLModel {
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  complexity: string;
}

export interface MLResult {
  id: string;
  fileName: string;
  analysis: DatasetAnalysis;
  problemType: string;
  subType: string;
  reasoning: string[];
  models: MLModel[];
  preprocessingNotes: string[];
  evaluationMetrics: string[];
  code: string;
  explanation: Array<{
    step: string;
    description: string;
    importance: string;
  }>;
  requirements: string[];
  createdAt: string;
}

// =====================
// AI Insights
// =====================

export type InsightType = "pattern" | "trend" | "anomaly" | "summary" | "recommendation";

export interface AIInsight {
  id: string;
  type: InsightType;
  title: string;
  description: string;
  confidence: number;
  relatedColumns: string[];
}

// =====================
// Chart Configurations
// =====================

export type ChartType = "bar" | "line" | "scatter" | "area" | "pie" | "histogram";

export interface ChartConfig {
  id: string;
  type: ChartType;
  title: string;
  description?: string;
  data: any[];
  config: Record<string, any>;
}

// =====================
// ML Model Suggestions
// =====================

export interface ModelSuggestion {
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  useCases: string[];
  complexity: "low" | "medium" | "high";
  suitableFor: string[];
}

export interface ProblemAnalysis {
  type: "classification" | "regression" | "clustering" | "unsupervised";
  subType: string;
  reasoning: string[];
  recommendedModels: ModelSuggestion[];
  preprocessingNotes: string[];
  evaluationMetrics: string[];
}

// =====================
// Generated Code
// =====================

export interface ExplanationStep {
  step: string;
  description: string;
  codeSnippet?: string;
  importance: "required" | "recommended" | "optional";
}

export interface GeneratedCode {
  code: string;
  explanation: ExplanationStep[];
  requirements: string[];
  fileName: string;
}

// =====================
// History
// =====================

export interface InsightsHistoryEntry {
  _id: string;
  id: string;
  fileName: string;
  problemType: string;
  createdAt: string;
  rowCount: number;
  columnCount: number;
}

// =====================
// Full Insights Result
// =====================

export interface CorrelationResult {
  columnA: string;
  columnB: string;
  score: number;
}

export interface DataSummary {
  rowCount: number;
  columnCount: number;
  numericCount: number;
  categoricalCount: number;
  missingValueCount: number;
  duplicateCount: number;
  qualityScore: number;
}

export interface InsightsResult {
  csvData: CSVData;
  parsedData: ParsedData;
  patterns: DataPattern[];
  aiInsights: AIInsight[];
  charts: ChartConfig[];
  correlations: CorrelationResult[];
  dataSummary: DataSummary;
  problemAnalysis?: ProblemAnalysis;
  generatedCode?: GeneratedCode;
}

// =====================
// Patterns & Trends (from ml.ts)
// =====================

export interface DataPattern {
  type: "trend" | "seasonality" | "outlier" | "correlation" | "cluster" | "anomaly";
  column: string;
  description: string;
  confidence: number;
  metadata?: Record<string, any>;
}

export interface TrendResult {
  column: string;
  direction: "increasing" | "decreasing" | "stable";
  strength: number;
  data: { x: number | string; y: number }[];
}

// =====================
// Training & Evaluation
// =====================

export interface TrainingMetrics {
  accuracy?: number;
  precision?: Record<string, number>;
  recall?: Record<string, number>;
  f1Score?: Record<string, number>;
  confusionMatrix?: number[][];
  confusionLabels?: string[];
  mse?: number;
  mae?: number;
  rmse?: number;
  r2?: number;
  featureImportance?: { name: string; importance: number }[];
  trainingTime: number;
  trainSize: number;
  testSize: number;
  modelName: string;
  problemType: "classification" | "regression";
}

export interface TrainedModelEntry {
  id: string;
  modelName: string;
  problemType: "classification" | "regression";
  metrics: TrainingMetrics;
  trainedAt: string;
  fileName: string;
}

// =====================
// Parser Output
// =====================

export interface ParseResult {
  csvData: CSVData;
  parsedData: ParsedData;
  error?: string;
}
