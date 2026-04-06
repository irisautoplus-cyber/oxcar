import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const getEntityPath = (entity) => path.join(dataDir, `${entity}.json`);

const readEntity = (entity) => {
  const filePath = getEntityPath(entity);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([]));
  }
  const file = fs.readFileSync(filePath, 'utf8');
  try {
    return JSON.parse(file || '[]');
  } catch (error) {
    return [];
  }
};

const writeEntity = (entity, data) => {
  fs.writeFileSync(getEntityPath(entity), JSON.stringify(data, null, 2));
};

const nextId = (entity) => {
  const records = readEntity(entity);
  return records.length > 0 ? String(Math.max(...records.map((item) => Number(item.id || 0))) + 1) : '1';
};

const matchFilter = (record, filter) => {
  if (!filter || Object.keys(filter).length === 0) {
    return true;
  }
  return Object.keys(filter).every((key) => {
    const expected = filter[key];
    const actual = record[key];

    if (expected === null || expected === undefined) {
      return actual === expected;
    }

    if (Array.isArray(expected)) {
      return expected.includes(actual);
    }

    if (typeof expected === 'object' && expected !== null) {
      return matchFilter(actual || {}, expected);
    }

    if (typeof actual === 'string' && typeof expected === 'string') {
      return actual === expected;
    }

    return actual === expected;
  });
};

const sortRecords = (records, sort) => {
  if (!sort) {
    return records;
  }

  const fields = Array.isArray(sort) ? sort : [sort];
  return [...records].sort((a, b) => {
    for (const field of fields) {
      const direction = field.startsWith('-') ? -1 : 1;
      const name = field.replace(/^-/, '');
      if (a[name] < b[name]) return -1 * direction;
      if (a[name] > b[name]) return 1 * direction;
    }
    return 0;
  });
};

const queryEntity = ({ entity, filter = {}, sort, limit }) => {
  let records = readEntity(entity);
  records = records.filter((record) => matchFilter(record, filter));
  records = sortRecords(records, sort);
  if (limit) {
    const numericLimit = Number(limit);
    if (!Number.isNaN(numericLimit)) {
      records = records.slice(0, numericLimit);
    }
  }
  return records;
};

export {
  readEntity,
  writeEntity,
  nextId,
  queryEntity
};