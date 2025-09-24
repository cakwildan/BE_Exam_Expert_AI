/**
 * Question Model
 * Defines the schema for different types of questions (multiple choice, true/false, essay)
 **/

const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Question content is required']
  },
  type: {
    type: String,
    enum: ['multiple_choice', 'true_false', 'essay'],
    required: [true, 'Question type is required']
  },
  subject: {
    type: String,
    required: [true, 'Mata pelajaran is required'],
    trim: true
  },
  grade: {
    type: String,
    enum: ['SMA Kelas 1', 'SMA Kelas 2', 'SMA Kelas 3'],
    required: [true, 'Kelas is required']
  },
  chapter: {
    type: String,
    required: [true, 'Bab is required'],
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  options: [{
    text: String,
    isCorrect: Boolean
  }],
  correctAnswer: {
    type: String,
    // Required for true/false and essay questions
    required: function() {
      return this.type === 'true_false' || this.type === 'essay';
    }
  },
  explanation: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending_review', 'approved', 'rejected'],
    default: 'pending_review'
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rejectedAt: {
    type: Date
  },
  rejectionReason: {
    type: String
  },
  aiGenerated: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Index for efficient searching
questionSchema.index({ subject: 1, grade: 1, chapter: 1, type: 1, difficulty: 1 });

const Question = mongoose.model('Question', questionSchema);

module.exports = Question;
