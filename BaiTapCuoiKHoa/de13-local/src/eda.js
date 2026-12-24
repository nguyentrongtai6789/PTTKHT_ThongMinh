/**
 * EDA (Exploratory Data Analysis) Module
 * Phân tích khám phá dữ liệu chi tiết
 */

import { FEATURE_KEYS, FEATURE_LABELS, FEATURE_RANGES } from './data.js';

/**
 * Tính các thống kê mô tả cho một mảng số
 */
function descriptiveStats(values) {
  const n = values.length;
  if (n === 0) return null;
  
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((s, v) => s + v, 0);
  const mean = sum / n;
  
  // Variance và Standard Deviation
  const squaredDiffs = values.map(v => (v - mean) ** 2);
  const variance = squaredDiffs.reduce((s, v) => s + v, 0) / n;
  const std = Math.sqrt(variance);
  
  // Percentiles
  const percentile = (p) => {
    const index = (p / 100) * (n - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    if (lower === upper) return sorted[lower];
    return sorted[lower] + (index - lower) * (sorted[upper] - sorted[lower]);
  };
  
  // Mode (giá trị xuất hiện nhiều nhất)
  const frequency = {};
  let mode = values[0];
  let maxFreq = 0;
  for (const v of values) {
    frequency[v] = (frequency[v] || 0) + 1;
    if (frequency[v] > maxFreq) {
      maxFreq = frequency[v];
      mode = v;
    }
  }
  
  return {
    count: n,
    min: sorted[0],
    max: sorted[n - 1],
    mean: Number(mean.toFixed(4)),
    median: Number(percentile(50).toFixed(4)),
    std: Number(std.toFixed(4)),
    variance: Number(variance.toFixed(4)),
    q1: Number(percentile(25).toFixed(4)),
    q3: Number(percentile(75).toFixed(4)),
    iqr: Number((percentile(75) - percentile(25)).toFixed(4)),
    mode: mode,
    skewness: Number(calculateSkewness(values, mean, std).toFixed(4)),
    kurtosis: Number(calculateKurtosis(values, mean, std).toFixed(4)),
  };
}

/**
 * Tính Skewness (độ lệch)
 */
function calculateSkewness(values, mean, std) {
  if (std === 0) return 0;
  const n = values.length;
  const cubedDiffs = values.map(v => ((v - mean) / std) ** 3);
  return cubedDiffs.reduce((s, v) => s + v, 0) / n;
}

/**
 * Tính Kurtosis (độ nhọn)
 */
function calculateKurtosis(values, mean, std) {
  if (std === 0) return 0;
  const n = values.length;
  const fourthPowerDiffs = values.map(v => ((v - mean) / std) ** 4);
  return fourthPowerDiffs.reduce((s, v) => s + v, 0) / n - 3;  // Excess kurtosis
}

/**
 * Tạo histogram (phân bố tần suất)
 */
function createHistogram(values, numBins = 10) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const binWidth = (max - min) / numBins;
  
  const bins = Array.from({ length: numBins }, (_, i) => ({
    binStart: Number((min + i * binWidth).toFixed(2)),
    binEnd: Number((min + (i + 1) * binWidth).toFixed(2)),
    count: 0,
    percentage: 0,
  }));
  
  for (const v of values) {
    let binIndex = Math.floor((v - min) / binWidth);
    if (binIndex >= numBins) binIndex = numBins - 1;  // Handle max value
    bins[binIndex].count++;
  }
  
  for (const bin of bins) {
    bin.percentage = Number((bin.count / values.length * 100).toFixed(2));
  }
  
  return bins;
}

/**
 * Kiểm tra missing values
 */
function checkMissingValues(rows) {
  const result = {
    totalRows: rows.length,
    missingByFeature: {},
    totalMissing: 0,
    hasMissing: false,
  };
  
  for (const key of FEATURE_KEYS) {
    const missing = rows.filter(r => 
      r.features[key] === null || 
      r.features[key] === undefined || 
      Number.isNaN(r.features[key])
    ).length;
    
    result.missingByFeature[key] = {
      count: missing,
      percentage: Number((missing / rows.length * 100).toFixed(2)),
    };
    result.totalMissing += missing;
  }
  
  // Check exam score
  const missingScore = rows.filter(r => 
    r.examScore === null || 
    r.examScore === undefined || 
    Number.isNaN(r.examScore)
  ).length;
  
  result.missingByFeature['examScore'] = {
    count: missingScore,
    percentage: Number((missingScore / rows.length * 100).toFixed(2)),
  };
  result.totalMissing += missingScore;
  result.hasMissing = result.totalMissing > 0;
  
  return result;
}

/**
 * Kiểm tra outliers bằng IQR method
 */
function detectOutliers(values, featureName) {
  const stats = descriptiveStats(values);
  const lowerBound = stats.q1 - 1.5 * stats.iqr;
  const upperBound = stats.q3 + 1.5 * stats.iqr;
  
  const outliers = values.filter(v => v < lowerBound || v > upperBound);
  
  return {
    feature: featureName,
    method: 'IQR (1.5x)',
    lowerBound: Number(lowerBound.toFixed(2)),
    upperBound: Number(upperBound.toFixed(2)),
    outlierCount: outliers.length,
    outlierPercentage: Number((outliers.length / values.length * 100).toFixed(2)),
    outlierValues: outliers.length <= 20 ? outliers : `${outliers.length} values (too many to list)`,
  };
}

/**
 * Tính correlation giữa các features
 */
function calculateCorrelation(x, y) {
  const n = x.length;
  const sumX = x.reduce((s, v) => s + v, 0);
  const sumY = y.reduce((s, v) => s + v, 0);
  const sumXY = x.reduce((s, v, i) => s + v * y[i], 0);
  const sumX2 = x.reduce((s, v) => s + v * v, 0);
  const sumY2 = y.reduce((s, v) => s + v * v, 0);
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX ** 2) * (n * sumY2 - sumY ** 2));
  
  if (denominator === 0) return 0;
  return numerator / denominator;
}

/**
 * Tạo correlation matrix
 */
function createCorrelationMatrix(rows) {
  const allKeys = [...FEATURE_KEYS, 'examScore'];
  const matrix = {};
  
  for (const key1 of allKeys) {
    matrix[key1] = {};
    const values1 = key1 === 'examScore' 
      ? rows.map(r => r.examScore)
      : rows.map(r => r.features[key1]);
    
    for (const key2 of allKeys) {
      const values2 = key2 === 'examScore'
        ? rows.map(r => r.examScore)
        : rows.map(r => r.features[key2]);
      
      matrix[key1][key2] = Number(calculateCorrelation(values1, values2).toFixed(4));
    }
  }
  
  return matrix;
}

/**
 * Phân tích class distribution
 */
function analyzeClassDistribution(rows) {
  const atRisk = rows.filter(r => r.risk);
  const lowRisk = rows.filter(r => !r.risk);
  
  return {
    totalSamples: rows.length,
    classes: {
      atRisk: {
        label: 'Nguy cơ cao (điểm < 6.5)',
        count: atRisk.length,
        percentage: Number((atRisk.length / rows.length * 100).toFixed(2)),
      },
      lowRisk: {
        label: 'Nguy cơ thấp (điểm >= 6.5)',
        count: lowRisk.length,
        percentage: Number((lowRisk.length / rows.length * 100).toFixed(2)),
      },
    },
    imbalanceRatio: Number((lowRisk.length / atRisk.length).toFixed(2)),
    isImbalanced: lowRisk.length / atRisk.length > 1.5,
    recommendation: lowRisk.length / atRisk.length > 2 
      ? 'Dữ liệu mất cân bằng đáng kể. Nên cân nhắc: class weights, oversampling (SMOTE), hoặc chọn metric phù hợp (F1, AUC-ROC).'
      : 'Dữ liệu tương đối cân bằng.',
  };
}

/**
 * Phân tích feature theo class
 */
function analyzeFeatureByClass(rows, featureKey) {
  const atRiskValues = rows.filter(r => r.risk).map(r => r.features[featureKey]);
  const lowRiskValues = rows.filter(r => !r.risk).map(r => r.features[featureKey]);
  
  return {
    feature: featureKey,
    label: FEATURE_LABELS[featureKey],
    atRisk: descriptiveStats(atRiskValues),
    lowRisk: descriptiveStats(lowRiskValues),
    meanDifference: Number((descriptiveStats(lowRiskValues).mean - descriptiveStats(atRiskValues).mean).toFixed(4)),
  };
}

/**
 * Chạy full EDA
 */
export function runFullEDA(rows) {
  console.log('\n📊 Bắt đầu phân tích EDA chi tiết...\n');
  
  const eda = {
    generatedAt: new Date().toISOString(),
    datasetInfo: {
      name: 'Student Performance Factors',
      source: 'Kaggle',
      totalRecords: rows.length,
      features: FEATURE_KEYS.length,
      targetVariable: 'examScore (thang 10)',
      riskThreshold: '< 6.5',
    },
    
    // 1. Missing Values Analysis
    missingValues: checkMissingValues(rows),
    
    // 2. Class Distribution
    classDistribution: analyzeClassDistribution(rows),
    
    // 3. Descriptive Statistics for all features
    featureStatistics: {},
    
    // 4. Target variable statistics
    targetStatistics: descriptiveStats(rows.map(r => r.examScore)),
    
    // 5. Histograms
    histograms: {},
    
    // 6. Outlier Detection
    outliers: {},
    
    // 7. Correlation Matrix
    correlationMatrix: createCorrelationMatrix(rows),
    
    // 8. Feature Analysis by Class
    featuresByClass: {},
    
    // 9. Key Insights
    insights: [],
  };
  
  // Calculate statistics for each feature
  for (const key of FEATURE_KEYS) {
    const values = rows.map(r => r.features[key]);
    eda.featureStatistics[key] = {
      ...descriptiveStats(values),
      label: FEATURE_LABELS[key],
      range: FEATURE_RANGES[key],
    };
    eda.histograms[key] = createHistogram(values, 8);
    eda.outliers[key] = detectOutliers(values, key);
    eda.featuresByClass[key] = analyzeFeatureByClass(rows, key);
  }
  
  // Add exam score histogram
  eda.histograms['examScore'] = createHistogram(rows.map(r => r.examScore), 10);
  
  // Generate insights
  eda.insights = generateInsights(eda, rows);
  
  return eda;
}

/**
 * Tạo insights từ EDA
 */
function generateInsights(eda, rows) {
  const insights = [];
  
  // 1. Missing values insight
  if (eda.missingValues.hasMissing) {
    insights.push({
      type: 'warning',
      category: 'Data Quality',
      message: `Phát hiện ${eda.missingValues.totalMissing} giá trị missing trong dataset.`,
    });
  } else {
    insights.push({
      type: 'success',
      category: 'Data Quality',
      message: 'Dataset không có missing values - chất lượng dữ liệu tốt.',
    });
  }
  
  // 2. Class imbalance insight
  if (eda.classDistribution.isImbalanced) {
    insights.push({
      type: 'warning',
      category: 'Class Distribution',
      message: `Dữ liệu mất cân bằng với tỷ lệ ${eda.classDistribution.imbalanceRatio}:1 (safe:risk). Có thể ảnh hưởng đến hiệu năng model.`,
    });
  }
  
  // 3. Correlation insights
  const examCorrelations = eda.correlationMatrix['examScore'];
  const strongCorrelations = Object.entries(examCorrelations)
    .filter(([key, value]) => key !== 'examScore' && Math.abs(value) > 0.3)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  
  if (strongCorrelations.length > 0) {
    const topCorr = strongCorrelations[0];
    insights.push({
      type: 'info',
      category: 'Correlation',
      message: `Đặc trưng "${FEATURE_LABELS[topCorr[0]]}" có tương quan mạnh nhất với điểm thi (r = ${topCorr[1]}).`,
    });
  }
  
  // 4. Feature difference by class
  for (const key of FEATURE_KEYS) {
    const analysis = eda.featuresByClass[key];
    const diffPercent = Math.abs(analysis.meanDifference / analysis.atRisk.mean * 100);
    if (diffPercent > 20) {
      insights.push({
        type: 'info',
        category: 'Feature Analysis',
        message: `"${analysis.label}" có sự khác biệt đáng kể giữa 2 nhóm: nhóm nguy cơ thấp trung bình ${analysis.lowRisk.mean > analysis.atRisk.mean ? 'cao hơn' : 'thấp hơn'} ${Math.abs(analysis.meanDifference).toFixed(2)} so với nhóm nguy cơ cao.`,
      });
    }
  }
  
  // 5. Outlier insights
  for (const key of FEATURE_KEYS) {
    if (eda.outliers[key].outlierPercentage > 5) {
      insights.push({
        type: 'warning',
        category: 'Outliers',
        message: `"${FEATURE_LABELS[key]}" có ${eda.outliers[key].outlierPercentage}% outliers - cân nhắc xử lý.`,
      });
    }
  }
  
  // 6. Data distribution insights
  const examStats = eda.targetStatistics;
  if (Math.abs(examStats.skewness) > 1) {
    insights.push({
      type: 'info',
      category: 'Distribution',
      message: `Phân bố điểm thi ${examStats.skewness > 0 ? 'lệch phải (right-skewed)' : 'lệch trái (left-skewed)'} với skewness = ${examStats.skewness}.`,
    });
  }
  
  return insights;
}

/**
 * In EDA report ra console
 */
export function printEDAReport(eda) {
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('              📊 BÁO CÁO PHÂN TÍCH DỮ LIỆU (EDA) CHI TIẾT');
  console.log('═══════════════════════════════════════════════════════════════════\n');
  
  // Dataset Info
  console.log('📁 THÔNG TIN DATASET');
  console.log('─────────────────────────────────────────────────────────────────');
  console.log(`   Tên: ${eda.datasetInfo.name}`);
  console.log(`   Nguồn: ${eda.datasetInfo.source}`);
  console.log(`   Số bản ghi: ${eda.datasetInfo.totalRecords.toLocaleString()}`);
  console.log(`   Số đặc trưng: ${eda.datasetInfo.features}`);
  console.log(`   Biến mục tiêu: ${eda.datasetInfo.targetVariable}`);
  console.log(`   Ngưỡng nguy cơ: ${eda.datasetInfo.riskThreshold}`);
  
  // Missing Values
  console.log('\n🔍 KIỂM TRA MISSING VALUES');
  console.log('─────────────────────────────────────────────────────────────────');
  if (eda.missingValues.hasMissing) {
    console.log(`   ⚠️ Tổng missing: ${eda.missingValues.totalMissing}`);
    for (const [key, info] of Object.entries(eda.missingValues.missingByFeature)) {
      if (info.count > 0) {
        console.log(`   - ${key}: ${info.count} (${info.percentage}%)`);
      }
    }
  } else {
    console.log('   ✅ Không có missing values');
  }
  
  // Class Distribution
  console.log('\n📊 PHÂN BỐ LỚP (CLASS DISTRIBUTION)');
  console.log('─────────────────────────────────────────────────────────────────');
  const cd = eda.classDistribution;
  console.log(`   ${cd.classes.lowRisk.label}: ${cd.classes.lowRisk.count} (${cd.classes.lowRisk.percentage}%)`);
  console.log(`   ${cd.classes.atRisk.label}: ${cd.classes.atRisk.count} (${cd.classes.atRisk.percentage}%)`);
  console.log(`   Tỷ lệ imbalance: ${cd.imbalanceRatio}:1`);
  if (cd.isImbalanced) {
    console.log(`   ⚠️ ${cd.recommendation}`);
  }
  
  // Descriptive Statistics
  console.log('\n📈 THỐNG KÊ MÔ TẢ CÁC ĐẶC TRƯNG');
  console.log('─────────────────────────────────────────────────────────────────');
  
  const statsTable = Object.entries(eda.featureStatistics).map(([key, stats]) => ({
    'Đặc trưng': stats.label.substring(0, 25),
    'Min': stats.min,
    'Max': stats.max,
    'Mean': stats.mean,
    'Median': stats.median,
    'Std': stats.std,
  }));
  console.table(statsTable);
  
  // Target Variable
  console.log('\n🎯 THỐNG KÊ BIẾN MỤC TIÊU (ĐIỂM THI)');
  console.log('─────────────────────────────────────────────────────────────────');
  const ts = eda.targetStatistics;
  console.log(`   Min: ${ts.min} | Max: ${ts.max} | Mean: ${ts.mean} | Median: ${ts.median}`);
  console.log(`   Std: ${ts.std} | Skewness: ${ts.skewness} | Kurtosis: ${ts.kurtosis}`);
  
  // Correlation with target
  console.log('\n🔗 TƯƠNG QUAN VỚI ĐIỂM THI (EXAM_SCORE)');
  console.log('─────────────────────────────────────────────────────────────────');
  const corrs = Object.entries(eda.correlationMatrix['examScore'])
    .filter(([key]) => key !== 'examScore')
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  
  for (const [key, value] of corrs) {
    const bar = '█'.repeat(Math.round(Math.abs(value) * 20));
    const sign = value >= 0 ? '+' : '-';
    console.log(`   ${FEATURE_LABELS[key].padEnd(28)} ${sign}${Math.abs(value).toFixed(3)} ${bar}`);
  }
  
  // Outliers
  console.log('\n⚡ PHÁT HIỆN OUTLIERS (IQR Method)');
  console.log('─────────────────────────────────────────────────────────────────');
  for (const [key, outlier] of Object.entries(eda.outliers)) {
    if (outlier.outlierCount > 0) {
      console.log(`   ${FEATURE_LABELS[key]}: ${outlier.outlierCount} outliers (${outlier.outlierPercentage}%)`);
    }
  }
  
  // Insights
  console.log('\n💡 INSIGHTS & KHUYẾN NGHỊ');
  console.log('─────────────────────────────────────────────────────────────────');
  for (const insight of eda.insights) {
    const icon = insight.type === 'success' ? '✅' : insight.type === 'warning' ? '⚠️' : 'ℹ️';
    console.log(`   ${icon} [${insight.category}] ${insight.message}`);
  }
  
  console.log('\n═══════════════════════════════════════════════════════════════════\n');
}
