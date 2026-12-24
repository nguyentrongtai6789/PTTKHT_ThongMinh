/**
 * Model Storage - Lưu và tải model đã train
 * Giúp không phải train lại mỗi lần khởi động server
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const MODEL_DIR = resolve(here, '..', 'models');
const MODEL_PATH = resolve(MODEL_DIR, 'trained-model.json');
const METADATA_PATH = resolve(MODEL_DIR, 'model-metadata.json');

/**
 * Kiểm tra xem model đã được lưu chưa
 */
export function hasStoredModel() {
  return existsSync(MODEL_PATH) && existsSync(METADATA_PATH);
}

/**
 * Lưu metadata và thông tin cần thiết để khôi phục model
 * Lưu ý: Không thể serialize trực tiếp các model objects (Decision Tree, XGBoost)
 * nên ta lưu training data indices và hyperparameters để retrain nhanh
 */
export function saveModelMetadata(trainBundle, dataHash) {
  mkdirSync(MODEL_DIR, { recursive: true });
  
  const metadata = {
    version: '1.0.0',
    savedAt: new Date().toISOString(),
    dataHash,  // Hash của dataset để biết khi nào cần train lại
    totalRows: trainBundle.rows.length,
    validationRows: trainBundle.validationRows,
    testRows: trainBundle.testRows,
    bestModel: trainBundle.bestModel,
    validationMetrics: trainBundle.validationMetrics,
    evaluations: trainBundle.evaluations,
  };
  
  writeFileSync(METADATA_PATH, JSON.stringify(metadata, null, 2));
  console.log(`💾 Đã lưu metadata model tại: ${METADATA_PATH}`);
  
  return metadata;
}

/**
 * Tải metadata đã lưu
 */
export function loadModelMetadata() {
  if (!existsSync(METADATA_PATH)) {
    return null;
  }
  
  try {
    const content = readFileSync(METADATA_PATH, 'utf8');
    return JSON.parse(content);
  } catch {
    return null;
  }
}

/**
 * Tính hash đơn giản của dataset để detect thay đổi
 */
export function computeDataHash(rows) {
  // Simple hash based on row count and sample values
  const sampleSize = Math.min(100, rows.length);
  const sample = rows.slice(0, sampleSize);
  
  let hash = rows.length;
  for (const row of sample) {
    hash = ((hash << 5) - hash + row.examScore * 100) | 0;
    hash = ((hash << 5) - hash + row.features.hours_studied) | 0;
    hash = ((hash << 5) - hash + row.features.attendance) | 0;
  }
  
  return hash.toString(16);
}

/**
 * Kiểm tra xem có cần train lại không
 */
export function needsRetraining(rows) {
  const metadata = loadModelMetadata();
  if (!metadata) {
    console.log('📦 Chưa có model được lưu, cần train mới.');
    return true;
  }
  
  const currentHash = computeDataHash(rows);
  if (metadata.dataHash !== currentHash) {
    console.log('🔄 Dataset đã thay đổi, cần train lại.');
    return true;
  }
  
  console.log(`✅ Tìm thấy model đã lưu (${metadata.savedAt})`);
  return false;
}

/**
 * Lấy thông tin model đã lưu để hiển thị
 */
export function getStoredModelInfo() {
  const metadata = loadModelMetadata();
  if (!metadata) return null;
  
  return {
    savedAt: metadata.savedAt,
    bestModel: metadata.bestModel,
    totalRows: metadata.totalRows,
    validationMetrics: metadata.validationMetrics,
    evaluations: metadata.evaluations,
  };
}
