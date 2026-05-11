/**
 * Code Generator - ML Module
 * 
 * Generates production-ready Python code using scikit-learn.
 * Includes:
 * - Data loading and preprocessing
 * - Model training
 * - Evaluation
 * - Complete executable scripts
 */

export interface CodeGeneratorConfig {
  problemType: "classification" | "regression" | "clustering" | "unsupervised";
  modelName: string;
  datasetAnalysis: {
    fileName: string;
    targetColumn: string;
    features: string[];
    numericColumns: string[];
    categoricalColumns: string[];
    missingValuesSummary: { columnsWithMissing: number };
  };
}

export interface GeneratedCode {
  code: string;
  explanation: ExplanationStep[];
  requirements: string[];
  fileName: string;
}

export interface ExplanationStep {
  step: string;
  description: string;
  codeSnippet?: string;
  importance: "required" | "recommended" | "optional";
}

/**
 * Generate imports section
 */
function generateImports(config: CodeGeneratorConfig): string {
  const imports = [
    "import pandas as pd",
    "import numpy as np",
    "# For visualization (optional)",
    "import matplotlib.pyplot as plt",
    "import seaborn as sns",
  ];

  if (config.problemType === "classification") {
    imports.push(
      "from sklearn.model_selection import train_test_split",
      "from sklearn.preprocessing import StandardScaler, LabelEncoder",
      "from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, roc_auc_score",
    );

    if (config.modelName === "Logistic Regression" || config.modelName === "Linear Regression") {
      imports.push("from sklearn.linear_model import LogisticRegression");
    } else if (config.modelName === "Random Forest") {
      imports.push("from sklearn.ensemble import RandomForestClassifier");
    } else if (config.modelName.includes("Gradient Boosting") || config.modelName.includes("XGBoost") || config.modelName.includes("LightGBM")) {
      imports.push("from sklearn.ensemble import GradientBoostingClassifier");
    } else if (config.modelName === "Support Vector Machine (SVM)") {
      imports.push("from sklearn.svm import SVC");
    } else if (config.modelName === "Naive Bayes") {
      imports.push("from sklearn.naive_bayes import GaussianNB");
    } else {
      imports.push("from sklearn.ensemble import RandomForestClassifier");
    }
  } else if (config.problemType === "regression") {
    imports.push(
      "from sklearn.model_selection import train_test_split",
      "from sklearn.preprocessing import StandardScaler",
      "from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score",
    );

    if (config.modelName === "Linear Regression") {
      imports.push("from sklearn.linear_model import LinearRegression");
    } else if (config.modelName === "Random Forest Regressor") {
      imports.push("from sklearn.ensemble import RandomForestRegressor");
    } else if (config.modelName.includes("Gradient Boosting")) {
      imports.push("from sklearn.ensemble import GradientBoostingRegressor");
    } else if (config.modelName.includes("Ridge")) {
      imports.push("from sklearn.linear_model import Ridge");
    } else if (config.modelName.includes("Lasso")) {
      imports.push("from sklearn.linear_model import Lasso");
    } else {
      imports.push("from sklearn.ensemble import RandomForestRegressor");
    }
  } else {
    // Clustering
    imports.push(
      "from sklearn.preprocessing import StandardScaler",
      "from sklearn.cluster import KMeans, DBSCAN",
      "from sklearn.metrics import silhouette_score",
    );
  }

  return imports.join("\n");
}

/**
 * Generate data loading code
 */
function generateDataLoading(fileName: string): string {
  return `
# ============================================================
# 1. LOAD DATA
# ============================================================
# Load the dataset
data_path = "${fileName}"
df = pd.read_csv(data_path)

print(f"Dataset shape: {df.shape}")
print(f"Columns: {list(df.columns)}")
print(f"\\nFirst 5 rows:")
print(df.head())`;
}

/**
 * Generate data preprocessing code
 */
function generatePreprocessing(config: CodeGeneratorConfig): string {
  const { datasetAnalysis, problemType } = config;
  const { features, targetColumn, numericColumns, categoricalColumns } = datasetAnalysis;
  
  const featureList = features.length > 0 ? features.join(", ") : "feature1, feature2, ...";
  const targetVar = targetColumn;

  let code = `
# ============================================================
# 2. DATA PREPROCESSING
# ============================================================
# Separate features (X) and target (y)
X = df[[${featureList.length > 0 ? `"${features.join('", "')}"` : featureList}}]].copy()
y = df["${targetVar}"].copy()

# Handle missing values
print("\\nMissing values before imputation:")
print(X.isnull().sum())

`;

  // Missing value handling for numeric columns
  if (numericColumns.length > 0) {
    const numericFeatures = features.filter(f => numericColumns.includes(f));
    if (numericFeatures.length > 0) {
      code += `# Fill missing numeric values with median
for col in [${numericFeatures.map(f => `"${f}"`).join(", ")}]:
    if col in X.columns:
        X[col].fillna(X[col].median(), inplace=True)
`;
    }
  }

  // Missing value handling for categorical columns
  if (categoricalColumns.length > 0) {
    const catFeatures = features.filter(f => categoricalColumns.includes(f));
    if (catFeatures.length > 0) {
      code += `
# Fill missing categorical values with mode
for col in [${catFeatures.map(f => `"${f}"`).join(", ")}]:
    if col in X.columns:
        X[col].fillna(X[col].mode()[0], inplace=True)
`;
    }
  }

  // Encode target variable for classification
  if (problemType === "classification") {
    code += `
# Encode target variable
le = LabelEncoder()
y_encoded = le.fit_transform(y)
print(f"\\nClasses: {list(le.classes_)}")
`;
  } else {
    code += `
y_encoded = y.values
`;
  }

  // Feature scaling
  code += `
# Scale features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
print("\\nFeatures scaled successfully")
print(f"X_scaled shape: {X_scaled.shape}")`;

  return code;
}

/**
 * Generate train-test split code
 */
function generateTrainTestSplit(problemType: string): string {
  if (problemType === "classification" || problemType === "regression") {
    return `
# ============================================================
# 3. TRAIN-TEST SPLIT
# ============================================================
X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y_encoded, 
    test_size=0.2, 
    random_state=42,
    stratify=y_encoded if "${problemType}" == "classification" else None
)

print(f"Training set: {X_train.shape[0]} samples")
print(f"Test set: {X_test.shape[0]} samples")`;
  } else {
    return `
# ============================================================
# 3. FEATURE SCALING (for clustering)
# ============================================================
# Clustering doesn't require train-test split
# All data is used for pattern discovery
X_scaled = X_scaled  # Already scaled in preprocessing`;
  }
}

/**
 * Generate model training code
 */
function generateModelTraining(config: CodeGeneratorConfig): string {
  const { problemType, modelName } = config;

  let modelCode = `
# ============================================================
# 4. MODEL TRAINING
# ============================================================
`;

  if (modelName === "Logistic Regression") {
    modelCode += `
# Initialize and train Logistic Regression
model = LogisticRegression(
    max_iter=1000,
    random_state=42,
    class_weight='balanced'  # Handle imbalanced classes
)
model.fit(X_train, y_train)
print("Logistic Regression trained successfully!")
`;
  } else if (modelName === "Random Forest" || modelName === "Random Forest Regressor") {
    modelCode += `
# Initialize and train Random Forest
model = RandomForestClassifier(
    n_estimators=100,
    max_depth=10,
    random_state=42,
    n_jobs=-1
)
model.fit(X_train, y_train)
print("Random Forest trained successfully!")

# Feature importance
feature_importance = pd.DataFrame({
    'feature': [${config.datasetAnalysis.features.map(f => `"${f}"`).join(", ")}],
    'importance': model.feature_importances_
}).sort_values('importance', ascending=False)
print("\\nTop 10 Important Features:")
print(feature_importance.head(10))
`;
  } else if (modelName.includes("Gradient Boosting")) {
    modelCode += `
# Initialize and train Gradient Boosting
model = GradientBoostingClassifier(
    n_estimators=100,
    learning_rate=0.1,
    max_depth=5,
    random_state=42
)
model.fit(X_train, y_train)
print("Gradient Boosting trained successfully!")
`;
  } else if (modelName === "Support Vector Machine (SVM)") {
    modelCode += `
# Initialize and train SVM
model = SVC(
    kernel='rbf',
    probability=True,  # Enable probability estimates
    random_state=42
)
model.fit(X_train, y_train)
print("SVM trained successfully!")
`;
  } else if (modelName === "Naive Bayes") {
    modelCode += `
# Initialize and train Naive Bayes
model = GaussianNB()
model.fit(X_train, y_train)
print("Naive Bayes trained successfully!")
`;
  } else if (modelName === "Linear Regression") {
    modelCode += `
# Initialize and train Linear Regression
model = LinearRegression()
model.fit(X_train, y_train)
print("Linear Regression trained successfully!")

# Feature coefficients
coefficients = pd.DataFrame({
    'feature': [${config.datasetAnalysis.features.map(f => `"${f}"`).join(", ")}],
    'coefficient': model.coef_
}).sort_values('coefficient', key=abs, ascending=False)
print("\\nFeature Coefficients:")
print(coefficients)
`;
  } else if (modelName.includes("Ridge")) {
    modelCode += `
# Initialize and train Ridge Regression
model = Ridge(alpha=1.0, random_state=42)
model.fit(X_train, y_train)
print("Ridge Regression trained successfully!")
`;
  } else if (modelName.includes("Lasso")) {
    modelCode += `
# Initialize and train Lasso Regression
model = Lasso(alpha=1.0, random_state=42)
model.fit(X_train, y_train)
print("Lasso Regression trained successfully!")
`;
  } else if (modelName === "K-Means") {
    modelCode += `
# Initialize and train K-Means
model = KMeans(n_clusters=3, random_state=42, n_init=10)
cluster_labels = model.fit_predict(X_scaled)
print("K-Means trained successfully!")

# Add cluster labels to dataframe
df['cluster'] = cluster_labels
print(f"\\nCluster distribution:")
print(df['cluster'].value_counts())
`;
  } else {
    // Default fallback
    modelCode += `
# Initialize and train model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)
print("Model trained successfully!")
`;
  }

  return modelCode;
}

/**
 * Generate evaluation code
 */
function generateEvaluation(config: CodeGeneratorConfig): string {
  const { problemType } = config;

  if (problemType === "classification") {
    return `
# ============================================================
# 5. MODEL EVALUATION
# ============================================================
# Predictions
y_pred = model.predict(X_test)
y_pred_proba = model.predict_proba(X_test)[:, 1] if hasattr(model, 'predict_proba') else None

# Metrics
accuracy = accuracy_score(y_test, y_pred)
print(f"\\nAccuracy: {accuracy:.4f}")

# Classification Report
print("\\nClassification Report:")
print(classification_report(y_test, y_pred))

# Confusion Matrix
cm = confusion_matrix(y_test, y_pred)
print("\\nConfusion Matrix:")
print(cm)

# AUC-ROC (for binary classification)
if y_pred_proba is not None and len(np.unique(y_test)) == 2:
    auc = roc_auc_score(y_test, y_pred_proba)
    print(f"AUC-ROC: {auc:.4f}")

# Visualize confusion matrix
plt.figure(figsize=(8, 6))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
plt.title('Confusion Matrix')
plt.ylabel('Actual')
plt.xlabel('Predicted')
plt.tight_layout()
plt.show()
`;
  } else if (problemType === "regression") {
    return `
# ============================================================
# 5. MODEL EVALUATION
# ============================================================
# Predictions
y_pred = model.predict(X_test)

# Metrics
mse = mean_squared_error(y_test, y_pred)
mae = mean_absolute_error(y_test, y_pred)
r2 = r2_score(y_test, y_pred)
rmse = np.sqrt(mse)

print(f"\\nRegression Metrics:")
print(f"MSE:  {mse:.4f}")
print(f"MAE:  {mae:.4f}")
print(f"RMSE: {rmse:.4f}")
print(f"R²:   {r2:.4f}")

# Residual plot
residuals = y_test - y_pred
plt.figure(figsize=(10, 5))
plt.subplot(1, 2, 1)
plt.scatter(y_pred, residuals, alpha=0.5)
plt.xlabel('Predicted')
plt.ylabel('Residuals')
plt.title('Residual Plot')
plt.axhline(y=0, color='r', linestyle='--')

# Actual vs Predicted
plt.subplot(1, 2, 2)
plt.scatter(y_test, y_pred, alpha=0.5)
plt.xlabel('Actual')
plt.ylabel('Predicted')
plt.title('Actual vs Predicted')
plt.plot([y_test.min(), y_test.max()], [y_test.min(), y_test.max()], 'r--')
plt.tight_layout()
plt.show()
`;
  } else {
    return `
# ============================================================
# 5. CLUSTERING EVALUATION
# ============================================================
# Silhouette Score (higher is better, range -1 to 1)
silhouette = silhouette_score(X_scaled, cluster_labels)
print(f"\\nSilhouette Score: {silhouette:.4f}")

# Visualize clusters (using first 2 principal components for visualization)
from sklearn.decomposition import PCA

pca = PCA(n_components=2)
X_pca = pca.fit_transform(X_scaled)

plt.figure(figsize=(10, 6))
plt.scatter(X_pca[:, 0], X_pca[:, 1], c=cluster_labels, cmap='viridis', alpha=0.6)
plt.title('Cluster Visualization (PCA)')
plt.xlabel('PC1')
plt.ylabel('PC2')
plt.colorbar(label='Cluster')
plt.show()
`;
  }
}

/**
 * Generate prediction function
 */
function generatePredictionFunction(config: CodeGeneratorConfig): string {
  const { problemType } = config;

  if (problemType === "classification") {
    return `
# ============================================================
# 6. PREDICT NEW DATA
# ============================================================
def predict_new(new_data):
    """
    Predict class for new data points
    
    Args:
        new_data: DataFrame with same features as training data
    
    Returns:
        Predicted classes and probabilities
    """
    # Scale new data
    new_scaled = scaler.transform(new_data)
    
    # Predict
    predictions = model.predict(new_scaled)
    probabilities = model.predict_proba(new_scaled) if hasattr(model, 'predict_proba') else None
    
    return predictions, probabilities

# Example usage:
# new_sample = pd.DataFrame({...})
# pred, prob = predict_new(new_sample)
`;
  } else if (problemType === "regression") {
    return `
# ============================================================
# 6. PREDICT NEW DATA
# ============================================================
def predict_new(new_data):
    """
    Predict values for new data points
    
    Args:
        new_data: DataFrame with same features as training data
    
    Returns:
        Predicted values
    """
    # Scale new data
    new_scaled = scaler.transform(new_data)
    
    # Predict
    predictions = model.predict(new_scaled)
    
    return predictions

# Example usage:
# new_sample = pd.DataFrame({...})
# predictions = predict_new(new_sample)
`;
  } else {
    return `
# ============================================================
# 6. CLUSTER NEW DATA
# ============================================================
def cluster_new(new_data):
    """
    Assign clusters to new data points
    
    Args:
        new_data: DataFrame with same features as training data
    
    Returns:
        Cluster assignments
    """
    # Scale new data
    new_scaled = scaler.transform(new_data)
    
    # Predict clusters
    clusters = model.predict(new_scaled)
    
    return clusters

# Example usage:
# new_sample = pd.DataFrame({...})
# labels = cluster_new(new_sample)
`;
  }
}

/**
 * Generate complete code
 */
function generateCode(config: CodeGeneratorConfig): string {
  let code = `#!/usr/bin/env python3
"""
ML Pipeline for ${config.modelName}
Problem Type: ${config.problemType}
Generated by ResearchOS - Dataset Intelligence Module
"""

${generateImports(config)}
${generateDataLoading(config.datasetAnalysis.fileName)}
${generatePreprocessing(config)}
${generateTrainTestSplit(config.problemType)}
${generateModelTraining(config)}
${generateEvaluation(config)}
${generatePredictionFunction(config)}

print("\\n" + "="*50)
print("Pipeline completed successfully!")
print("="*50)
`;

  return code;
}

/**
 * Generate explanation steps
 */
function generateExplanation(config: CodeGeneratorConfig): ExplanationStep[] {
  const steps: ExplanationStep[] = [];

  steps.push({
    step: "1. Data Loading",
    description: "Load the CSV file into a pandas DataFrame for manipulation. This gives us access to the data in a structured format.",
    codeSnippet: "df = pd.read_csv('data.csv')",
    importance: "required",
  });

  steps.push({
    step: "2. Feature Selection",
    description: `Select features (X) and target variable (y). Features are [${config.datasetAnalysis.features.slice(0, 3).join(", ")}${config.datasetAnalysis.features.length > 3 ? "..." : ""}] and target is "${config.datasetAnalysis.targetColumn}".`,
    codeSnippet: 'X = df[features]; y = df[target]',
    importance: "required",
  });

  if (config.datasetAnalysis.missingValuesSummary.columnsWithMissing > 0) {
    steps.push({
      step: "3. Missing Value Imputation",
      description: "Handle missing values using median (numeric) or mode (categorical) imputation. This prevents errors during model training.",
      codeSnippet: "X.fillna(X.median(), inplace=True)",
      importance: "recommended",
    });
  }

  steps.push({
    step: "4. Feature Scaling",
    description: "Scale features using StandardScaler to normalize the range. Many ML algorithms perform better with scaled features.",
    codeSnippet: "scaler = StandardScaler(); X_scaled = scaler.fit_transform(X)",
    importance: "recommended",
  });

  steps.push({
    step: "5. Train-Test Split",
    description: "Split data into training (80%) and test (20%) sets. The test set is used to evaluate model performance on unseen data.",
    codeSnippet: "train_test_split(X, y, test_size=0.2)",
    importance: "required",
  });

  steps.push({
    step: `6. ${config.modelName} Training`,
    description: `Train the ${config.modelName} model on the training data. The model learns patterns from the features to predict the target.`,
    codeSnippet: "model.fit(X_train, y_train)",
    importance: "required",
  });

  if (config.problemType === "classification") {
    steps.push({
      step: "7. Model Evaluation (Classification)",
      description: "Evaluate using Accuracy, Precision, Recall, F1-Score, and AUC-ROC. These metrics tell us how well the model classifies data.",
      codeSnippet: "accuracy_score(y_test, y_pred)",
      importance: "required",
    });
  } else if (config.problemType === "regression") {
    steps.push({
      step: "7. Model Evaluation (Regression)",
      description: "Evaluate using MSE, MAE, RMSE, and R² Score. These metrics measure how close predictions are to actual values.",
      codeSnippet: "mean_squared_error(y_test, y_pred)",
      importance: "required",
    });
  } else {
    steps.push({
      step: "7. Cluster Evaluation",
      description: "Evaluate clustering using Silhouette Score which measures cluster cohesion and separation.",
      codeSnippet: "silhouette_score(X_scaled, labels)",
      importance: "required",
    });
  }

  steps.push({
    step: "8. Prediction Function",
    description: "Create a reusable function to predict new data. This allows deploying the model for real-world predictions.",
    codeSnippet: "model.predict(new_data)",
    importance: "recommended",
  });

  return steps;
}

/**
 * Get required Python packages
 */
function getRequirements(config: CodeGeneratorConfig): string[] {
  const packages = ["pandas", "numpy", "matplotlib", "seaborn", "scikit-learn"];

  if (config.modelName.includes("XGBoost")) {
    packages.push("xgboost");
  }
  if (config.modelName.includes("LightGBM")) {
    packages.push("lightgbm");
  }

  return packages;
}

/**
 * Main function to generate complete code and explanation
 */
export function generateMLCode(config: CodeGeneratorConfig): GeneratedCode {
  const code = generateCode(config);
  const explanation = generateExplanation(config);
  const requirements = getRequirements(config);

  // Generate file name
  const baseName = config.datasetAnalysis.fileName.replace(".csv", "").replace(/[^a-zA-Z0-9]/g, "_");
  const fileName = `${baseName}_${config.problemType}_${config.modelName.toLowerCase().replace(/[^a-z0-9]/g, "_")}.py`;

  return {
    code,
    explanation,
    requirements,
    fileName,
  };
}

export default { generateMLCode };