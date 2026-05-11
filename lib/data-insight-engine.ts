import Papa from 'papaparse';

export type ColumnType = 'numeric' | 'categorical' | 'datetime' | 'text';

export interface ColumnProfile {
  name: string;
  type: ColumnType;
  missingPercentage: number;
  uniqueValues: number;
  min?: number;
  max?: number;
  mean?: number;
  median?: number;
  std?: number;
}

export interface DataInsightResult {
  summary: {
    rows: number;
    columns: number;
  };
  columns: ColumnProfile[];
  dataQuality: {
    missingValues: boolean;
    duplicates: number;
    issues: string[];
  };
  visualizations: Array<{
    type: 'bar' | 'line' | 'scatter' | 'histogram' | 'heatmap';
    title: string;
    xAxis: string;
    yAxis?: string;
    description: string;
    data?: unknown;
  }>;
  outliers: Array<{
    column: string;
    method: 'IQR' | 'ZScore';
    values: number[];
    indices: number[];
  }>;
  correlations: Array<{
    columnA: string;
    columnB: string;
    score: number;
  }>;
  insights: string[];
  rawData?: Record<string, unknown>[];
  error?: string;
}

function inferColumnType(values: unknown[]): ColumnType {
  const nonNull = values.filter(v => v !== null && v !== undefined && v !== '');
  if (nonNull.length === 0) return 'text';

  const sample = nonNull.slice(0, 100);
  
  const isNumeric = sample.every(v => {
    const num = parseFloat(String(v));
    return !isNaN(num) && isFinite(num);
  });
  if (isNumeric) return 'numeric';

  const datePatterns = [
    /^\d{4}-\d{2}-\d{2}/,
    /^\d{2}\/\d{2}\/\d{4}/,
    /^\d{2}-\d{2}-\d{4}/,
  ];
  const isDateTime = sample.every(v => 
    datePatterns.some(p => p.test(String(v))) || !isNaN(Date.parse(String(v)))
  );
  if (isDateTime) return 'datetime';

  const uniqueRatio = new Set(sample.map(String)).size / sample.length;
  if (uniqueRatio < 0.5) return 'categorical';

  return 'text';
}

function computeNumericStats(values: number[]): { min: number; max: number; mean: number; median: number; std: number } {
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  
  const median = sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)];

  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  const std = Math.sqrt(variance);

  return {
    min: sorted[0],
    max: sorted[sorted.length - 1],
    mean,
    median,
    std
  };
}

function detectOutliersIQR(values: number[]): { values: number[]; indices: number[] } {
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;

  const outliers: number[] = [];
  const indices: number[] = [];
  values.forEach((v, i) => {
    if (v < lowerBound || v > upperBound) {
      outliers.push(v);
      indices.push(i);
    }
  });

  return { values: outliers, indices };
}

function detectOutliersZScore(values: number[]): { values: number[]; indices: number[] } {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  const std = Math.sqrt(variance);

  const outliers: number[] = [];
  const indices: number[] = [];
  values.forEach((v, i) => {
    const zScore = Math.abs((v - mean) / std);
    if (zScore > 3) {
      outliers.push(v);
      indices.push(i);
    }
  });

  return { values: outliers, indices };
}

function computeCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  const xSlice = x.slice(0, n);
  const ySlice = y.slice(0, n);

  const xMean = xSlice.reduce((a, b) => a + b, 0) / n;
  const yMean = ySlice.reduce((a, b) => a + b, 0) / n;

  let num = 0;
  let denX = 0;
  let denY = 0;

  for (let i = 0; i < n; i++) {
    const dx = xSlice[i] - xMean;
    const dy = ySlice[i] - yMean;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }

  if (denX === 0 || denY === 0) return 0;
  return num / Math.sqrt(denX * denY);
}

export async function analyzeData(csvContent: string): Promise<DataInsightResult> {
  return new Promise((resolve) => {
    try {
      const parsed = Papa.parse(csvContent, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: false,
      });

      if (parsed.errors.length > 0 && parsed.data.length === 0) {
        resolve({
          summary: { rows: 0, columns: 0 },
          columns: [],
          dataQuality: { missingValues: false, duplicates: 0, issues: ['Failed to parse CSV'] },
          visualizations: [],
          outliers: [],
          correlations: [],
          insights: [],
          error: 'Invalid CSV format'
        });
        return;
      }

      const data = parsed.data as Record<string, unknown>[];
      const rows = data.length;
      const columns = Object.keys(data[0] || {});
      
      if (rows === 0 || columns.length === 0) {
        resolve({
          summary: { rows: 0, columns: 0 },
          columns: [],
          dataQuality: { missingValues: false, duplicates: 0, issues: ['Empty dataset'] },
          visualizations: [],
          outliers: [],
          correlations: [],
          insights: [],
          error: 'Dataset is empty'
        });
        return;
      }

      const columnProfiles: ColumnProfile[] = columns.map(col => {
        const values = data.map(row => row[col]);
        const nonNull = values.filter(v => v !== null && v !== undefined && v !== '');
        const missingCount = values.length - nonNull.length;
        const missingPercentage = (missingCount / values.length) * 100;
        const uniqueCount = new Set(nonNull.map(String)).size;
        const type = inferColumnType(values);

        const profile: ColumnProfile = {
          name: col,
          type,
          missingPercentage: Math.round(missingPercentage * 100) / 100,
          uniqueValues: uniqueCount,
        };

        if (type === 'numeric') {
          const numericValues = nonNull
            .map(v => parseFloat(String(v)))
            .filter(n => !isNaN(n)) as unknown as number[];
          
          if (numericValues.length > 0) {
            const stats = computeNumericStats(numericValues);
            profile.min = Math.round(stats.min * 100) / 100;
            profile.max = Math.round(stats.max * 100) / 100;
            profile.mean = Math.round(stats.mean * 100) / 100;
            profile.median = Math.round(stats.median * 100) / 100;
            profile.std = Math.round(stats.std * 100) / 100;
          }
        }

        return profile;
      });

      const issues: string[] = [];
      let hasMissingValues = false;
      
      columnProfiles.forEach(p => {
        if (p.missingPercentage > 0) {
          hasMissingValues = true;
          issues.push(`${p.name}: ${p.missingPercentage}% missing values`);
        }
      });

      const stringData = data.map(row => JSON.stringify(row));
      const uniqueStrings = new Set(stringData);
      const duplicates = stringData.length - uniqueStrings.size;

      if (duplicates > 0) {
        issues.push(`${duplicates} duplicate rows found`);
      }

      const emptyColumns = columnProfiles.filter(p => p.uniqueValues === 0);
      if (emptyColumns.length > 0) {
        issues.push(`Empty columns: ${emptyColumns.map(c => c.name).join(', ')}`);
      }

      const numericColumns = columnProfiles.filter(p => p.type === 'numeric');
      const categoricalColumns = columnProfiles.filter(p => p.type === 'categorical');
      const dateColumns = columnProfiles.filter(p => p.type === 'datetime');

      const visualizations: DataInsightResult['visualizations'] = [];
      const correlations: DataInsightResult['correlations'] = [];

      if (numericColumns.length >= 2) {
        const numericData: Record<string, number[]> = {};
        numericColumns.forEach(c => {
          numericData[c.name] = data
            .map(row => parseFloat(String(row[c.name])))
            .filter(n => !isNaN(n));
        });

        for (let i = 0; i < numericColumns.length; i++) {
          for (let j = i + 1; j < numericColumns.length; j++) {
            const corr = computeCorrelation(
              numericData[numericColumns[i].name],
              numericData[numericColumns[j].name]
            );
            if (!isNaN(corr)) {
              correlations.push({
                columnA: numericColumns[i].name,
                columnB: numericColumns[j].name,
                score: Math.round(corr * 100) / 100
              });
            }
          }
        }

        const strongCorrelations = correlations.filter(c => Math.abs(c.score) > 0.7);
        if (strongCorrelations.length > 0) {
          visualizations.push({
            type: 'heatmap',
            title: 'Correlation Heatmap',
            xAxis: 'Variables',
            yAxis: 'Variables',
            description: `Found ${strongCorrelations.length} strong correlations (|r| > 0.7)`
          });
        }
      }

      if (dateColumns.length > 0 && numericColumns.length > 0) {
        visualizations.push({
          type: 'line',
          title: `${dateColumns[0].name} over Time`,
          xAxis: dateColumns[0].name,
          yAxis: numericColumns[0].name,
          description: `Trends of ${numericColumns[0].name} over ${dateColumns[0].name}`
        });
      }

      if (categoricalColumns.length > 0 && numericColumns.length > 0) {
        const catCol = categoricalColumns[0];
        const numCol = numericColumns[0];
        
        visualizations.push({
          type: 'bar',
          title: `${catCol.name} vs ${numCol.name}`,
          xAxis: catCol.name,
          yAxis: numCol.name,
          description: `Average ${numCol.name} by ${catCol.name}`
        });
      }

      if (numericColumns.length === 1) {
        visualizations.push({
          type: 'histogram',
          title: `Distribution of ${numericColumns[0].name}`,
          xAxis: numericColumns[0].name,
          description: `Frequency distribution of ${numericColumns[0].name}`
        });
      }

      if (numericColumns.length >= 2) {
        visualizations.push({
          type: 'scatter',
          title: `${numericColumns[0].name} vs ${numericColumns[1].name}`,
          xAxis: numericColumns[0].name,
          yAxis: numericColumns[1].name,
          description: `Relationship between ${numericColumns[0].name} and ${numericColumns[1].name}`
        });
      }

      if (categoricalColumns.length > 0) {
        visualizations.push({
          type: 'bar',
          title: `Distribution of ${categoricalColumns[0].name}`,
          xAxis: categoricalColumns[0].name,
          yAxis: 'Count',
          description: `Count of each category in ${categoricalColumns[0].name}`
        });
      }

      const outliers: DataInsightResult['outliers'] = [];
      numericColumns.forEach(col => {
        const values = data
          .map(row => parseFloat(String(row[col.name])))
          .filter(n => !isNaN(n));

        if (values.length > 10) {
          const iqrResult = detectOutliersIQR(values);
          const zScoreResult = detectOutliersZScore(values);

          if (iqrResult.values.length > 0) {
            outliers.push({
              column: col.name,
              method: 'IQR',
              values: iqrResult.values.slice(0, 10),
              indices: iqrResult.indices.slice(0, 10)
            });
          }

          if (zScoreResult.values.length > 0) {
            outliers.push({
              column: col.name,
              method: 'ZScore',
              values: zScoreResult.values.slice(0, 10),
              indices: zScoreResult.indices.slice(0, 10)
            });
          }
        }
      });

      const insights: string[] = [];

      insights.push(`Dataset contains ${rows} rows and ${columns} columns`);
      
      if (hasMissingValues) {
        const highMissing = columnProfiles.filter(p => p.missingPercentage > 20);
        if (highMissing.length > 0) {
          insights.push(`Warning: Columns ${highMissing.map(c => c.name).join(', ')} have >20% missing values`);
        }
      }

      if (duplicates > 0) {
        insights.push(`Found ${duplicates} duplicate rows`);
      }

      numericColumns.forEach(col => {
        if (col.std && col.mean) {
          const cv = (col.std / col.mean) * 100;
          if (cv > 50) {
            insights.push(`${col.name} has high variability (CV: ${Math.round(cv)}%)`);
          }
        }
        if (col.missingPercentage > 0 && col.missingPercentage < 10) {
          insights.push(`${col.name} has ${col.missingPercentage}% missing values`);
        }
      });

      const strongCorrelations = correlations.filter(c => Math.abs(c.score) > 0.7);
      strongCorrelations.forEach(c => {
        insights.push(`${c.columnA} strongly correlates with ${c.columnB} (${c.score})`);
      });

      outliers.forEach(o => {
        if (o.values.length > 0) {
          insights.push(`Outliers detected in ${o.column} using ${o.method} method (${o.values.length} outliers)`);
        }
      });

      if (insights.length === 0) {
        insights.push('Data appears clean with no significant issues detected');
      }

      resolve({
        summary: { rows, columns: columns.length },
        columns: columnProfiles,
        dataQuality: {
          missingValues: hasMissingValues,
          duplicates,
          issues
        },
        visualizations: visualizations.slice(0, 6),
        outliers,
        correlations: correlations.filter(c => Math.abs(c.score) > 0.3).slice(0, 10),
        insights,
        rawData: data.slice(0, 200)
      });

    } catch (error) {
      resolve({
        summary: { rows: 0, columns: 0 },
        columns: [],
        dataQuality: { missingValues: false, duplicates: 0, issues: [] },
        visualizations: [],
        outliers: [],
        correlations: [],
        insights: [],
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
}
