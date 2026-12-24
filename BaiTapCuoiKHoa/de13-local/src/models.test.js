import assert from 'node:assert/strict';
import test from 'node:test';
import { loadStudents, splitStratified, FEATURE_KEYS } from './data.js';
import { calculateMetrics, trainModels } from './models.js';

test('CSV loader returns numeric inputs and derives risk from exam score', () => {
  const rows = loadStudents();
  assert.ok(rows.length > 6000, 'Dataset should have over 6000 records');
  assert.ok(rows.some((row) => row.risk), 'Should have some at-risk students');
  assert.ok(rows.some((row) => !row.risk), 'Should have some low-risk students');
  assert.ok(rows.every((row) => Object.values(row.features).every(Number.isFinite)));
  
  // Check feature ranges
  for (const row of rows) {
    assert.ok(row.features.hours_studied >= 1 && row.features.hours_studied <= 44);
    assert.ok(row.features.attendance >= 60 && row.features.attendance <= 100);
    assert.ok(row.features.previous_scores >= 0 && row.features.previous_scores <= 10);
    assert.ok(row.features.sleep_hours >= 4 && row.features.sleep_hours <= 10);
    assert.ok(row.features.tutoring_sessions >= 0 && row.features.tutoring_sessions <= 8);
  }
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

test('risk threshold is correct (exam score < 6.5)', () => {
  const rows = loadStudents();
  for (const row of rows) {
    const expectedRisk = row.examScore < 6.5;
    assert.equal(row.risk, expectedRisk, `Row with score ${row.examScore} should have risk=${expectedRisk}`);
  }
});
