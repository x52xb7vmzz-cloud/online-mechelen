import express from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db.js';
import { issueToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const db = getDb();
  const admin = db.prepare('SELECT id, email, password_hash FROM admins WHERE email = ?').get(email);

  if (!admin) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const ok = bcrypt.compareSync(password, admin.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = issueToken({ adminId: admin.id, email: admin.email });
  return res.json({ token, admin: { id: admin.id, email: admin.email } });
});

export default router;
