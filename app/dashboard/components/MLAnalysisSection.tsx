"use client";

import { useState, useCallback } from "react";
import { useMLAnalysis, MLAnalysisResult } from "@/app/dashboard/hooks/useMLAnalysis";
import { Upload, FileText, Code, Copy, Check, Trash2, Loader2, ChevronDown, ChevronUp, Sparkles, Brain } from "lucide-react";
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.name.endsWith(".csv")) {
      setSelectedFile(file);
    } else {
      alert("Please select a CSV file");
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      alert("Please select a CSV file");
      return;
    }
    await analyzeDataset(selectedFile, targetColumn || undefined);
  };

  const copyCode = useCallback(() => {
    if (result?.code) {
      navigator.clipboard.writeText(result.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  }, [result?.code]);

  useState(() => {
    loadHistory();
  });

  const getProblemBadgeColor = (type: string) => {
    switch (type) {
      case "classification": return "bg-emerald-500/20 text-emerald-400 border-emerald-500";
      case "regression": return "bg-cyan-500/20 text-cyan-400 border-cyan-500";
      case "clustering": return "bg-purple-500/20 text-purple-400 border-purple-500";
      default: return "bg-gray-500/20 text-gray-400 border-gray-500";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
            <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Dataset Intelligence</span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Upload CSV, analyze data, get ML model suggestions
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowHistory(!showHistory)}
          className="border-white/10">
          <FileText className="w-4 h-4 mr-2" />
          History ({history.length})
          {showHistory ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
        </Button>
      </div>

      {showHistory && (
        <Card className="neon-card border-0 rounded-xl">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: "var(--font-orbitron)" }}>
              <Brain className="w-4 h-4 text-cyan-400" />
              Previous Analyses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <p className="text-muted-foreground text-sm">No previous analyses</p>
            ) : (
              <div className="space-y-2">
                {history.slice(0, 5).map((item) => (
                  <div key={item._id || item.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/20 transition-all">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-cyan-400" />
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
                      <Button variant="ghost" size="sm" className="hover:text-cyan-400"
                        onClick={() => loadAnalysis(item._id || item.id)}>
                        View
                      </Button>
                      <Button variant="ghost" size="sm" className="hover:text-red-400"
                        onClick={() => deleteAnalysis(item._id || item.id)}>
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

      {!result && (
        <Card className="neon-card border-0 rounded-xl">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: "var(--font-orbitron)" }}>
              <Upload className="w-4 h-4 text-cyan-400" />
              Upload Dataset
            </CardTitle>
            <CardDescription>Select a CSV file to analyze</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-cyan-500/50 transition-all bg-white/[0.02]">
              <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" id="csv-upload" />
              <label htmlFor="csv-upload" className="cursor-pointer">
                <Upload className="w-10 h-10 mx-auto mb-3 text-cyan-400" />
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

            <div>
              <label className="text-sm text-muted-foreground block mb-2">Target Column (optional)</label>
              <input type="text" value={targetColumn}
                onChange={(e) => setTargetColumn(e.target.value)}
                placeholder="Leave empty to auto-detect last column"
                className="neon-input w-full px-4 py-2" />
            </div>

            <Button onClick={handleAnalyze} disabled={!selectedFile || isLoading}
              className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700">
              {isLoading ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</>
              ) : (
                <><Upload className="w-4 h-4 mr-2" /> Analyze Dataset</>
              )}
            </Button>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card className="neon-card border-0 rounded-xl">
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground mb-1">Rows</p>
                <p className="text-2xl font-bold text-cyan-400">{result.analysis.rowCount.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card className="neon-card border-0 rounded-xl">
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground mb-1">Columns</p>
                <p className="text-2xl font-bold text-purple-400">{result.analysis.columnCount}</p>
              </CardContent>
            </Card>
            <Card className="neon-card border-0 rounded-xl">
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground mb-1">Features</p>
                <p className="text-2xl font-bold text-emerald-400">{result.analysis.features.length}</p>
              </CardContent>
            </Card>
            <Card className="neon-card border-0 rounded-xl">
              <CardContent className="pt-4">
                <p className="text-xs text-muted-foreground mb-1">Problem Type</p>
                <Badge className={getProblemBadgeColor(result.problemType)}>
                  {result.problemType}
                </Badge>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-white/5 border border-white/10">
              <TabsTrigger value="overview" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">Overview</TabsTrigger>
              <TabsTrigger value="models" className="data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400">Models</TabsTrigger>
              <TabsTrigger value="code" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400">Code</TabsTrigger>
              <TabsTrigger value="explanation" className="data-[state=active]:bg-pink-500/20 data-[state=active]:text-pink-400">Explanation</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4">
              <Card className="neon-card border-0 rounded-xl">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2" style={{ fontFamily: "var(--font-orbitron)" }}>
                    <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Dataset Summary</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Columns</h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {result.analysis.columns.map((col) => (
                        <div key={col.name}
                          className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/5 hover:border-white/20 transition-colors">
                          <span className="font-mono text-sm">{col.name}</span>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline"
                              className={col.type === "numeric" ? "border-cyan-500/50 text-cyan-400"
                                : col.type === "categorical" ? "border-emerald-500/50 text-emerald-400"
                                : "border-gray-500/50 text-gray-400"}>
                              {col.type}
                            </Badge>
                            {col.missingCount > 0 && (
                              <span className="text-xs text-yellow-400">{col.missingPercent}% missing</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Target Column</h4>
                      <p className="font-mono text-cyan-400">{result.analysis.targetColumn}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-2">Numeric Columns</h4>
                      <p className="text-sm text-muted-foreground">{result.analysis.numericColumns.length}</p>
                    </div>
                  </div>

                  {result.analysis.missingValuesSummary.columnsWithMissing > 0 && (
                    <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                      <p className="text-sm text-yellow-400">
                        {result.analysis.missingValuesSummary.columnsWithMissing} columns have missing values
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="models" className="mt-4">
              <Card className="neon-card border-0 rounded-xl">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2" style={{ fontFamily: "var(--font-orbitron)" }}>
                    <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Recommended Models</span>
                  </CardTitle>
                  <CardDescription>Based on your data: {result.problemType}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.models.map((model, idx) => (
                    <div key={idx}
                      className="p-4 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/20 transition-all">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium">{model.name}</h4>
                          <p className="text-sm text-muted-foreground">{model.description}</p>
                        </div>
                        <Badge
                          className={model.complexity === "low" ? "bg-emerald-500/20 text-emerald-400"
                            : model.complexity === "medium" ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-red-500/20 text-red-400"}>
                          {model.complexity}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-3">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Pros</p>
                          <ul className="text-xs space-y-1">
                            {model.pros.slice(0, 3).map((pro, i) => (
                              <li key={i} className="text-emerald-400">+ {pro}</li>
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

                  {result.preprocessingNotes && result.preprocessingNotes.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium mb-2">Preprocessing Notes</h4>
                      <ul className="space-y-1">
                        {result.preprocessingNotes.map((note, idx) => (
                          <li key={idx} className="text-sm text-muted-foreground">• {note}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="code" className="mt-4">
              <Card className="neon-card border-0 rounded-xl">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2" style={{ fontFamily: "var(--font-orbitron)" }}>
                        <Code className="w-4 h-4 text-emerald-400" />
                        <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Generated Python Code</span>
                      </CardTitle>
                      <CardDescription>Production-ready scikit-learn code</CardDescription>
                    </div>
                    <Button onClick={copyCode} variant="outline" size="sm" className="border-white/10">
                      {copiedCode ? (
                        <><Check className="w-4 h-4 mr-2 text-emerald-400" /> Copied!</>
                      ) : (
                        <><Copy className="w-4 h-4 mr-2" /> Copy Code</>
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground mb-2">Required packages:</p>
                    <code className="text-xs bg-white/10 px-2 py-1 rounded text-cyan-400">
                      pip install {result.requirements?.join(" ") || "pandas numpy scikit-learn"}
                    </code>
                  </div>
                  <pre className="bg-slate-950 p-4 rounded-xl overflow-x-auto text-sm border border-white/5">
                    <code className="text-emerald-400">{result.code}</code>
                  </pre>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="explanation" className="mt-4">
              <Card className="neon-card border-0 rounded-xl">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2" style={{ fontFamily: "var(--font-orbitron)" }}>
                    <Sparkles className="w-4 h-4 text-pink-400" />
                    <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">Step-by-Step Explanation</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {result.explanation?.map((step, idx) => (
                      <div key={idx} className="flex gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-pink-500/30 to-purple-500/30 flex items-center justify-center border border-pink-500/30">
                          <span className="text-pink-400 font-bold text-sm">{idx + 1}</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{step.step}</h4>
                            <Badge variant="outline"
                              className={step.importance === "required"
                                ? "border-red-500/50 text-red-400"
                                : "border-gray-500/50 text-gray-400"}>
                              {step.importance}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-center">
            <Button variant="outline" onClick={clearResult} className="border-white/10">
              Analyze Another Dataset
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MLAnalysisSection;
