// models/Message.js
// MongoDB schema for flagged cyberbullying messages

const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  // Who sent the message
  senderName: {
    type: String,
    required: true,
    trim: true
  },
  senderEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },

  // The message content
  text: {
    type: String,
    required: true
  },

  // Detection results
  category: {
    type: String,
    required: true,
    enum: ['religion', 'age', 'gender', 'ethnicity', 'general', 'safe']
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 1
  },

  // Moderation status
  status: {
    type: String,
    enum: ['pending', 'dismissed', 'warned', 'deleted', 'blocked'],
    default: 'pending'
  },

  // Auto timestamp
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Message', MessageSchema);
