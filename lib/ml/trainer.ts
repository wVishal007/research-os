import { RandomForestClassifier, RandomForestRegression } from "ml-random-forest";
const SVM = require("ml-svm");
const { GaussianNB, MultinomialNB } = require("ml-naivebayes");
const LogisticRegression = require("ml-logistic-regression");
const { SimpleLinearRegression } = require("ml-regression-simple-linear");
const MultivariateLinearRegression = require("ml-regression-multivariate-linear");
const KNN = require("ml-knn");
const { ConfusionMatrix } = require("ml-confusion-matrix");

export interface TrainRequest {
  headers: string[];
  rows: any[][];
  targetColumn: string;
  modelName: string;
  problemType: "classification" | "regression";
  hyperparameters?: Record<string, any>;
  testSplit?: number;
}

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
  crossValScore?: number;
}

function encodeLabels(values: string[]): number[] {
  const unique = [...new Set(values)];
  const map = new Map(unique.map((v, i) => [v, i]));
  return values.map((v) => map.get(v)!);
}

function oneHotEncode(values: string[], allCategories?: string[]): number[][] {
  const unique = allCategories || [...new Set(values)];
  const map = new Map(unique.map((v, i) => [v, i]));
  return values.map((v) => {
    const row = new Array(unique.length).fill(0);
    const idx = map.get(v);
    if (idx !== undefined) row[idx] = 1;
    return row;
  });
}

function trainTestSplit(features: number[][], labels: number[], testRatio: number) {
  const n = features.length;
  const indices = Array.from({ length: n }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const splitIdx = Math.floor(n * (1 - testRatio));
  const trainIdx = indices.slice(0, splitIdx);
  const testIdx = indices.slice(splitIdx);
  return {
    trainFeatures: trainIdx.map((i) => features[i]),
    trainLabels: trainIdx.map((i) => labels[i]),
    testFeatures: testIdx.map((i) => features[i]),
    testLabels: testIdx.map((i) => labels[i]),
  };
}

function standardScaler(data: number[][]): number[][] {
  const n = data.length;
  if (n === 0) return data;
  const dims = data[0].length;
  const means = new Array(dims).fill(0);
  const stds = new Array(dims).fill(0);
  for (let j = 0; j < dims; j++) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += data[i][j];
    means[j] = sum / n;
    let sqSum = 0;
    for (let i = 0; i < n; i++) sqSum += (data[i][j] - means[j]) ** 2;
    stds[j] = Math.sqrt(sqSum / n) || 1;
  }
  return data.map((row) => row.map((v, j) => (v - means[j]) / stds[j]));
}

function computeMean(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function decodeLabels(encoded: number[], originalValues: string[]): string[] {
  const unique = [...new Set(originalValues)];
  return encoded.map((i) => unique[i] || String(i));
}

export function trainModel(request: TrainRequest): TrainingMetrics {
  const { headers, rows, targetColumn, modelName, problemType, testSplit = 0.2 } = request;

  const targetIdx = headers.indexOf(targetColumn);
  if (targetIdx === -1) throw new Error(`Target column "${targetColumn}" not found`);

  const featureHeaders = headers.filter((_, i) => i !== targetIdx);
  const featureIndices = featureHeaders.map((h) => headers.indexOf(h));

  const n = rows.length;
  const usableRows = rows.filter((r) => r[targetIdx] !== null && r[targetIdx] !== undefined && r[targetIdx] !== "");
  if (usableRows.length < 10) throw new Error("Not enough data rows with non-null target values");

  const rawFeatures: (number | string)[][] = usableRows.map((r) =>
    featureIndices.map((fi) => r[fi])
  );
  const rawLabels: (number | string)[] = usableRows.map((r) => r[targetIdx]);

  const numericCols = featureHeaders.map((_, ci) => {
    const colVals = rawFeatures.map((r) => r[ci]);
    return colVals.every((v) => typeof v === "number" || (!isNaN(Number(v)) && v !== ""));
  });

  const encodedFeatures: number[][] = rawFeatures.map((row) => {
    return row.flatMap((v, ci) => {
      if (numericCols[ci]) {
        const num = typeof v === "number" ? v : parseFloat(String(v));
        return isNaN(num) ? [0] : [num];
      } else {
        return oneHotEncode([String(v)], undefined)[0];
      }
    });
  });

  const isNumericTarget = rawLabels.every(
    (v) => typeof v === "number" || (!isNaN(Number(v)) && v !== "")
  );
  const encodedLabels: number[] = isNumericTarget
    ? rawLabels.map((v) => (typeof v === "number" ? v : parseFloat(String(v))))
    : encodeLabels(rawLabels.map(String));

  const uniqueClasses = isNumericTarget ? [] : [...new Set(rawLabels.map(String))];

  const scaledFeatures = standardScaler(encodedFeatures);

  const split = trainTestSplit(scaledFeatures, encodedLabels, testSplit);

  const startTime = performance.now();
  let trainingTime: number;
  let predictions: number[];
  const modelKey = modelName.toLowerCase().replace(/[^a-z0-9]/g, "");

  try {
    if (problemType === "classification" || !isNumericTarget) {
      if (modelKey.includes("randomforest") || modelKey.includes("forest")) {
        const rf = new RandomForestClassifier({
          nEstimators: request.hyperparameters?.nEstimators || 100,
          treeOptions: { maxDepth: request.hyperparameters?.maxDepth },
          seed: 42,
        });
        rf.train(split.trainFeatures, split.trainLabels);
        predictions = rf.predict(split.testFeatures);
        trainingTime = (performance.now() - startTime) / 1000;
      } else if (modelKey.includes("svm") || modelKey.includes("supportvector")) {
        const svm = new SVM({
          kernel: request.hyperparameters?.kernel || "rbf",
          C: request.hyperparameters?.C || 1.0,
          sigma: request.hyperparameters?.sigma || 0.5,
        });
        svm.train(split.trainFeatures, split.trainLabels);
        predictions = svm.predict(split.testFeatures);
        trainingTime = (performance.now() - startTime) / 1000;
      } else if (modelKey.includes("naivebayes") || modelKey.includes("bayes")) {
        const nb = new GaussianNB();
        nb.train(split.trainFeatures, split.trainLabels);
        predictions = nb.predict(split.testFeatures);
        trainingTime = (performance.now() - startTime) / 1000;
      } else if (modelKey.includes("logistic") || modelKey.includes("logreg")) {
        const lr = new LogisticRegression({
          numSteps: request.hyperparameters?.numSteps || 1000,
          learningRate: request.hyperparameters?.learningRate || 0.01,
        });
        lr.train(split.trainFeatures, split.trainLabels);
        predictions = lr.predict(split.testFeatures);
        trainingTime = (performance.now() - startTime) / 1000;
      } else if (modelKey.includes("knn") || modelKey.includes("kneighbors")) {
        const k = request.hyperparameters?.k || Math.min(5, Math.floor(Math.sqrt(split.trainFeatures.length)));
        const knn = new KNN(split.trainFeatures, split.trainLabels, { k });
        predictions = split.testFeatures.map((f) => knn.predict(f));
        trainingTime = (performance.now() - startTime) / 1000;
      } else {
        const rf = new RandomForestClassifier({ nEstimators: 100, seed: 42 });
        rf.train(split.trainFeatures, split.trainLabels);
        predictions = rf.predict(split.testFeatures);
        trainingTime = (performance.now() - startTime) / 1000;
      }

      return {
        ...buildClassificationMetrics(predictions, split.testLabels, uniqueClasses),
        trainingTime,
        trainSize: split.trainFeatures.length,
        testSize: split.testFeatures.length,
        modelName,
        problemType: "classification",
      };
    } else {
      if (modelKey.includes("randomforest") || modelKey.includes("forest")) {
        const rf = new RandomForestRegression({
          nEstimators: request.hyperparameters?.nEstimators || 100,
          treeOptions: { maxDepth: request.hyperparameters?.maxDepth },
          seed: 42,
        });
        rf.train(split.trainFeatures, split.trainLabels);
        predictions = rf.predict(split.testFeatures);
        trainingTime = (performance.now() - startTime) / 1000;
      } else if (modelKey.includes("linear") || modelKey.includes("ridge") || modelKey.includes("lasso")) {
        if (split.trainFeatures[0].length === 1) {
          const slr = new SimpleLinearRegression(
            split.trainFeatures.map((f) => f[0]),
            split.trainLabels
          );
          predictions = split.testFeatures.map((f) => slr.predict(f[0]));
        } else {
          const mlr = new MultivariateLinearRegression(split.trainFeatures, split.trainLabels);
          predictions = mlr.predict(split.testFeatures).map((v: number[]) => v[0]);
        }
        trainingTime = (performance.now() - startTime) / 1000;
      } else if (modelKey.includes("svm") || modelKey.includes("svr")) {
        const svr = new SVM({
          kernel: request.hyperparameters?.kernel || "rbf",
          C: request.hyperparameters?.C || 1.0,
          sigma: request.hyperparameters?.sigma || 0.5,
        });
        svr.train(split.trainFeatures, split.trainLabels);
        predictions = svr.predict(split.testFeatures);
        trainingTime = (performance.now() - startTime) / 1000;
      } else {
        if (split.trainFeatures[0].length === 1) {
          const slr = new SimpleLinearRegression(
            split.trainFeatures.map((f) => f[0]),
            split.trainLabels
          );
          predictions = split.testFeatures.map((f) => slr.predict(f[0]));
        } else {
          const mlr = new MultivariateLinearRegression(split.trainFeatures, split.trainLabels);
          predictions = mlr.predict(split.testFeatures).map((v: number[]) => v[0]);
        }
        trainingTime = (performance.now() - startTime) / 1000;
      }

      return {
        ...buildRegressionMetrics(predictions, split.testLabels),
        trainingTime,
        trainSize: split.trainFeatures.length,
        testSize: split.testFeatures.length,
        modelName,
        problemType: "regression",
      };
    }
  } catch (error: any) {
    throw new Error(`Training failed: ${error.message}`);
  }
}

function buildClassificationMetrics(
  predictions: number[],
  actual: number[],
  classLabels: string[]
): Partial<TrainingMetrics> {
  const n = predictions.length;
  const correct = predictions.filter((p, i) => p === actual[i]).length;
  const accuracy = correct / n;

  const uniqueClasses = classLabels.length > 0
    ? classLabels.map((_, i) => i)
    : [...new Set([...actual, ...predictions])].sort();

  const nClasses = uniqueClasses.length;

  const confusionMatrix: number[][] = Array.from({ length: nClasses }, () => new Array(nClasses).fill(0));
  for (let i = 0; i < n; i++) {
    const a = actual[i];
    const p = predictions[i];
    const ai = uniqueClasses.indexOf(a);
    const pi = uniqueClasses.indexOf(p);
    if (ai >= 0 && pi >= 0) confusionMatrix[ai][pi]++;
  }

  const precision: Record<string, number> = {};
  const recall: Record<string, number> = {};
  const f1Score: Record<string, number> = {};
  let avgPrecision = 0;
  let avgRecall = 0;
  let avgF1 = 0;

  for (let i = 0; i < nClasses; i++) {
    const tp = confusionMatrix[i][i];
    const fp = confusionMatrix.reduce((sum, row, ri) => sum + (ri !== i ? row[i] : 0), 0);
    const fn = confusionMatrix[i].reduce((sum, v, ci) => sum + (ci !== i ? v : 0), 0);
    const label = classLabels[i] || String(uniqueClasses[i]);

    precision[label] = tp + fp > 0 ? tp / (tp + fp) : 0;
    recall[label] = tp + fn > 0 ? tp / (tp + fn) : 0;
    f1Score[label] = precision[label] + recall[label] > 0
      ? 2 * (precision[label] * recall[label]) / (precision[label] + recall[label])
      : 0;

    avgPrecision += precision[label];
    avgRecall += recall[label];
    avgF1 += f1Score[label];
  }

  return {
    accuracy,
    precision: { ...precision, macro_avg: avgPrecision / nClasses },
    recall: { ...recall, macro_avg: avgRecall / nClasses },
    f1Score: { ...f1Score, macro_avg: avgF1 / nClasses },
    confusionMatrix,
    confusionLabels: classLabels.length > 0 ? classLabels : uniqueClasses.map(String),
  };
}

function buildRegressionMetrics(
  predictions: number[],
  actual: number[]
): Partial<TrainingMetrics> {
  const n = predictions.length;
  const residuals = predictions.map((p, i) => p - actual[i]);
  const mse = residuals.reduce((sum, r) => sum + r * r, 0) / n;
  const mae = residuals.reduce((sum, r) => sum + Math.abs(r), 0) / n;
  const rmse = Math.sqrt(mse);
  const meanActual = actual.reduce((a, b) => a + b, 0) / n;
  const ssRes = residuals.reduce((sum, r) => sum + r * r, 0);
  const ssTot = actual.reduce((sum, v) => sum + (v - meanActual) ** 2, 0);
  const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 0;

  return { mse, mae, rmse, r2 };
}
