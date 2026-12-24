/**
 * Demo Check Script
 * Chạy script này trước buổi demo để verify mọi thứ hoạt động
 * 
 * Usage: node scripts/demo-check.js
 */

import { loadStudents } from '../src/data.js';
import { trainModels, calculateMetrics } from '../src/models.js';
import { runFullEDA } from '../src/eda.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

console.log('╔══════════════════════════════════════════════════════════════╗');
console.log('║           🎯 ĐỀ TÀI 13 - KIỂM TRA TRƯỚC DEMO                 ║');
console.log('╚══════════════════════════════════════════════════════════════╝\n');

let passed = 0;
let failed = 0;

function check(name, condition, detail = '') {
  if (condition) {
    console.log(`  ✅ ${name}`);
    if (detail) console.log(`     └─ ${detail}`);
    passed++;
  } else {
    console.log(`  ❌ ${name}`);
    if (detail) console.log(`     └─ ${detail}`);
    failed++;
  }
}

async function runChecks() {
  // 1. Kiểm tra files quan trọng
  console.log('\n📁 [1/6] KIỂM TRA FILES QUAN TRỌNG');
  console.log('─'.repeat(50));
  
  const requiredFiles = [
    'package.json',
    'src/data.js',
    'src/models.js',
    'src/eda.js',
    'src/server.js',
    'src/train.js',
    'data/student-mat.csv',
    'public/index.html',
    'Dockerfile',
    'docker-compose.yml',
    '.github/workflows/ci.yml',
    'k8s/deployment.yml',
    'k8s/hpa.yml',
    'db/init.sql',
    'docs/DEMO_GUIDE.md',
    'README.md'
  ];
  
  for (const file of requiredFiles) {
    const fullPath = path.join(ROOT, file);
    check(file, fs.existsSync(fullPath));
  }

  // 2. Kiểm tra dataset
  console.log('\n📊 [2/6] KIỂM TRA DATASET');
  console.log('─'.repeat(50));
  
  let rows;
  try {
    rows = loadStudents();
    check('Load dataset', rows.length > 0, `${rows.length} records`);
    check('Row có features', rows[0].features !== undefined);
    check('Row có risk label', rows[0].risk !== undefined);
    
    const atRiskCount = rows.filter(r => r.risk).length;
    const safeCount = rows.filter(r => !r.risk).length;
    check('Phân phối labels hợp lý', atRiskCount > 0 && safeCount > 0, 
      `At Risk: ${atRiskCount}, Safe: ${safeCount}`);
  } catch (err) {
    check('Load dataset', false, err.message);
  }

  // 3. Kiểm tra EDA
  console.log('\n📈 [3/6] KIỂM TRA EDA');
  console.log('─'.repeat(50));
  
  try {
    const eda = runFullEDA(rows);
    check('EDA chạy thành công', eda !== null);
    check('Feature statistics', eda.featureStatistics !== undefined);
    check('Correlation matrix', eda.correlationMatrix !== undefined);
    check('Missing values check', eda.missingValues !== undefined);
    check('Outliers detection', eda.outliers !== undefined);
  } catch (err) {
    check('EDA module', false, err.message);
  }

  // 4. Kiểm tra ML Models
  console.log('\n🤖 [4/6] KIỂM TRA ML MODELS');
  console.log('─'.repeat(50));
  
  let models;
  try {
    console.log('  ⏳ Training models (Decision Tree, XGBoost, K-Means)...');
    models = await trainModels(rows);
    
    check('Models trained', models !== null);
    check('Có evaluations', models.evaluations && models.evaluations.length === 3);
    check('Best model xác định', models.bestModel !== undefined, `Best: ${models.bestModel}`);
    
    // Hiển thị kết quả từng model
    for (const eval_ of models.evaluations) {
      const acc = (eval_.accuracy * 100).toFixed(1);
      const f1 = (eval_.f1 * 100).toFixed(1);
      check(`${eval_.name}`, true, `Acc: ${acc}%, F1: ${f1}%`);
    }
    
    // So sánh - XGBoost nên có F1 cao nhất
    const xgb = models.evaluations.find(e => e.name === 'XGBoost');
    const dt = models.evaluations.find(e => e.name === 'Decision Tree');
    const km = models.evaluations.find(e => e.name.includes('K-Means'));
    
    if (xgb && dt && km) {
      check('XGBoost có F1 cao nhất', xgb.f1 >= dt.f1 && xgb.f1 >= km.f1,
        `XGB: ${(xgb.f1 * 100).toFixed(1)}%`);
    }
    
  } catch (err) {
    check('ML Models', false, err.message);
  }

  // 5. Kiểm tra Prediction API
  console.log('\n🌐 [5/6] KIỂM TRA PREDICTION');
  console.log('─'.repeat(50));
  
  try {
    // Test case: sinh viên nguy cơ (ít học, chuyên cần thấp, điểm thấp)
    const riskFeatures = {
      hours_studied: 5,
      attendance: 65,
      previous_scores: 4.5,
      sleep_hours: 5,
      tutoring_sessions: 0
    };
    const riskPred = models.predict(riskFeatures);
    check('Predict sinh viên nguy cơ', riskPred.atRisk === true, 
      `Model: ${riskPred.model}, Result: CÓ NGUY CƠ`);
    
    // Test case: sinh viên an toàn (học nhiều, điểm cao)
    const safeFeatures = {
      hours_studied: 30,
      attendance: 95,
      previous_scores: 8.5,
      sleep_hours: 8,
      tutoring_sessions: 2
    };
    const safePred = models.predict(safeFeatures);
    check('Predict sinh viên an toàn', safePred.atRisk === false, 
      `Model: ${safePred.model}, Result: AN TOÀN`);
    
  } catch (err) {
    check('Prediction API', false, err.message);
  }

  // 6. Kiểm tra cấu trúc thư mục
  console.log('\n📂 [6/6] KIỂM TRA CẤU TRÚC DỰ ÁN');
  console.log('─'.repeat(50));
  
  const requiredDirs = ['src', 'data', 'public', 'docs', 'k8s', 'db', '.github/workflows', 'reports'];
  for (const dir of requiredDirs) {
    const fullPath = path.join(ROOT, dir);
    check(`Thư mục ${dir}/`, fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory());
  }

  // Summary
  console.log('\n' + '═'.repeat(60));
  console.log('📋 KẾT QUẢ KIỂM TRA');
  console.log('═'.repeat(60));
  console.log(`  ✅ Passed: ${passed}`);
  console.log(`  ❌ Failed: ${failed}`);
  console.log('─'.repeat(60));
  
  if (failed === 0) {
    console.log('\n🎉 TẤT CẢ KIỂM TRA ĐỀU PASS! SẴN SÀNG DEMO!\n');
    console.log('📝 Các bước tiếp theo:');
    console.log('   1. npm start       - Khởi động server');
    console.log('   2. Mở browser: http://localhost:3000');
    console.log('   3. Xem hướng dẫn: docs/DEMO_GUIDE.md\n');
  } else {
    console.log('\n⚠️  CÓ LỖI! Hãy sửa các vấn đề trên trước khi demo.\n');
    process.exit(1);
  }
}

runChecks().catch(err => {
  console.error('❌ Lỗi không xác định:', err.message);
  process.exit(1);
});
