import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
export const DATA_PATH = resolve(here, '..', 'data', 'StudentPerformanceFactors.csv');

// Các đặc trưng sử dụng cho dự đoán (thang điểm 10 phù hợp VN)
export const FEATURE_KEYS = [
  'hours_studied',      // Số giờ học/tuần (1-44 -> giữ nguyên)
  'attendance',         // % chuyên cần (60-100 -> giữ nguyên)
  'previous_scores',    // Điểm trước đó (chuyển sang thang 10)
  'sleep_hours',        // Số giờ ngủ (4-10)
  'tutoring_sessions',  // Số buổi phụ đạo (0-8)
];

export const FEATURE_RANGES = {
  hours_studied: [1, 44],
  attendance: [60, 100],
  previous_scores: [0, 10],  // Thang điểm 10 VN
  sleep_hours: [4, 10],
  tutoring_sessions: [0, 8],
};

// Nhãn tiếng Việt cho UI
export const FEATURE_LABELS = {
  hours_studied: 'Số giờ tự học/tuần',
  attendance: 'Tỷ lệ chuyên cần (%)',
  previous_scores: 'Điểm trung bình trước đó (0-10)',
  sleep_hours: 'Số giờ ngủ trung bình/ngày',
  tutoring_sessions: 'Số buổi phụ đạo/tháng',
};

function parseCsvRow(line) {
  const cells = [];
  let value = '';
  let quoted = false;

  for (let i = 0; i < line.length; i += 1) {
    const character = line[i];
    if (character === '"' && line[i + 1] === '"' && quoted) {
      value += '"';
      i += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === ',' && !quoted) {
      cells.push(value);
      value = '';
    } else {
      value += character;
    }
  }

  cells.push(value);
  return cells;
}

// Chuyển điểm từ thang 100 sang thang 10 (VN)
function convertTo10Scale(score100) {
  return Math.round(score100 / 10 * 10) / 10; // Làm tròn 1 chữ số thập phân
}

export function loadStudents(filePath = DATA_PATH) {
  const lines = readFileSync(filePath, 'utf8').trim().split(/\r?\n/);
  const headers = parseCsvRow(lines[0]);
  const positions = Object.fromEntries(headers.map((header, index) => [header, index]));

  // Map từ tên cột CSV sang tên feature nội bộ
  const csvColumnMap = {
    hours_studied: 'Hours_Studied',
    attendance: 'Attendance',
    previous_scores: 'Previous_Scores',
    sleep_hours: 'Sleep_Hours',
    tutoring_sessions: 'Tutoring_Sessions',
    exam_score: 'Exam_Score',
  };

  for (const csvCol of Object.values(csvColumnMap)) {
    if (positions[csvCol] === undefined) {
      throw new Error(`Dataset is missing required column: ${csvCol}`);
    }
  }

  return lines.slice(1).map((line, index) => {
    const cells = parseCsvRow(line);
    
    const rawFeatures = {
      hours_studied: Number(cells[positions[csvColumnMap.hours_studied]]),
      attendance: Number(cells[positions[csvColumnMap.attendance]]),
      previous_scores: convertTo10Scale(Number(cells[positions[csvColumnMap.previous_scores]])),
      sleep_hours: Number(cells[positions[csvColumnMap.sleep_hours]]),
      tutoring_sessions: Number(cells[positions[csvColumnMap.tutoring_sessions]]),
    };

    // Điểm thi cuối kỳ chuyển sang thang 10
    const examScore = convertTo10Scale(Number(cells[positions[csvColumnMap.exam_score]]));

    if (
      !Number.isFinite(examScore) ||
      Object.values(rawFeatures).some((value) => !Number.isFinite(value))
    ) {
      throw new Error(`Invalid numeric value in dataset row ${index + 2}`);
    }

    // Nguy cơ cao khi điểm < 6.5 (theo thang 10 VN)
    return { 
      features: rawFeatures, 
      examScore,
      risk: examScore < 6.5 
    };
  });
}

export function splitStratified(rows, testFraction = 0.2, seed = 42) {
  if (!(testFraction > 0 && testFraction < 1)) {
    throw new RangeError('testFraction must be between 0 and 1');
  }

  let state = seed >>> 0;
  const random = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  const groups = new Map([[false, []], [true, []]]);

  for (const row of rows) {
    groups.get(row.risk).push(row);
  }

  const train = [];
  const test = [];
  for (const group of groups.values()) {
    if (group.length < 2) {
      throw new Error('Each class needs at least two rows for a stratified split');
    }
    const shuffled = [...group];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const testSize = Math.max(1, Math.round(shuffled.length * testFraction));
    test.push(...shuffled.slice(0, testSize));
    train.push(...shuffled.slice(testSize));
  }

  return { train, test };
}

export function vectorize(features) {
  return FEATURE_KEYS.map((key) => Number(features[key]));
}

export function categoricalFeatures(features) {
  // Phân loại cho Decision Tree
  const scoreBand = (value) => (value < 5 ? 'yeu' : value < 6.5 ? 'tb' : value < 8 ? 'kha' : 'gioi');
  const hoursBand = (hours) => (hours < 10 ? 'it' : hours < 20 ? 'tb' : hours < 30 ? 'nhieu' : 'rat_nhieu');
  const attendanceBand = (att) => (att < 70 ? 'thap' : att < 85 ? 'tb' : 'cao');
  const sleepBand = (hours) => (hours < 6 ? 'thieu' : hours < 8 ? 'du' : 'nhieu');

  return {
    hours_studied: hoursBand(features.hours_studied),
    attendance: attendanceBand(features.attendance),
    previous_scores: scoreBand(features.previous_scores),
    sleep_hours: sleepBand(features.sleep_hours),
    tutoring_sessions: String(Math.min(features.tutoring_sessions, 4)), // 0-4+
  };
}
