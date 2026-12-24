import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { FEATURE_KEYS, FEATURE_RANGES, FEATURE_LABELS, loadStudents } from './data.js';
import { makeRecommendations, trainModels } from './models.js';
import { 
  needsRetraining, 
  saveModelMetadata, 
  computeDataHash,
  getStoredModelInfo 
} from './model-storage.js';

const here = dirname(fileURLToPath(import.meta.url));
const htmlPath = resolve(here, '..', 'public', 'index.html');

class InputError extends Error {}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolveBody, reject) => {
    let body = '';
    let tooLarge = false;
    request.setEncoding('utf8');
    request.on('data', (chunk) => {
      if (tooLarge) return;
      body += chunk;
      if (body.length > 10_000) {
        tooLarge = true;
        reject(new InputError('Request body is too large'));
      }
    });
    request.on('end', () => {
      if (tooLarge) return;
      try {
        resolveBody(JSON.parse(body));
      } catch {
        reject(new InputError('Request body must be valid JSON'));
      }
    });
    request.on('error', reject);
  });
}

function validateFeatures(features) {
  if (!features || typeof features !== 'object' || Array.isArray(features)) {
    throw new InputError('Expected a features object');
  }

  const parsed = {};
  for (const key of FEATURE_KEYS) {
    const value = features[key];
    const [minimum, maximum] = FEATURE_RANGES[key];
    if (typeof value !== 'number' || value < minimum || value > maximum) {
      throw new InputError(`${FEATURE_LABELS[key]} phải từ ${minimum} đến ${maximum}`);
    }
    parsed[key] = value;
  }
  return parsed;
}

export function createApp(modelBundle) {
  return createServer(async (request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');

    if (request.method === 'GET' && url.pathname === '/') {
      response.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      response.end(readFileSync(htmlPath));
      return;
    }

    if (request.method === 'GET' && url.pathname === '/api/health') {
      sendJson(response, 200, { status: 'ok' });
      return;
    }

    if (request.method === 'GET' && url.pathname === '/api/metrics') {
      sendJson(response, 200, {
        dataset: 'Student Performance Factors (Kaggle)',
        totalRows: modelBundle.rows.length,
        validationRows: modelBundle.validationRows,
        testRows: modelBundle.testRows,
        positiveClass: 'Nguy cơ cao (Điểm < 6.5)',
        selectionMetric: 'F1 cao nhất trên validation',
        bestModel: modelBundle.bestModel,
        metrics: modelBundle.evaluations,
        featureLabels: FEATURE_LABELS,
        featureRanges: FEATURE_RANGES,
      });
      return;
    }

    if (request.method === 'POST' && url.pathname === '/api/predict') {
      try {
        const body = await readJson(request);
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          throw new InputError('Request body must be a JSON object');
        }
        const features = validateFeatures(body.features);
        if (body.model !== undefined && typeof body.model !== 'string') {
          throw new InputError('Model name must be a string');
        }
        const modelName = body.model || modelBundle.bestModel;
        if (!Object.hasOwn(modelBundle.predictors, modelName)) {
          throw new InputError(`Unknown model: ${modelName}`);
        }
        const prediction = modelBundle.predict(features, modelName);
        sendJson(response, 200, {
          ...prediction,
          recommendations: makeRecommendations(features, prediction.atRisk),
        });
      } catch (error) {
        sendJson(response, error instanceof InputError ? 400 : 500, {
          error: error.message || 'Prediction failed',
        });
      }
      return;
    }

    sendJson(response, 404, { error: 'Not found' });
  });
}

async function start() {
  console.log('🚀 Khởi động server...\n');
  
  // Load data
  console.log('📂 Đang tải dữ liệu...');
  const rows = loadStudents();
  console.log(`   Đã tải ${rows.length.toLocaleString()} bản ghi sinh viên.`);
  
  // Check if we need to retrain
  const shouldRetrain = needsRetraining(rows);
  
  let modelBundle;
  const startTime = Date.now();
  
  if (shouldRetrain) {
    console.log('\n🤖 Đang huấn luyện mô hình...');
    modelBundle = await trainModels(rows);
    const trainingTime = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`   Hoàn thành trong ${trainingTime}s`);
    
    // Save model metadata for next time
    const dataHash = computeDataHash(rows);
    saveModelMetadata(modelBundle, dataHash);
  } else {
    // Still need to train (models can't be serialized), but we have cached metadata
    console.log('\n🤖 Đang tải lại mô hình...');
    modelBundle = await trainModels(rows);
    const trainingTime = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`   Hoàn thành trong ${trainingTime}s`);
    
    const storedInfo = getStoredModelInfo();
    if (storedInfo) {
      console.log(`   (Model metadata từ: ${new Date(storedInfo.savedAt).toLocaleString('vi-VN')})`);
    }
  }
  
  const server = createApp(modelBundle);
  const port = Number(process.env.PORT || 3000);

  server.listen(port, '127.0.0.1', () => {
    console.log('\n' + '═'.repeat(60));
    console.log('   ✅ Demo sẵn sàng!');
    console.log('═'.repeat(60));
    console.log(`   🌐 URL: http://127.0.0.1:${port}`);
    console.log(`   🤖 Mô hình: ${modelBundle.bestModel}`);
    console.log('');
    console.log('   📊 Kết quả trên test set:');
    modelBundle.evaluations.forEach(m => {
      const best = m.name === modelBundle.bestModel ? ' ⭐' : '';
      console.log(`      ${m.name}: F1=${(m.f1*100).toFixed(1)}%, Acc=${(m.accuracy*100).toFixed(1)}%${best}`);
    });
    console.log('═'.repeat(60) + '\n');
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  start().catch((error) => {
    console.error('❌ Không thể khởi động server:', error);
    process.exitCode = 1;
  });
}
