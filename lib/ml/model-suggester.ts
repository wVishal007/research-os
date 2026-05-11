/**
 * Model Suggester - ML Module
 * 
 * Detects ML problem type and suggests appropriate models.
 * Considers:
 * - Target column type (numeric vs categorical)
 * - Number of unique values in target
 * - Dataset size
 * - Feature types
 */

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

/**
 * Analyze target column to determine problem type
 */
function analyzeTargetColumn(
  targetColumn: string,
  columns: { name: string; type: string; uniqueValues: number; rowCount: number }[]
): {
  type: ProblemAnalysis["type"];
  subType: string;
  reasoning: string[];
} {
  const col = columns.find(c => c.name === targetColumn);
  if (!col) {
    return {
      type: "unsupervised",
      subType: "exploration",
      reasoning: ["Target column not found, treating as unsupervised problem"],
    };
  }

  const { type, uniqueValues, rowCount } = col;
  const uniqueRatio = uniqueValues / rowCount;

  // Classification detection
  if (type === "categorical" || type === "boolean") {
    if (uniqueValues === 2) {
      return {
        type: "classification",
        subType: "binary",
        reasoning: [
          `Target "${targetColumn}" has exactly 2 unique values (binary classification)`,
          `Column type: ${type}`,
          `Unique values: ${uniqueValues} out of ${rowCount} rows`,
        ],
      };
    } else if (uniqueValues < 20) {
      return {
        type: "classification",
        subType: "multi-class",
        reasoning: [
          `Target "${targetColumn}" is categorical with ${uniqueValues} classes`,
          `Multi-class classification problem detected`,
          `Unique values: ${uniqueValues}`,
        ],
      };
    } else {
      return {
        type: "regression",
        subType: "continuous",
        reasoning: [
          `Target "${targetColumn}" has too many unique values (${uniqueValues}) for classification`,
          `Treating as continuous target for regression`,
        ],
      };
    }
  }

  // Numeric target = regression
  if (type === "numeric") {
    return {
      type: "regression",
      subType: "continuous",
      reasoning: [
        `Target "${targetColumn}" is numeric (regression)`,
        `Unique values: ${uniqueValues}`,
        `Numeric targets require regression models`,
      ],
    };
  }

  // Default to unsupervised
  return {
    type: "unsupervised",
    subType: "clustering",
    reasoning: [
      `Target column type is "${type}"`,
      `Falling back to unsupervised clustering`,
    ],
  };
}

/**
 * Get classification model suggestions
 */
function getClassificationModels(problemSubType: string, datasetSize: number): ModelSuggestion[] {
  const models: ModelSuggestion[] = [
    {
      name: "Logistic Regression",
      description: "Simple linear model for binary classification",
      pros: [
        "Fast training and prediction",
        "Highly interpretable (coefficients show feature importance)",
        "Works well with linearly separable data",
        "Regularization helps prevent overfitting",
      ],
      cons: [
        "Cannot capture complex non-linear relationships",
        "Requires feature scaling",
        "May underperform on complex datasets",
      ],
      useCases: [
        "Spam detection",
        "Customer churn prediction",
        "Medical diagnosis (simple cases)",
      ],
      complexity: "low",
      suitableFor: ["linearly separable data", "balanced classes", "fast baseline"],
    },
    {
      name: "Random Forest",
      description: "Ensemble of decision trees for robust classification",
      pros: [
        "Handles non-linear relationships well",
        "Resistant to overfitting",
        "Handles missing values and mixed feature types",
        "Feature importance rankings",
      ],
      cons: [
        "Can be slow with many trees",
        "Less interpretable than single tree",
        "May overfit on noisy data",
      ],
      useCases: [
        "Credit scoring",
        "Fraud detection",
        "Medical diagnosis",
      ],
      complexity: "medium",
      suitableFor: ["mixed feature types", "medium-sized datasets", "complex relationships"],
    },
    {
      name: "Gradient Boosting (XGBoost/LightGBM)",
      description: "Sequential ensemble that corrects previous errors",
      pros: [
        "State-of-the-art accuracy on many tasks",
        "Handles sparse data efficiently",
        "Built-in feature selection",
        "Excellent with structured data",
      ],
      cons: [
        "Computationally intensive",
        "Requires careful hyperparameter tuning",
        "Prone to overfitting if not regularized",
      ],
      useCases: [
        "Kaggle competitions",
        "Recommendation systems",
        "Risk assessment",
      ],
      complexity: "high",
      suitableFor: ["high accuracy requirements", "structured data", "competition use"],
    },
    {
      name: "Support Vector Machine (SVM)",
      description: "Finds optimal hyperplane to separate classes",
      pros: [
        "Effective in high-dimensional spaces",
        "Memory efficient (uses support vectors)",
        "Works well with clear margin of separation",
      ],
      cons: [
        "Slow training on large datasets",
        "Requires feature scaling",
        "Kernel selection can be tricky",
      ],
      useCases: [
        "Image classification",
        "Text categorization",
        "Bioinformatics",
      ],
      complexity: "medium",
      suitableFor: ["high-dimensional data", "clear class separation", "small-medium datasets"],
    },
    {
      name: "Naive Bayes",
      description: "Probabilistic classifier based on Bayes' theorem",
      pros: [
        "Extremely fast training and prediction",
        "Works well with high-dimensional data",
        "Handles multi-class naturally",
        "Good for text classification",
      ],
      cons: [
        "Assumes feature independence (often violated)",
        "May underperform on complex relationships",
        "Probability estimates not reliable",
      ],
      useCases: [
        "Spam filtering",
        "Sentiment analysis",
        "Document categorization",
      ],
      complexity: "low",
      suitableFor: ["text data", "speed-critical applications", "baseline models"],
    },
  ];

  if (problemSubType === "binary") {
    return models;
  }

  // Multi-class: add multi-class specific suggestions
  return [
    ...models.slice(0, 2), // Logistic Regression, Random Forest
    {
      name: "Multi-class Logistic Regression",
      description: "Extended logistic regression for multiple classes",
      pros: [
        "Simple and interpretable",
        "Fast training",
        "Outputs probability estimates",
      ],
      cons: [
        "Linear decision boundaries",
        "Requires feature scaling",
      ],
      useCases: [
        "Multi-category classification",
        "Quick baseline for multi-class",
      ],
      complexity: "low",
      suitableFor: ["multi-class", "fast baseline"],
    },
    ...models.slice(2),
  ];
}

/**
 * Get regression model suggestions
 */
function getRegressionModels(datasetSize: number): ModelSuggestion[] {
  return [
    {
      name: "Linear Regression",
      description: "Simple linear model predicting continuous output",
      pros: [
        "Simple and interpretable",
        "Fast training",
        "Good baseline model",
        "Coefficients show feature impact",
      ],
      cons: [
        "Assumes linear relationships",
        "Sensitive to outliers",
        "Cannot capture complex patterns",
      ],
      useCases: [
        "Price prediction",
        "Trend analysis",
        "Simple forecasting",
      ],
      complexity: "low",
      suitableFor: ["linear relationships", "baseline", "interpretability required"],
    },
    {
      name: "Random Forest Regressor",
      description: "Ensemble of trees for regression tasks",
      pros: [
        "Handles non-linear relationships",
        "Robust to outliers",
        "Feature importance rankings",
        "No feature scaling required",
      ],
      cons: [
        "Less interpretable than linear models",
        "Can overfit on noisy data",
      ],
      useCases: [
        "Housing price prediction",
        "Demand forecasting",
        "Risk scoring",
      ],
      complexity: "medium",
      suitableFor: ["non-linear data", "mixed feature types", "robust predictions"],
    },
    {
      name: "Gradient Boosting Regressor",
      description: "Sequential ensemble for regression",
      pros: [
        "State-of-the-art accuracy",
        "Handles complex patterns",
        "Built-in regularization",
      ],
      cons: [
        "Computationally expensive",
        "Requires tuning",
        "May overfit",
      ],
      useCases: [
        "Advanced forecasting",
        "Financial modeling",
        "Kaggle competitions",
      ],
      complexity: "high",
      suitableFor: ["high accuracy", "structured data", "competition use"],
    },
    {
      name: "Ridge/Lasso Regression",
      description: "Regularized linear regression",
      pros: [
        "Prevents overfitting with regularization",
        "Lasso performs feature selection",
        "Interpretable coefficients",
      ],
      cons: [
        "Assumes linearity",
        "Alpha parameter needs tuning",
      ],
      useCases: [
        "High-dimensional data",
        "Feature selection",
        "Multicollinearity handling",
      ],
      complexity: "low",
      suitableFor: ["many features", "regularization needed", "interpretability"],
    },
  ];
}

/**
 * Get clustering model suggestions
 */
function getClusteringModels(): ModelSuggestion[] {
  return [
    {
      name: "K-Means",
      description: "Partitions data into K clusters by minimizing variance",
      pros: [
        "Simple and efficient",
        "Works well with spherical clusters",
        "Scalable to large datasets",
      ],
      cons: [
        "Requires K to be specified",
        "Sensitive to initialization",
        "Assumes equal cluster sizes",
      ],
      useCases: [
        "Customer segmentation",
        "Image compression",
        "Anomaly detection",
      ],
      complexity: "low",
      suitableFor: ["unknown cluster count", "large datasets", "quick exploration"],
    },
    {
      name: "DBSCAN",
      description: "Density-based clustering that finds arbitrary shaped clusters",
      pros: [
        "Finds clusters of arbitrary shape",
        "Identifies outliers as noise",
        "No need to specify K",
      ],
      cons: [
        "Sensitive to eps parameter",
        "Struggles with varying densities",
      ],
      useCases: [
        "Anomaly detection",
        "Geographic clustering",
        "Natural cluster discovery",
      ],
      complexity: "medium",
      suitableFor: ["unknown cluster count", "outlier detection", "density-based"],
    },
    {
      name: "Hierarchical Clustering",
      description: "Builds hierarchy of clusters (dendrogram)",
      pros: [
        "No need to specify K",
        "Produces dendrogram for analysis",
        "Captures hierarchical relationships",
      ],
      cons: [
        "Computationally expensive",
        "Memory intensive",
      ],
      useCases: [
        "Taxonomy creation",
        "Document organization",
        "Gene clustering",
      ],
      complexity: "medium",
      suitableFor: ["hierarchical data", "dendrogram analysis", "small-medium datasets"],
    },
  ];
}

/**
 * Main function to suggest models based on analysis
 */
export function suggestModels(
  datasetAnalysis: {
    targetColumn: string;
    columns: { name: string; type: string; uniqueValues: number; missingCount: number }[];
    rowCount: number;
    numericColumns: string[];
    categoricalColumns: string[];
    missingValuesSummary: { totalMissing: number };
  }
): ProblemAnalysis {
  const { targetColumn, columns, rowCount, numericColumns, categoricalColumns, missingValuesSummary } = datasetAnalysis;

  // Format columns for analysis
  const formattedColumns = columns.map(c => ({
    name: c.name,
    type: c.type,
    uniqueValues: c.uniqueValues,
    rowCount,
  }));

  // Analyze problem type
  const { type, subType, reasoning } = analyzeTargetColumn(targetColumn, formattedColumns);

  // Get appropriate models
  let recommendedModels: ModelSuggestion[];
  let evaluationMetrics: string[];
  let preprocessingNotes: string[] = [];

  // Preprocessing suggestions based on data
  if (missingValuesSummary.totalMissing > 0) {
    preprocessingNotes.push("Handle missing values: consider mean/median imputation for numeric, mode for categorical");
  }
  if (categoricalColumns.length > 0) {
    preprocessingNotes.push("Encode categorical variables: use One-Hot Encoding or Label Encoding");
  }
  if (numericColumns.length > 0) {
    preprocessingNotes.push("Scale numeric features: StandardScaler or MinMaxScaler");
  }

  // Add problem-specific preprocessing
  if (type === "classification") {
    preprocessingNotes.push("Split data: train_test_split with stratification for imbalanced classes");
    preprocessingNotes.push("Consider class balancing if classes are imbalanced");
  } else if (type === "regression") {
    preprocessingNotes.push("Split data: train_test_split (typically 80/20 or 70/30)");
    preprocessingNotes.push("Check for outliers that may affect regression");
  } else {
    preprocessingNotes.push("No target variable - unsupervised learning");
    preprocessingNotes.push("Consider scaling all features for clustering algorithms");
  }

  switch (type) {
    case "classification":
      recommendedModels = getClassificationModels(subType, rowCount);
      evaluationMetrics = [
        "Accuracy - overall correctness",
        "Precision - positive predictive value",
        "Recall - sensitivity",
        "F1 Score - harmonic mean of precision/recall",
        "AUC-ROC - discrimination ability",
      ];
      break;

    case "regression":
      recommendedModels = getRegressionModels(rowCount);
      evaluationMetrics = [
        "MSE (Mean Squared Error) - penalizes large errors",
        "MAE (Mean Absolute Error) - robust to outliers",
        "R² Score - variance explained",
        "RMSE - root mean squared error",
      ];
      break;

    case "clustering":
    case "unsupervised":
      recommendedModels = getClusteringModels();
      evaluationMetrics = [
        "Silhouette Score - cluster cohesion",
        "Davies-Bouldin Index - cluster separation",
        "Inertia - within-cluster sum of squares",
      ];
      break;

    default:
      recommendedModels = [];
      evaluationMetrics = [];
  }

  return {
    type,
    subType,
    reasoning,
    recommendedModels,
    preprocessingNotes,
    evaluationMetrics,
  };
}

export default { suggestModels };