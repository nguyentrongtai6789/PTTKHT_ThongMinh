import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { FEATURE_KEYS, FEATURE_RANGES, loadStudents } from './data.js';
import { makeRecommendations, trainModels } from './models.js';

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
    if (typeof value !== 'number' || !Number.isInteger(value) || value < minimum || value > maximum) {
      throw new InputError(`${key} must be an integer from ${minimum} to ${maximum}`);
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
        dataset: 'UCI Student Performance - Math course',
        totalRows: modelBundle.rows.length,
        validationRows: modelBundle.validationRows,
        testRows: modelBundle.testRows,
        positiveClass: 'At risk (G3 < 10)',
        selectionMetric: 'Highest validation F1',
        bestModel: modelBundle.bestModel,
        metrics: modelBundle.evaluations,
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
  const rows = loadStudents();
  const modelBundle = await trainModels(rows);
  const server = createApp(modelBundle);
  const port = Number(process.env.PORT || 3000);

  server.listen(port, '127.0.0.1', () => {
    console.log(`Local demo ready: http://127.0.0.1:${port}`);
    console.log(`Selected by validation F1: ${modelBundle.bestModel}`);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  start().catch((error) => {
    console.error('Could not start the local demo:', error);
    process.exitCode = 1;
  });
}
