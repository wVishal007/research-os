/**
 * ML Module - Dataset Intelligence
 * 
 * Exports all ML-related functionality:
 * - analyzer: CSV parsing and data analysis
 * - model-suggester: Problem type detection and model recommendations
 * - code-generator: Python code generation
 */

export { analyzeDataset, analyzeColumn } from "./analyzer";
export type { DatasetAnalysis, ColumnInfo } from "./analyzer";

export { suggestModels } from "./model-suggester";
export type { ModelSuggestion, ProblemAnalysis } from "./model-suggester";

export { generateMLCode } from "./code-generator";
export type { GeneratedCode, CodeGeneratorConfig, ExplanationStep } from "./code-generator";