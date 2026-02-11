import express from 'express';
import User from '../models/User.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ created_at: -1 });
    res.json(users.map((u) => ({
      id: u._id.toString(),
      email: u.email,
      name: u.name,
      role: u.role,
      created_at: u.created_at,
    })));
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch users' });
  }
});

router.patch('/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const { role } = req.body;
    if (!role || !['student', 'network_team', 'faculty', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Valid role is required' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      created_at: user.created_at,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update user' });
  }
});

export default router;
