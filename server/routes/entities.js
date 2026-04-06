import express from 'express';
import { readEntity, writeEntity, queryEntity, nextId } from '../utils/jsonStore.js';

const router = express.Router();

const parseSort = (sort) => {
  if (!sort) return undefined;
  return typeof sort === 'string' ? sort.split(',').map((item) => item.trim()) : sort;
};

router.get('/:entity', (req, res) => {
  const entity = req.params.entity;
  const filter = req.query.filter ? JSON.parse(req.query.filter) : {};
  const sort = parseSort(req.query.sort);
  const limit = req.query.limit || req.query.count;
  const records = queryEntity({ entity, filter, sort, limit });
  return res.json(records);
});

router.post('/:entity/query', (req, res) => {
  const entity = req.params.entity;
  const { filter = {}, sort, limit } = req.body || {};
  const records = queryEntity({ entity, filter, sort, limit });
  return res.json(records);
});

router.get('/:entity/:id', (req, res) => {
  const entity = req.params.entity;
  const id = req.params.id;
  const records = readEntity(entity);
  const record = records.find((item) => String(item.id) === String(id));
  if (!record) {
    return res.status(404).json({ error: 'Not found' });
  }
  return res.json(record);
});

router.post('/:entity', (req, res) => {
  const entity = req.params.entity;
  const records = readEntity(entity);
  const payload = req.body || {};
  const record = {
    id: nextId(entity),
    created_at: new Date().toISOString(),
    ...payload
  };
  records.push(record);
  writeEntity(entity, records);
  return res.status(201).json(record);
});

router.patch('/:entity/:id', (req, res) => {
  const entity = req.params.entity;
  const id = req.params.id;
  const records = readEntity(entity);
  const index = records.findIndex((item) => String(item.id) === String(id));
  if (index === -1) {
    return res.status(404).json({ error: 'Not found' });
  }
  records[index] = {
    ...records[index],
    ...req.body,
    updated_at: new Date().toISOString()
  };
  writeEntity(entity, records);
  return res.json(records[index]);
});

router.delete('/:entity/:id', (req, res) => {
  const entity = req.params.entity;
  const id = req.params.id;
  const records = readEntity(entity);
  const index = records.findIndex((item) => String(item.id) === String(id));
  if (index === -1) {
    return res.status(404).json({ error: 'Not found' });
  }
  records.splice(index, 1);
  writeEntity(entity, records);
  return res.json({ success: true });
});

export default router;
