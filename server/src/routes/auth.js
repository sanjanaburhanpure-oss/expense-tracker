import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = Router();
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const session = (user) => ({
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  name: user.username,
});

router.post('/register', wrap(async (req, res) => {
  const { username, password } = req.body ?? {};
  if (![username, password].every((v) => typeof v === 'string' && v.trim()) || password.length < 6) {
    return res.status(400).json({ message: 'Username (3+ characters) and password (6+ characters) are required' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ username, passwordHash });
  res.status(201).json({ message: 'Account created. Please log in.' });
}));

router.post('/login', wrap(async (req, res) => {
  const { username, password } = req.body ?? {};
  const user = await User.findOne({ username: String(username).trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) {
    return res.status(401).json({ message: 'Wrong username or password' });
  }
  res.json(session(user));
}));

export default router;
