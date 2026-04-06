import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { readEntity, writeEntity, nextId } from '../utils/jsonStore.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';
const TOKEN_EXPIRY = '7d';

const createToken = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

const getUserFromToken = (req) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) return null;

  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
};

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const users = readEntity('users');
  const user = users.find((item) => item.email === email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = createToken({ id: user.id, email: user.email });
  return res.json({ token, user: { ...user, password: undefined } });
});

router.post('/register', async (req, res) => {
  const { email, password, full_name } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const users = readEntity('users');
  if (users.some((item) => item.email === email.toLowerCase())) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const newUser = {
    id: nextId('users'),
    email: email.toLowerCase(),
    password: bcrypt.hashSync(password, 10),
    full_name: full_name || 'New User',
    created_at: new Date().toISOString()
  };
  users.push(newUser);
  writeEntity('users', users);

  const token = createToken({ id: newUser.id, email: newUser.email });
  return res.json({ token, user: { ...newUser, password: undefined } });
});

router.get('/me', (req, res) => {
  const payload = getUserFromToken(req);
  if (!payload) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const users = readEntity('users');
  const user = users.find((item) => item.id === payload.id);
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }
  return res.json({ ...user, password: undefined });
});

router.post('/logout', (req, res) => {
  return res.json({ success: true });
});

router.patch('/update', (req, res) => {
  const payload = getUserFromToken(req);
  if (!payload) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const users = readEntity('users');
  const userIndex = users.findIndex((item) => item.id === payload.id);
  if (userIndex === -1) {
    return res.status(401).json({ error: 'User not found' });
  }

  const updates = req.body || {};
  const updatedUser = {
    ...users[userIndex],
    ...updates,
    updated_at: new Date().toISOString()
  };
  users[userIndex] = updatedUser;
  writeEntity('users', users);

  return res.json({ ...updatedUser, password: undefined });
});

export default router;
