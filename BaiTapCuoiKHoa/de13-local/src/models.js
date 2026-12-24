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
    max_depth: 4,
    eta: 0.1,
    numRound: 50,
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
    return ['Duy trì phương pháp học tập hiện tại và theo dõi kết quả định kỳ.'];
  }

  const recommendations = [];
  
  // Gợi ý dựa trên điểm trước đó
  if (features.previous_scores < 5) {
    recommendations.push('Cần ôn lại kiến thức cơ bản và trao đổi với giảng viên về các phần còn yếu.');
  } else if (features.previous_scores < 6.5) {
    recommendations.push('Nên củng cố kiến thức các môn trước và làm thêm bài tập ứng dụng.');
  }
  
  // Gợi ý dựa trên giờ học
  if (features.hours_studied < 10) {
    recommendations.push('Tăng thời gian tự học lên ít nhất 15-20 giờ/tuần để nắm vững kiến thức.');
  } else if (features.hours_studied < 15) {
    recommendations.push('Cân nhắc tăng thêm giờ tự học và học nhóm để cải thiện hiệu quả.');
  }
  
  // Gợi ý dựa trên chuyên cần
  if (features.attendance < 75) {
    recommendations.push('Cần đi học đầy đủ hơn - việc nghỉ học nhiều ảnh hưởng lớn đến kết quả.');
  } else if (features.attendance < 85) {
    recommendations.push('Cố gắng duy trì tỷ lệ chuyên cần trên 85% để không bỏ lỡ kiến thức.');
  }
  
  // Gợi ý dựa trên giờ ngủ
  if (features.sleep_hours < 6) {
    recommendations.push('Ngủ đủ 7-8 tiếng mỗi ngày để có sức khỏe và sự tập trung tốt hơn.');
  }
  
  // Gợi ý về phụ đạo
  if (features.tutoring_sessions === 0 && features.previous_scores < 6) {
    recommendations.push('Nên đăng ký lớp phụ đạo hoặc nhờ bạn học giỏi hỗ trợ.');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('Theo dõi tiến độ học tập và trao đổi với cố vấn học tập nếu gặp khó khăn.');
  }
  
  return recommendations;
}
