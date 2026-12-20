import assert from 'node:assert/strict';
import test from 'node:test';
import { loadStudents, splitStratified } from './data.js';
import { calculateMetrics, trainModels } from './models.js';

test('CSV loader returns numeric inputs and derives risk from G3', () => {
  const rows = loadStudents();
  assert.equal(rows.length, 395);
  assert.ok(rows.some((row) => row.risk));
  assert.ok(rows.some((row) => !row.risk));
  assert.ok(rows.every((row) => Object.values(row.features).every(Number.isFinite)));
});

test('stratified split is reproducible and keeps both labels in each set', () => {
  const rows = loadStudents();
  const first = splitStratified(rows, 0.2, 42);
  const second = splitStratified(rows, 0.2, 42);
  assert.deepEqual(first, second);
  assert.ok(first.train.some((row) => row.risk));
  assert.ok(first.train.some((row) => !row.risk));
  assert.ok(first.test.some((row) => row.risk));
  assert.ok(first.test.some((row) => !row.risk));
});

test('metrics count positive-class false negatives correctly', () => {
  const result = calculateMetrics([true, true, false, false], [true, false, true, false]);
  assert.equal(result.accuracy, 0.5);
  assert.equal(result.precision, 0.5);
  assert.equal(result.recall, 0.5);
  assert.deepEqual(result.confusionMatrix, [[1, 1], [1, 1]]);
});

test('all three models train, evaluate, and return a binary risk prediction', async () => {
  const rows = loadStudents();
  const trained = await trainModels(rows);
  const sample = rows[0].features;
  const selectedByValidation = [...trained.validationMetrics].sort(
    (left, right) =>
      right.f1 - left.f1 || right.recall - left.recall || right.accuracy - left.accuracy,
  )[0].name;

  assert.equal(trained.evaluations.length, 3);
  assert.equal(trained.validationMetrics.length, 3);
  assert.equal(trained.bestModel, selectedByValidation);
  assert.ok(trained.evaluations.every((item) => item.f1 >= 0 && item.f1 <= 1));
  for (const name of Object.keys(trained.predictors)) {
    assert.equal(typeof trained.predict(sample, name).atRisk, 'boolean');
  }
});
