import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const router = Router();
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get('/', wrap(async (req, res) => {
  const user = await User.findById(req.userId).select('username darkMode');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ username: user.username, darkMode: user.darkMode });
}));

router.patch('/', wrap(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (typeof req.body?.darkMode === 'boolean') user.darkMode = req.body.darkMode;

  if (typeof req.body?.currentPassword === 'string' || typeof req.body?.newPassword === 'string') {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Current password and a new 6+ character password are required' });
    }
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10);
  }

  await user.save();
  res.json({ username: user.username, darkMode: user.darkMode });
}));

export default router;
