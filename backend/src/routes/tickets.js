import express from 'express';
import db from '../db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

//  Meta: categories (must be before /:id) 
router.get('/meta/categories', authenticateToken, (req, res) => {
  res.json([
    { id: 1, name: 'general',         description: 'General inquiries' },
    { id: 2, name: 'technical',       description: 'Technical support' },
    { id: 3, name: 'billing',         description: 'Billing issues' },
    { id: 4, name: 'account',         description: 'Account management' },
    { id: 5, name: 'feature_request', description: 'Feature requests' },
    { id: 6, name: 'bug_report',      description: 'Bug reports' }
  ]);
});

//  Admin dashboard (must be before /:id) 
router.get('/admin/dashboard', authenticateToken, requireAdmin, (req, res) => {
  try {
    const tickets = db.tickets.all();
    const now = new Date();

    const summary = {
      total:       tickets.length,
      open:        tickets.filter(t => t.status === 'open').length,
      in_progress: tickets.filter(t => t.status === 'in_progress').length,
      resolved:    tickets.filter(t => t.status === 'resolved').length,
      closed:      tickets.filter(t => t.status === 'closed').length,
      unassigned:  tickets.filter(t => t.status === 'open').length
    };

    const active = tickets.filter(t => t.status !== 'resolved' && t.status !== 'closed');
    const priority = {
      high:   active.filter(t => t.priority === 'high').length,
      medium: active.filter(t => t.priority === 'medium').length,
      low:    active.filter(t => t.priority === 'low').length
    };

    // Category counts
    const catMap = {};
    tickets.forEach(t => {
      const c = t.category || 'general';
      catMap[c] = (catMap[c] || 0) + 1;
    });
    const categories = Object.entries(catMap).map(([category, count]) => ({ category, count }));

    // Recent activity (last 7 days)
    const recentActivity = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now);
      day.setDate(day.getDate() - i);
      const dateStr = day.toISOString().split('T')[0];
      const count = tickets.filter(t => t.created_at && t.created_at.startsWith(dateStr)).length;
      if (count > 0) recentActivity.push({ date: dateStr, count });
    }

    // Avg resolution time (hours)
    const resolved = tickets.filter(t => t.status === 'resolved' && t.resolved_at && t.created_at);
    const avgResolutionTime = resolved.length > 0
      ? resolved.reduce((sum, t) => sum + (new Date(t.resolved_at) - new Date(t.created_at)) / 3600000, 0) / resolved.length
      : 0;

    res.json({ summary, priority, categories, recentActivity, avgResolutionTime });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load dashboard statistics' });
  }
});

//  Get all tickets 
router.get('/', authenticateToken, (req, res) => {
  try {
    const tickets = req.user.role === 'admin'
      ? db.tickets.all()
      : db.tickets.forUser(req.user.id);
    res.json(tickets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

//  Get single ticket 
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const ticket = db.tickets.findById(id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (req.user.role !== 'admin' && ticket.user_id !== req.user.id)
      return res.status(404).json({ error: 'Ticket not found' });
    res.json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
});

//  Create ticket 
// Accepts both title/description (API) and subject/message (form field names)
router.post('/', authenticateToken, (req, res) => {
  try {
    const title       = req.body.title       || req.body.subject;
    const description = req.body.description || req.body.message;
    const { priority = 'medium', category = 'general' } = req.body;

    if (!title || !description)
      return res.status(400).json({ error: 'Title and description are required' });

    const ticket = db.tickets.create({
      title, description, priority, category,
      user_id: req.user.id, user_email: req.user.email
    });
    res.status(201).json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
});

//  Update ticket 
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const ticket = db.tickets.findById(id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (req.user.role !== 'admin' && ticket.user_id !== req.user.id)
      return res.status(404).json({ error: 'Ticket not found' });

    const { title, description, priority, status, category } = req.body;
    const fields = {};
    if (title !== undefined)       fields.title = title;
    if (description !== undefined) fields.description = description;
    if (priority !== undefined)    fields.priority = priority;
    if (category !== undefined)    fields.category = category;
    if (status !== undefined && req.user.role === 'admin') fields.status = status;

    const updated = db.tickets.update(id, fields);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update ticket' });
  }
});

//  Delete ticket (admin only) 
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const removed = db.tickets.delete(id);
    if (!removed) return res.status(404).json({ error: 'Ticket not found' });
    res.json({ message: 'Ticket deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete ticket' });
  }
});

//  Add comment 
router.post('/:id/comments', authenticateToken, (req, res) => {
  try {
    const ticketId = parseInt(req.params.id);
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'Content is required' });
    const ticket = db.tickets.findById(ticketId);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (req.user.role !== 'admin' && ticket.user_id !== req.user.id)
      return res.status(404).json({ error: 'Ticket not found' });
    const comment = db.comments.create({ ticket_id: ticketId, user_id: req.user.id, user_email: req.user.email, content });
    res.status(201).json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

//  Get comments 
router.get('/:id/comments', authenticateToken, (req, res) => {
  try {
    const ticketId = parseInt(req.params.id);
    const ticket = db.tickets.findById(ticketId);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (req.user.role !== 'admin' && ticket.user_id !== req.user.id)
      return res.status(404).json({ error: 'Ticket not found' });
    res.json(db.comments.forTicket(ticketId));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

export default router;
