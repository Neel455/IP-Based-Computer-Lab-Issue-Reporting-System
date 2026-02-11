import express from 'express';
import Ticket from '../models/Ticket.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', authenticate, requireRole('faculty', 'admin'), async (req, res) => {
  try {
    const [open, inProgress, resolved] = await Promise.all([
      Ticket.countDocuments({ status: 'open' }),
      Ticket.countDocuments({ status: 'in_progress' }),
      Ticket.countDocuments({ status: 'resolved' }),
    ]);
    const resolvedTickets = await Ticket.find({ status: 'resolved', resolved_at: { $ne: null } })
      .select('created_at resolved_at')
      .lean();
    const totalResolved = resolvedTickets.length;
    let avgResolutionMs = 0;
    if (totalResolved > 0) {
      const sum = resolvedTickets.reduce((acc, t) => {
        return acc + (new Date(t.resolved_at) - new Date(t.created_at));
      }, 0);
      avgResolutionMs = Math.round(sum / totalResolved);
    }
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const resolvedToday = await Ticket.countDocuments({
      status: 'resolved',
      resolved_at: { $gte: startOfToday },
    });
    res.json({
      open,
      in_progress: inProgress,
      resolved,
      resolved_today: resolvedToday,
      avg_resolution_ms: avgResolutionMs,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch stats' });
  }
});

export default router;
