import DecisionTree from 'decision-tree';
import { XGBModel } from '@wlearn/xgboost';
import { kmeans } from 'ml-kmeans';
import {
  FEATURE_KEYS,
  categoricalFeatures,
  splitStratified,
  vectorize,
} from './data.js';

export function calculateMetrics(actual, predicted) {
  let truePositive = 0;
  let trueNegative = 0;
  let falsePositive = 0;
  let falseNegative = 0;

  for (let i = 0; i < actual.length; i += 1) {
    if (actual[i] && predicted[i]) truePositive += 1;
    else if (!actual[i] && !predicted[i]) trueNegative += 1;
    else if (!actual[i] && predicted[i]) falsePositive += 1;
    else falseNegative += 1;
  }

  const precision = truePositive + falsePositive === 0
    ? 0
    : truePositive / (truePositive + falsePositive);
  const recall = truePositive + falseNegative === 0
    ? 0
    : truePositive / (truePositive + falseNegative);

  return {
    accuracy: (truePositive + trueNegative) / actual.length,
    precision,
    recall,
    f1: precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall),
    confusionMatrix: [
      [trueNegative, falsePositive],
      [falseNegative, truePositive],
    ],
  };
}

function standardize(trainRows, rows) {
  const columns = trainRows.map((row) => vectorize(row.features));
  const means = FEATURE_KEYS.map(
    (_, column) => columns.reduce((sum, row) => sum + row[column], 0) / columns.length,
  );
  const deviations = FEATURE_KEYS.map((_, column) => {
    const variance = columns.reduce(
      (sum, row) => sum + (row[column] - means[column]) ** 2,
      0,
    ) / columns.length;
    return Math.sqrt(variance) || 1;
  });
  const transform = (row) =>
    vectorize(row.features).map((value, index) => (value - means[index]) / deviations[index]);

  return { means, deviations, transform, train: trainRows.map(transform), rows: rows.map(transform) };
}

function createDecisionTree(trainRows) {
  const model = new DecisionTree('target', FEATURE_KEYS);
  model.train(
    trainRows.map(({ features, risk }) => ({
      ...categoricalFeatures(features),
      target: risk ? 'risk' : 'safe',
    })),
  );
  return model;
}

async function createXGBoost(trainRows) {
  const model = await XGBModel.create({
    task: 'classification',
    objective: 'binary:logistic',
    max_depth: 3,
    eta: 0.1,
    numRound: 30,
    verbosity: 0,
  });
  model.fit(
    trainRows.map(({ features }) => vectorize(features)),
    trainRows.map(({ risk }) => (risk ? 1 : 0)),
  );
  return model;
}

function createKMeansClassifier(trainRows) {
  const scaled = standardize(trainRows, []);
  const clusters = kmeans(scaled.train, 3, { seed: 42, maxIterations: 100 });
  const counts = clusters.centroids.map(() => ({ risk: 0, safe: 0 }));

  clusters.clusters.forEach((cluster, index) => {
    counts[cluster][trainRows[index].risk ? 'risk' : 'safe'] += 1;
  });

  const clusterRisk = counts.map((count) => count.risk >= count.safe);
  return {
    centers: clusters.centroids,
    means: scaled.means,
    deviations: scaled.deviations,
    clusterRisk,
    predict(features) {
      const point = vectorize(features).map(
        (value, index) => (value - this.means[index]) / this.deviations[index],
      );
      const cluster = clusters.nearest([point])[0];
      return this.clusterRisk[cluster];
    },
  };
}

export async function trainModels(rows) {
  const outerSplit = splitStratified(rows, 0.2, 42);
  const { train, test: validation } = splitStratified(outerSplit.train, 0.25, 43);
  const test = outerSplit.test;
  const decisionTree = createDecisionTree(train);
  const xgboost = await createXGBoost(train);
  const kmeansClassifier = createKMeansClassifier(train);

  const predictors = {
    'Decision Tree': (features) =>
      decisionTree.predict(categoricalFeatures(features)) === 'risk',
    XGBoost: (features) => Number(xgboost.predict([vectorize(features)])[0]) === 1,
    'K-Means + majority classifier': (features) => kmeansClassifier.predict(features),
  };

  const evaluate = (rowsToEvaluate) =>
    Object.entries(predictors).map(([name, predict]) => {
      const predicted = rowsToEvaluate.map(({ features }) => predict(features));
      return {
        name,
        ...calculateMetrics(
          rowsToEvaluate.map(({ risk }) => risk),
          predicted,
        ),
      };
    });
  const validationMetrics = evaluate(validation);
  const evaluations = evaluate(test);
  const best = [...validationMetrics].sort(
    (left, right) =>
      right.f1 - left.f1 || right.recall - left.recall || right.accuracy - left.accuracy,
  )[0];

  return {
    rows,
    validationRows: validation.length,
    testRows: test.length,
    predictors,
    validationMetrics,
    evaluations,
    bestModel: best.name,
    predict(features, modelName = best.name) {
      if (!Object.hasOwn(predictors, modelName)) {
        throw new RangeError(`Unknown model: ${modelName}`);
      }
      const predictor = predictors[modelName];
      return { model: modelName, atRisk: predictor(features) };
    },
  };
}

export function makeRecommendations(features, atRisk) {
  if (!atRisk) {
    return ['Duy trì kế hoạch học tập hiện tại và theo dõi kết quả định kỳ.'];
  }

  const recommendations = [];
  if (features.G2 < 10 || features.failures > 0) {
    recommendations.push('Ôn lại phần kiến thức còn yếu và trao đổi với giảng viên khi cần.');
  }
  if (features.studytime <= 1) {
    recommendations.push('Thử lập lịch tự học đều đặn hơn trong tuần.');
  }
  if (features.absences > 5) {
    recommendations.push('Theo dõi chuyên cần và hạn chế các buổi nghỉ không cần thiết.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Theo dõi tiến độ học tập và trao đổi sớm nếu gặp khó khăn.');
  }
  return recommendations;
}
