// routes/messages.js
// API routes for saving and fetching messages

const express = require('express');
const router  = express.Router();
const Message = require('../models/message');

// ─────────────────────────────────────────
// POST /api/save-message
// Called by frontend when a toxic message is detected
// Body: { senderName, senderEmail, text, category, score }
// ─────────────────────────────────────────
router.post('/save-message', async (req, res) => {
  try {
    const { senderName, senderEmail, text, category, score } = req.body;

    // Validate required fields
    if (!senderName || !senderEmail || !text || !category || score === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: senderName, senderEmail, text, category, score'
      });
    }

    // Create and save message to MongoDB
    const message = new Message({
      senderName,
      senderEmail,
      text,
      category,
      score: parseFloat(score)
    });

    const saved = await message.save();

    res.status(201).json({
      success: true,
      message: 'Message saved successfully',
      data: saved
    });

  } catch (error) {
    console.error('Error saving message:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while saving message'
    });
  }
});

// ─────────────────────────────────────────
// GET /api/messages
// Called by admin dashboard to fetch all flagged messages
// Query params: ?limit=50&status=pending
// ─────────────────────────────────────────
router.get('/messages', async (req, res) => {
  try {
    const limit  = parseInt(req.query.limit)  || 100;
    const status = req.query.status || null;

    // Build filter
    const filter = {};
    if (status) filter.status = status;

    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })  // newest first
      .limit(limit);

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });

  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching messages'
    });
  }
});

// ─────────────────────────────────────────
// PATCH /api/messages/:id/status
// Called when admin takes action (dismiss/warn/delete/block)
// Body: { status: 'dismissed' | 'warned' | 'deleted' | 'blocked' }
// ─────────────────────────────────────────
router.patch('/messages/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'dismissed', 'warned', 'deleted', 'blocked'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Use: pending, dismissed, warned, deleted, or blocked'
      });
    }

    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Message not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Status updated',
      data: updated
    });

  } catch (error) {
    console.error('Error updating message status:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating status'
    });
  }
});

module.exports = router;