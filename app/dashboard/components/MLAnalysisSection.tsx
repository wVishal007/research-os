"use client";

import { useState, useCallback } from "react";
import { useMLAnalysis, MLAnalysisResult } from "@/app/dashboard/hooks/useMLAnalysis";
import { Upload, FileText, Code, Copy, Check, Trash2, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export function MLAnalysisSection() {
  const {
    isLoading,
    error,
    result,
    history,
    analyzeDataset,
    loadHistory,
    loadAnalysis,
    deleteAnalysis,
    clearResult,
  } = useMLAnalysis();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetColumn, setTargetColumn] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.name.endsWith(".csv")) {
      setSelectedFile(file);
    } else {
      alert("Please select a CSV file");
    }
  };

  // Handle analysis
  const handleAnalyze = async () => {
    if (!selectedFile) {
      alert("Please select a CSV file");
      return;
    }
    await analyzeDataset(selectedFile, targetColumn || undefined);
  };

  // Copy code to clipboard
  const copyCode = useCallback(() => {
    if (result?.code) {
      navigator.clipboard.writeText(result.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  }, [result?.code]);

  // Load history on mount
  useState(() => {
    loadHistory();
  });

  // Get problem type badge color
  const getProblemBadgeColor = (type: string) => {
    switch (type) {
      case "classification": return "bg-green-500/20 text-green-400 border-green-500";
      case "regression": return "bg-blue-500/20 text-blue-400 border-blue-500";
      case "clustering": return "bg-purple-500/20 text-purple-400 border-purple-500";
      default: return "bg-gray-500/20 text-gray-400 border-gray-500";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dataset Intelligence</h2>
          <p className="text-sm text-muted-foreground">
            Upload CSV, analyze data, get ML model suggestions with Python code
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowHistory(!showHistory)}
        >
          <FileText className="w-4 h-4 mr-2" />
          History ({history.length})
          {showHistory ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
        </Button>
      </div>

      {/* History Panel */}
      {showHistory && (
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle className="text-lg">Previous Analyses</CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <p className="text-muted-foreground text-sm">No previous analyses</p>
            ) : (
              <div className="space-y-2">
                {history.slice(0, 5).map((item) => (
                  <div
                    key={item._id || item.id}
                    className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{item.fileName}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.problemType} - {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getProblemBadgeColor(item.problemType)}>
                        {item.problemType}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => loadAnalysis(item._id || item.id)}
                      >
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteAnalysis(item._id || item.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Upload Section */}
      {!result && (
        <Card className="glass-card border-white/5">
          <CardHeader>
            <CardTitle>Upload Dataset</CardTitle>
            <CardDescription>Select a CSV file to analyze</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* File Input */}
            <div className="border-2 border-dashed border-white/10 rounded-lg p-8 text-center hover:border-violet-500/50 transition-colors">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
                id="csv-upload"
              />
              <label htmlFor="csv-upload" className="cursor-pointer">
                <Upload className="w-8 h-8 mx-auto mb-3 text-violet-500" />
                {selectedFile ? (
                  <div>
                    <p className="font-medium">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Click to select CSV file</p>
                )}
              </label>
            </div>

            {/* Target Column Input */}
            <div>
              <label className="text-sm text-muted-foreground block mb-2">
                Target Column (optional)
              </label>
              <input
                type="text"
                value={targetColumn}
                onChange={(e) => setTargetColumn(e.target.value)}
                placeholder="Leave empty to auto-detect last column"
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:border-violet-500 focus:outline-none"
              />
            </div>

            {/* Analyze Button */}
            <Button
              onClick={handleAnalyze}
              disabled={!selectedFile || isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Analyze Dataset
                </>
              )}
            </Button>

            {/* Error Display */}
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Results Section */}
      {result && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="glass-card border-white/5">
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground">Rows</p>
                <p className="text-2xl font-bold">{result.analysis.rowCount.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card className="glass-card border-white/5">
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground">Columns</p>
                <p className="text-2xl font-bold">{result.analysis.columnCount}</p>
              </CardContent>
            </Card>
            <Card className="glass-card border-white/5">
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground">Features</p>
                <p className="text-2xl font-bold">{result.analysis.features.length}</p>
              </CardContent>
            </Card>
            <Card className="glass-card border-white/5">
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground">Problem Type</p>
                <Badge className={getProblemBadgeColor(result.problemType)}>
                  {result.problemType}
                </Badge>
              </CardContent>
            </Card>
          </div>

          {/* Main Tabs */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="models">Models</TabsTrigger>
              <TabsTrigger value="code">Code</TabsTrigger>
              <TabsTrigger value="explanation">Explanation</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="mt-4">
              <Card className="glass-card border-white/5">
                <CardHeader>
                  <CardTitle>Dataset Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Column List */}
                  <div>
                    <h4 className="text-sm font-medium mb-2">Columns</h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {result.analysis.columns.map((col) => (
                        <div
                          key={col.name}
                          className="flex items-center justify-between p-2 bg-white/5 rounded"
                        >
                          <span className="font-mono text-sm">{col.name}</span>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className={
                                col.type === "numeric"
                                  ? "border-blue-500/50 text-blue-400"
                                  : col.type === "categorical"
                                  ? "border-green-500/50 text-green-400"
                                  : "border-gray-500/50 text-gray-400"
                              }
                            >
                              {col.type}
                            </Badge>
                            {col.missingCount > 0 && (
                              <span className="text-xs text-yellow-400">
                                {col.missingPercent}% missing
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Target & Features */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Target Column</h4>
                      <p className="font-mono text-violet-400">{result.analysis.targetColumn}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-2">Numeric Columns</h4>
                      <p className="text-sm text-muted-foreground">
                        {result.analysis.numericColumns.length}
                      </p>
                    </div>
                  </div>

                  {/* Missing Values */}
                  {result.analysis.missingValuesSummary.columnsWithMissing > 0 && (
                    <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                      <p className="text-sm text-yellow-400">
                        {result.analysis.missingValuesSummary.columnsWithMissing} columns have missing values
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Models Tab */}
            <TabsContent value="models" className="mt-4">
              <Card className="glass-card border-white/5">
                <CardHeader>
                  <CardTitle>Recommended Models</CardTitle>
                  <CardDescription>
                    Based on your data: {result.problemType}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.models.map((model, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-white/5 rounded-lg border border-white/10"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium">{model.name}</h4>
                          <p className="text-sm text-muted-foreground">{model.description}</p>
                        </div>
                        <Badge
                          className={
                            model.complexity === "low"
                              ? "bg-green-500/20 text-green-400"
                              : model.complexity === "medium"
                              ? "bg-yellow-500/20 text-yellow-400"
                              : "bg-red-500/20 text-red-400"
                          }
                        >
                          {model.complexity}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-3">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Pros</p>
                          <ul className="text-xs space-y-1">
                            {model.pros.slice(0, 3).map((pro, i) => (
                              <li key={i} className="text-green-400">+ {pro}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Cons</p>
                          <ul className="text-xs space-y-1">
                            {model.cons.slice(0, 3).map((con, i) => (
                              <li key={i} className="text-red-400">- {con}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Preprocessing Notes */}
                  {result.preprocessingNotes && result.preprocessingNotes.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium mb-2">Preprocessing Notes</h4>
                      <ul className="space-y-1">
                        {result.preprocessingNotes.map((note, idx) => (
                          <li key={idx} className="text-sm text-muted-foreground">
                            • {note}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Code Tab */}
            <TabsContent value="code" className="mt-4">
              <Card className="glass-card border-white/5">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Generated Python Code</CardTitle>
                      <CardDescription>
                        Production-ready scikit-learn code
                      </CardDescription>
                    </div>
                    <Button onClick={copyCode} variant="outline" size="sm">
                      {copiedCode ? (
                        <>
                          <Check className="w-4 h-4 mr-2" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-2" />
                          Copy Code
                        </>
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Requirements */}
                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground mb-2">Required packages:</p>
                    <code className="text-xs bg-white/10 px-2 py-1 rounded">
                      pip install {result.requirements?.join(" ") || "pandas numpy scikit-learn"}
                    </code>
                  </div>

                  {/* Code Block */}
                  <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-sm">
                    <code className="text-green-400">{result.code}</code>
                  </pre>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Explanation Tab */}
            <TabsContent value="explanation" className="mt-4">
              <Card className="glass-card border-white/5">
                <CardHeader>
                  <CardTitle>Step-by-Step Explanation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {result.explanation?.map((step, idx) => (
                      <div key={idx} className="flex gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center">
                          <span className="text-violet-400 font-bold">{idx + 1}</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{step.step}</h4>
                            <Badge
                              variant="outline"
                              className={
                                step.importance === "required"
                                  ? "border-red-500/50 text-red-400"
                                  : "border-gray-500/50 text-gray-400"
                              }
                            >
                              {step.importance}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* New Analysis Button */}
          <div className="flex justify-center">
            <Button variant="outline" onClick={clearResult}>
              Analyze Another Dataset
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MLAnalysisSection;