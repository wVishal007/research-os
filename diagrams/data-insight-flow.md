# Data Insight Flow

```mermaid
flowchart TD
    %% Input
    subgraph Input["Input Layer"]
        Upload[CSV File Upload]
        DragDrop[Drag & Drop Zone]
        FileInput[File Input]
    end

    %% Parsing
    subgraph Parser["Parser Layer"]
        PapaParse[Papaparse Parser]
        Validation[File Validation]
        Encoding[Encoding Detection]
    end

    %% Analysis
    subgraph Analysis["Analysis Engine"]
        Profiler[Data Profiler]
        ColumnTypes[Column Type Detection]
        Stats[Statistics Calculator]
    end

    %% Quality
    subgraph Quality["Data Quality"]
        Missing[Missing Value Detection]
        Duplicates[Duplicate Detection]
        Issues[Data Issues List]
    end

    %% Visualization
    subgraph Viz["Visualization Engine"]
        Charts[Recharts Library]
        BarChart[Bar Charts]
        LineChart[Line Charts]
        ScatterChart[Scatter Plots]
        Heatmap[Heatmap Matrix]
        Histogram[Histograms]
    end

    %% Statistics
    subgraph Stats["Statistical Analysis"]
        Outliers[Outlier Detection<br/>IQR + Z-Score]
        Correlations[Correlation Analysis]
        Distribution[Distribution Analysis]
    end

    %% AI Insights
    subgraph AI["AI Insights"]
        InsightsGen[Insights Generator]
        Summary[AI Summary]
    end

    %% Output
    subgraph Output["Output Layer"]
        SummaryCards[Summary Cards]
        QualityReport[Quality Report]
        VizGrid[Visualization Grid]
        InsightsPanel[Insights Panel]
    end

    %% Connections
    Upload --> DragDrop
    DragDrop --> FileInput
    FileInput --> PapaParse
    
    PapaParse --> Validation
    Validation -->|Valid| Encoding
    Validation -->|Invalid| Issues
    
    Encoding --> Profiler
    Profiler --> ColumnTypes
    ColumnTypes --> Stats
    
    Stats --> Missing
    Missing --> Duplicates
    Duplicates --> Issues
    
    ColumnTypes --> Charts
    
    Charts --> BarChart
    Charts --> LineChart
    Charts --> ScatterChart
    Charts --> Histogram
    
    Stats --> Correlations
    Correlations --> Heatmap
    
    Stats --> Outliers
    Outliers --> InsightsGen
    
    Correlations --> InsightsGen
    Issues --> InsightsGen
    
    InsightsGen --> Summary
    
    Issues --> SummaryCards
    Stats --> SummaryCards
    ColumnTypes --> SummaryCards
    
    Issues --> QualityReport
    Missing --> QualityReport
    Duplicates --> QualityReport
    
    BarChart --> VizGrid
    LineChart --> VizGrid
    ScatterChart --> VizGrid
    Histogram --> VizGrid
    Heatmap --> VizGrid
    
    Summary --> InsightsPanel
    
    %% Styling
    classDef input fill:#cdf,stroke:#333,stroke-width:2px
    classDef parser fill:#fcf,stroke:#333,stroke-width:2px
    classDef analysis fill:#ccf,stroke:#333,stroke-width:2px
    classDef quality fill:#fcc,stroke:#333,stroke-width:2px
    classDef viz fill:#cfc,stroke:#333,stroke-width:2px
    classDef stats fill:#cff,stroke:#333,stroke-width:2px
    classDef ai fill:#fc9,stroke:#333,stroke-width:2px
    classDef output fill:#9cf,stroke:#333,stroke-width:2px
    
    class Upload,DragDrop,FileInput input
    class PapaParse,Validation,Encoding parser
    class Profiler,ColumnTypes,Stats analysis
    class Missing,Duplicates,Issues quality
    class Charts,BarChart,LineChart,ScatterChart,Heatmap,Histogram viz
    class Outliers,Correlations,Distribution stats
    class InsightsGen,Summary ai
    class SummaryCards,QualityReport,VizGrid,InsightsPanel output
```

---

## Data Profiling

| Column Type | Detection Method | Statistics |
|-----------|--------------|-----------|
| **Numeric** | `typeof value === 'number'` | min, max, mean, std |
| **Categorical** | `unique < 20` OR `typeof === 'string'` | count, unique |
| **Datetime** | Date.parse() success | min, max |

---

## Visualization Types

| Chart Type | Use Case | Column Type |
|-----------|---------|----------|
| Bar Chart | Category comparisons | Categorical |
| Line Chart | Trends over time | Datetime + Numeric |
| Scatter Plot | Two numeric variables | Numeric x Numeric |
| Histogram | Distribution | Numeric |
| Heatmap | Correlation matrix | Numeric x Numeric |

---

## Outlier Detection Methods

### IQR (Interquartile Range)
```
Q1 = 25th percentile
Q3 = 75th percentile
IQR = Q3 - Q1
Lower bound = Q1 - 1.5 * IQR
Upper bound = Q3 + 1.5 * IQR
Outliers = values < Lower OR > Upper
```

### Z-Score
```
z = (value - mean) / std
Outliers = |z| > 3
```

---

## Correlation Calculation

| Coefficient | Use Case |
|-------------|---------|
| Pearson | Linear relationships |
| Spearman | Monotonic relationships |