"use client";

import { useState, useCallback } from "react";

export interface MLAnalysisResult {
  id: string;
  fileName: string;
  analysis: {
    rowCount: number;
    columnCount: number;
    columns: Array<{
      name: string;
      type: string;
      uniqueValues: number;
      missingCount: number;
      missingPercent: number;
    }>;
    targetColumn: string;
    numericColumns: string[];
    categoricalColumns: string[];
    features: string[];
    missingValuesSummary: {
      totalMissing: number;
      columnsWithMissing: number;
    };
  };
  problemType: string;
  subType: string;
  reasoning: string[];
  models: Array<{
    name: string;
    description: string;
    pros: string[];
    cons: string[];
    complexity: string;
  }>;
  preprocessingNotes: string[];
  evaluationMetrics: string[];
  code: string;
  explanation: Array<{
    step: string;
    description: string;
    importance: string;
  }>;
  requirements: string[];
  fileName: string;
}

export interface MLAnalysis {
  _id: string;
  id: string;
  fileName: string;
  problemType: string;
  analysis: any;
  models: any[];
  code: string;
  createdAt: string;
}

interface UseMLAnalysisReturn {
  // State
  isLoading: boolean;
  error: string | null;
  result: MLAnalysisResult | null;
  history: MLAnalysis[];
  
  // Actions
  analyzeDataset: (file: File, targetColumn?: string) => Promise<void>;
  loadHistory: () => Promise<void>;
  loadAnalysis: (id: string) => Promise<MLAnalysisResult | null>;
  deleteAnalysis: (id: string) => Promise<boolean>;
  clearResult: () => void;
  clearError: () => void;
}

export function useMLAnalysis(): UseMLAnalysisReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MLAnalysisResult | null>(null);
  const [history, setHistory] = useState<MLAnalysis[]>([]);

  /**
   * Analyze a CSV file
   */
  const analyzeDataset = useCallback(async (file: File, targetColumn?: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (targetColumn) {
        formData.append("targetColumn", targetColumn);
      }

      const response = await fetch("/api/ml/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Analysis failed");
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
      console.error("ML Analysis error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Load analysis history
   */
  const loadHistory = useCallback(async () => {
    try {
      const response = await fetch("/api/ml/history");
      const data = await response.json();

      if (data.success) {
        setHistory(data.analyses || []);
      }
    } catch (err) {
      console.error("Failed to load history:", err);
    }
  }, []);

  /**
   * Load a single analysis
   */
  const loadAnalysis = useCallback(async (id: string): Promise<MLAnalysisResult | null> => {
    try {
      const response = await fetch(`/api/ml/history?id=${id}`);
      const data = await response.json();

      if (data.success && data.analysis) {
        // Transform stored data to result format
        const analysis: MLAnalysisResult = {
          id: data.analysis.id || data.analysis._id,
          fileName: data.analysis.fileName,
          analysis: data.analysis.analysis,
          problemType: data.analysis.problemType,
          subType: data.analysis.problemType, // Could be enhanced
          reasoning: [],
          models: data.analysis.models,
          preprocessingNotes: [],
          evaluationMetrics: [],
          code: data.analysis.code,
          explanation: data.analysis.explanation,
          requirements: data.analysis.requirements,
          fileName: data.analysis.fileName,
        };
        setResult(analysis);
        return analysis;
      }
      return null;
    } catch (err) {
      console.error("Failed to load analysis:", err);
      return null;
    }
  }, []);

  /**
   * Delete an analysis
   */
  const deleteAnalysis = useCallback(async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/ml/history?id=${id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (data.success) {
        setHistory(prev => prev.filter(a => a.id !== id && a._id !== id));
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to delete analysis:", err);
      return false;
    }
  }, []);

  /**
   * Clear result
   */
  const clearResult = useCallback(() => {
    setResult(null);
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isLoading,
    error,
    result,
    history,
    analyzeDataset,
    loadHistory,
    loadAnalysis,
    deleteAnalysis,
    clearResult,
    clearError,
  };
}

export default useMLAnalysis;