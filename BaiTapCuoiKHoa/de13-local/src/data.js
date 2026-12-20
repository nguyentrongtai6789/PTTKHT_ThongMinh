import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
export const DATA_PATH = resolve(here, '..', 'data', 'student-mat.csv');

export const FEATURE_KEYS = [
  'studytime',
  'failures',
  'absences',
  'G1',
  'G2',
];

export const FEATURE_RANGES = {
  studytime: [1, 4],
  failures: [0, 4],
  absences: [0, 93],
  G1: [0, 20],
  G2: [0, 20],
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
    } else if (character === ';' && !quoted) {
      cells.push(value);
      value = '';
    } else {
      value += character;
    }
  }

  cells.push(value);
  return cells;
}

export function loadStudents(filePath = DATA_PATH) {
  const lines = readFileSync(filePath, 'utf8').trim().split(/\r?\n/);
  const headers = parseCsvRow(lines[0]);
  const positions = Object.fromEntries(headers.map((header, index) => [header, index]));

  for (const key of [...FEATURE_KEYS, 'G3']) {
    if (positions[key] === undefined) {
      throw new Error(`Dataset is missing required column: ${key}`);
    }
  }

  return lines.slice(1).map((line, index) => {
    const cells = parseCsvRow(line);
    const features = Object.fromEntries(
      FEATURE_KEYS.map((key) => [key, Number(cells[positions[key]])]),
    );
    const finalGrade = Number(cells[positions.G3]);

    if (
      !Number.isFinite(finalGrade) ||
      Object.values(features).some((value) => !Number.isFinite(value))
    ) {
      throw new Error(`Invalid numeric value in dataset row ${index + 2}`);
    }

    return { features, risk: finalGrade < 10 };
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
  const gradeBand = (value) => (value < 10 ? 'low' : value < 15 ? 'middle' : 'high');
  const absenceBand =
    features.absences === 0 ? 'none' :
      features.absences <= 5 ? 'few' :
        features.absences <= 10 ? 'some' : 'many';

  return {
    studytime: String(features.studytime),
    failures: String(features.failures),
    absences: absenceBand,
    G1: gradeBand(features.G1),
    G2: gradeBand(features.G2),
  };
}
