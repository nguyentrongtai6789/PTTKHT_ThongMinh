/**
 * Training Script với EDA chi tiết và lưu model metadata
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FEATURE_KEYS, FEATURE_LABELS, loadStudents } from './data.js';
import { trainModels } from './models.js';
import { runFullEDA, printEDAReport } from './eda.js';
import { saveModelMetadata, computeDataHash } from './model-storage.js';

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(here, '..');

console.log('� Bắt đầu training pipeline...\n');

// 1. Load data
console.log('📂 Đang tải dữ liệu...');
const rows = loadStudents();
console.log(`✅ Đã tải ${rows.length.toLocaleString()} bản ghi sinh viên.\n`);

// 2. Run full EDA
const eda = runFullEDA(rows);
printEDAReport(eda);

// 3. Train models
console.log('🤖 Đang huấn luyện các mô hình...\n');
const startTime = Date.now();
const trained = await trainModels(rows);
const trainingTime = ((Date.now() - startTime) / 1000).toFixed(2);
console.log(`✅ Hoàn thành huấn luyện trong ${trainingTime}s\n`);

// 4. Print model results
console.log('═══════════════════════════════════════════════════════════════════');
console.log('              🤖 KẾT QUẢ ĐÁNH GIÁ MÔ HÌNH');
console.log('═══════════════════════════════════════════════════════════════════\n');

console.log(`✨ Mô hình tốt nhất (theo F1 validation): ${trained.bestModel}\n`);

console.log('📊 Validation Metrics:');
console.table(trained.validationMetrics.map(m => ({
  'Mô hình': m.name,
  'Accuracy': (m.accuracy * 100).toFixed(2) + '%',
  'Precision': (m.precision * 100).toFixed(2) + '%',
  'Recall': (m.recall * 100).toFixed(2) + '%',
  'F1': (m.f1 * 100).toFixed(2) + '%',
})));

console.log('\n📊 Test Metrics:');
console.table(trained.evaluations.map(m => ({
  'Mô hình': m.name,
  'Accuracy': (m.accuracy * 100).toFixed(2) + '%',
  'Precision': (m.precision * 100).toFixed(2) + '%',
  'Recall': (m.recall * 100).toFixed(2) + '%',
  'F1': (m.f1 * 100).toFixed(2) + '%',
})));

// 5. Save model metadata
const dataHash = computeDataHash(rows);
saveModelMetadata(trained, dataHash);

// 6. Save full report
const fullReport = {
  generatedAt: new Date().toISOString(),
  trainingTimeSeconds: Number(trainingTime),
  
  // Dataset info
  dataset: {
    name: 'Student Performance Factors',
    source: 'Kaggle',
    description: 'Dữ liệu synthetic về hiệu suất học tập sinh viên',
    scale: 'Thang điểm 10 (phù hợp Việt Nam)',
    totalRows: rows.length,
    riskThreshold: 'Điểm < 6.5',
  },
  
  // EDA Summary
  eda: {
    missingValues: eda.missingValues,
    classDistribution: eda.classDistribution,
    featureStatistics: eda.featureStatistics,
    targetStatistics: eda.targetStatistics,
    correlationMatrix: eda.correlationMatrix,
    outliers: eda.outliers,
    insights: eda.insights,
  },
  
  // Model results
  model: {
    validationRows: trained.validationRows,
    testRows: trained.testRows,
    selectionCriteria: 'F1 cao nhất trên validation set',
    bestModel: trained.bestModel,
    validationMetrics: trained.validationMetrics,
    testMetrics: trained.evaluations,
  },
};

// Save reports
const reportsDir = resolve(projectRoot, 'reports');
mkdirSync(reportsDir, { recursive: true });

const metricsPath = resolve(reportsDir, 'metrics.json');
const edaPath = resolve(reportsDir, 'eda-full.json');
const histogramsPath = resolve(reportsDir, 'histograms.json');

writeFileSync(metricsPath, JSON.stringify(fullReport, null, 2) + '\n');
writeFileSync(edaPath, JSON.stringify(eda, null, 2) + '\n');
writeFileSync(histogramsPath, JSON.stringify(eda.histograms, null, 2) + '\n');

console.log('\n💾 Đã lưu báo cáo:');
console.log(`   � ${metricsPath}`);
console.log(`   📄 ${edaPath}`);
console.log(`   � ${histogramsPath}`);

// 7. Generate text report
const textReport = generateTextReport(eda, trained);
const textReportPath = resolve(reportsDir, 'BaoCao_EDA.txt');
writeFileSync(textReportPath, textReport);
console.log(`   📄 ${textReportPath}`);

console.log('\n✅ Training pipeline hoàn tất!\n');

/**
 * Generate readable text report
 */
function generateTextReport(eda, trained) {
  const lines = [];
  const separator = '═'.repeat(70);
  const thinSeparator = '─'.repeat(70);
  
  lines.push(separator);
  lines.push('        BÁO CÁO PHÂN TÍCH DỮ LIỆU VÀ ĐÁNH GIÁ MÔ HÌNH');
  lines.push('        Đề tài 13: Hệ thống Dự đoán Kết quả Học tập');
  lines.push(separator);
  lines.push(`Ngày tạo: ${new Date().toLocaleString('vi-VN')}`);
  lines.push('');
  
  // 1. Dataset Info
  lines.push('1. THÔNG TIN DATASET');
  lines.push(thinSeparator);
  lines.push(`   - Tên: Student Performance Factors (Kaggle)`);
  lines.push(`   - Số lượng: ${eda.datasetInfo.totalRecords.toLocaleString()} bản ghi`);
  lines.push(`   - Số đặc trưng: ${eda.datasetInfo.features}`);
  lines.push(`   - Biến mục tiêu: Điểm thi cuối kỳ (thang 10)`);
  lines.push(`   - Ngưỡng nguy cơ: Điểm < 6.5`);
  lines.push('');
  
  // 2. Missing Values
  lines.push('2. KIỂM TRA DỮ LIỆU THIẾU (MISSING VALUES)');
  lines.push(thinSeparator);
  if (eda.missingValues.hasMissing) {
    lines.push(`   ⚠ Tổng số missing: ${eda.missingValues.totalMissing}`);
    for (const [key, info] of Object.entries(eda.missingValues.missingByFeature)) {
      lines.push(`   - ${FEATURE_LABELS[key] || key}: ${info.count} (${info.percentage}%)`);
    }
  } else {
    lines.push('   ✓ Không có missing values - Dữ liệu đầy đủ');
  }
  lines.push('');
  
  // 3. Class Distribution
  lines.push('3. PHÂN BỐ LỚP (CLASS DISTRIBUTION)');
  lines.push(thinSeparator);
  const cd = eda.classDistribution;
  lines.push(`   - Nguy cơ thấp (điểm >= 6.5): ${cd.classes.lowRisk.count} (${cd.classes.lowRisk.percentage}%)`);
  lines.push(`   - Nguy cơ cao (điểm < 6.5): ${cd.classes.atRisk.count} (${cd.classes.atRisk.percentage}%)`);
  lines.push(`   - Tỷ lệ mất cân bằng: ${cd.imbalanceRatio}:1`);
  lines.push(`   - Đánh giá: ${cd.isImbalanced ? 'Dữ liệu MẤT CÂN BẰNG' : 'Dữ liệu tương đối cân bằng'}`);
  lines.push('');
  
  // 4. Descriptive Statistics
  lines.push('4. THỐNG KÊ MÔ TẢ CÁC ĐẶC TRƯNG');
  lines.push(thinSeparator);
  
  for (const [key, stats] of Object.entries(eda.featureStatistics)) {
    lines.push(`   ${stats.label}:`);
    lines.push(`      Min: ${stats.min} | Max: ${stats.max} | Mean: ${stats.mean} | Median: ${stats.median}`);
    lines.push(`      Std: ${stats.std} | Q1: ${stats.q1} | Q3: ${stats.q3}`);
    lines.push('');
  }
  
  // 5. Target Statistics
  lines.push('5. THỐNG KÊ ĐIỂM THI (BIẾN MỤC TIÊU)');
  lines.push(thinSeparator);
  const ts = eda.targetStatistics;
  lines.push(`   Min: ${ts.min} | Max: ${ts.max}`);
  lines.push(`   Mean: ${ts.mean} | Median: ${ts.median}`);
  lines.push(`   Std: ${ts.std} | Variance: ${ts.variance}`);
  lines.push(`   Skewness: ${ts.skewness} | Kurtosis: ${ts.kurtosis}`);
  lines.push(`   Q1: ${ts.q1} | Q3: ${ts.q3} | IQR: ${ts.iqr}`);
  lines.push('');
  
  // 6. Correlation
  lines.push('6. TƯƠNG QUAN VỚI ĐIỂM THI');
  lines.push(thinSeparator);
  const corrs = Object.entries(eda.correlationMatrix['examScore'])
    .filter(([key]) => key !== 'examScore')
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  
  for (const [key, value] of corrs) {
    const interpretation = Math.abs(value) > 0.5 ? 'Mạnh' : Math.abs(value) > 0.3 ? 'Trung bình' : 'Yếu';
    lines.push(`   ${(FEATURE_LABELS[key] || key).padEnd(30)} r = ${value.toFixed(4).padStart(7)} (${interpretation})`);
  }
  lines.push('');
  
  // 7. Outliers
  lines.push('7. PHÁT HIỆN OUTLIERS (IQR Method)');
  lines.push(thinSeparator);
  let hasOutliers = false;
  for (const [key, outlier] of Object.entries(eda.outliers)) {
    if (outlier.outlierCount > 0) {
      hasOutliers = true;
      lines.push(`   ${FEATURE_LABELS[key]}:`);
      lines.push(`      Số outliers: ${outlier.outlierCount} (${outlier.outlierPercentage}%)`);
      lines.push(`      Ngưỡng: [${outlier.lowerBound}, ${outlier.upperBound}]`);
    }
  }
  if (!hasOutliers) {
    lines.push('   ✓ Không phát hiện outliers đáng kể');
  }
  lines.push('');
  
  // 8. Model Results
  lines.push('8. KẾT QUẢ ĐÁNH GIÁ MÔ HÌNH');
  lines.push(thinSeparator);
  lines.push(`   Mô hình tốt nhất: ${trained.bestModel}`);
  lines.push(`   Tiêu chí chọn: F1 Score cao nhất trên validation set`);
  lines.push('');
  lines.push('   Kết quả trên TEST SET:');
  lines.push('   ' + '-'.repeat(66));
  lines.push('   | Mô hình'.padEnd(35) + '| Accuracy | Precision | Recall |   F1   |');
  lines.push('   ' + '-'.repeat(66));
  
  for (const m of trained.evaluations) {
    const row = `   | ${m.name.padEnd(33)}| ${(m.accuracy*100).toFixed(1).padStart(6)}%  | ${(m.precision*100).toFixed(1).padStart(7)}%  | ${(m.recall*100).toFixed(1).padStart(4)}%  | ${(m.f1*100).toFixed(1).padStart(4)}%  |`;
    lines.push(row);
  }
  lines.push('   ' + '-'.repeat(66));
  lines.push('');
  
  // 9. Insights
  lines.push('9. INSIGHTS VÀ KHUYẾN NGHỊ');
  lines.push(thinSeparator);
  for (const insight of eda.insights) {
    const prefix = insight.type === 'success' ? '[OK]' : insight.type === 'warning' ? '[!!]' : '[i]';
    lines.push(`   ${prefix} ${insight.message}`);
  }
  lines.push('');
  
  lines.push(separator);
  lines.push('                           --- HẾT BÁO CÁO ---');
  lines.push(separator);
  
  return lines.join('\n');
}
