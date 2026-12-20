import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FEATURE_KEYS, loadStudents } from './data.js';
import { trainModels } from './models.js';

const here = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(here, '..');
const rows = loadStudents();
const trained = await trainModels(rows);
const atRiskRows = rows.filter((row) => row.risk);
const datasetSummary = {
  atRisk: atRiskRows.length,
  lowRisk: rows.length - atRiskRows.length,
  atRiskRate: Number((atRiskRows.length / rows.length).toFixed(3)),
  features: Object.fromEntries(
    FEATURE_KEYS.map((key) => {
      const values = rows.map((row) => row.features[key]);
      return [
        key,
        {
          min: Math.min(...values),
          mean: Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2)),
          max: Math.max(...values),
        },
      ];
    }),
  ),
};
const report = {
  dataset: 'UCI Student Performance (Math course)',
  totalRows: rows.length,
  datasetSummary,
  validationRows: trained.validationRows,
  testRows: trained.testRows,
  target: 'At risk when final grade G3 < 10',
  modelSelection: 'Highest validation F1',
  bestModel: trained.bestModel,
  validationMetrics: trained.validationMetrics,
  metrics: trained.evaluations,
};
const outputPath = resolve(projectRoot, 'reports', 'metrics.json');

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
