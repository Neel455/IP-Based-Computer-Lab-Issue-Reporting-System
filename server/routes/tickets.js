import express from 'express';
import Ticket from '../models/Ticket.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();
const IPv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

function isValidIP(ip) {
  return typeof ip === 'string' && IPv4Regex.test(ip.trim());
}

router.post('/', authenticate, requireRole('student'), async (req, res) => {
  try {
    const { pc_ip, title, description } = req.body;
    if (!pc_ip || !title) {
      return res.status(400).json({ error: 'PC IP and title are required' });
    }
    if (!isValidIP(pc_ip)) {
      return res.status(400).json({ error: 'Invalid IP address' });
    }
    const ticket = await Ticket.create({
      reporter_id: req.user._id,
      pc_ip: pc_ip.trim(),
      title: title.trim(),
      description: (description || '').trim(),
    });
    res.status(201).json(serializeTicket(ticket));
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create ticket' });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};
    if (req.user.role === 'student') {
      query.reporter_id = req.user._id;
    }
    if (status && ['open', 'in_progress', 'resolved'].includes(status)) {
      query.status = status;
    }
    const tickets = await Ticket.find(query)
      .sort({ created_at: -1 })
      .populate('reporter_id', 'name email')
      .populate('assigned_to', 'name email');
    res.json(tickets.map(serializeTicket));
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch tickets' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('reporter_id', 'name email')
      .populate('assigned_to', 'name email');
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (req.user.role === 'student' && !ticket.reporter_id._id.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.json(serializeTicket(ticket));
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch ticket' });
  }
});

router.patch('/:id', authenticate, requireRole('network_team', 'admin'), async (req, res) => {
  try {
    const { status, assigned_to, resolution } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (status !== undefined) {
      if (!['open', 'in_progress', 'resolved'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      ticket.status = status;
      if (status === 'resolved') ticket.resolved_at = new Date();
    }
    if (assigned_to !== undefined) ticket.assigned_to = assigned_to || null;
    if (resolution !== undefined) ticket.resolution = resolution;
    await ticket.save();
    const updated = await Ticket.findById(ticket._id)
      .populate('reporter_id', 'name email')
      .populate('assigned_to', 'name email');
    res.json(serializeTicket(updated));
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update ticket' });
  }
});

function serializeTicket(doc) {
  const o = doc.toObject ? doc.toObject() : doc;
  return {
    id: o._id.toString(),
    reporter_id: o.reporter_id?._id?.toString() || o.reporter_id?.toString(),
    reporter: o.reporter_id ? { name: o.reporter_id.name, email: o.reporter_id.email } : null,
    assigned_to: o.assigned_to?._id?.toString() || o.assigned_to?.toString() || null,
    assigned: o.assigned_to ? { name: o.assigned_to.name, email: o.assigned_to.email } : null,
    pc_ip: o.pc_ip,
    title: o.title,
    description: o.description || '',
    status: o.status,
    resolution: o.resolution || '',
    created_at: o.created_at,
    updated_at: o.updated_at,
    resolved_at: o.resolved_at || null,
  };
}

export default router;
