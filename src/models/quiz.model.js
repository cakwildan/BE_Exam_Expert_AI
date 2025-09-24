/**
 * Quiz Model
 * Defines the schema for quizzes created by teachers and shared with students
 */

const mongoose = require('mongoose');
const crypto = require('crypto');

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Quiz title is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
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
  questions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  accessCode: {
    type: String,
    unique: true,
    uppercase: true,
    default: function() {
      return crypto.randomBytes(3).toString('hex').toUpperCase();
    }
  },
  duration: {
    type: Number, // in minutes
    default: 30,
    min: [5, 'Duration must be at least 5 minutes'],
    max: [180, 'Duration cannot exceed 180 minutes']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date
  },
  participants: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    startedAt: {
      type: Date
    },
    status: {
      type: String,
      enum: ['joined', 'in_progress', 'completed'],
      default: 'joined'
    },
    answers: [{
      question: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
        required: true
      },
      selectedAnswer: {
        type: String,
        required: true
      },
      isCorrect: {
        type: Boolean,
        default: null
      },
      score: {
        type: Number,
        default: 0
      }
    }],
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    completedAt: {
      type: Date
    },
    submittedAt: {
      type: Date
    },
    timeSpent: {
      type: Number, // in minutes
      default: null
    }
  }]
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Indexes for better performance
quizSchema.index({ createdBy: 1 });
quizSchema.index({ accessCode: 1 });
quizSchema.index({ topic: 1 });
quizSchema.index({ isActive: 1 });

// Virtual for quiz statistics
quizSchema.virtual('participantCount').get(function() {
  return this.participants.length;
});

quizSchema.virtual('averageScore').get(function() {
  if (this.participants.length === 0) return 0;
  const totalScore = this.participants.reduce((sum, participant) => {
    return sum + (participant.score || 0);
  }, 0);
  return Math.round(totalScore / this.participants.length);
});

// Pre-save middleware to generate access code if not provided
quizSchema.pre('save', function(next) {
  if (!this.accessCode) {
    this.accessCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  }
  next();
});

// Method to check if quiz is currently available
quizSchema.methods.isAvailable = function() {
  const now = new Date();
  return this.isActive && 
         (!this.startDate || this.startDate <= now) && 
         (!this.endDate || this.endDate >= now);
};

// Method to get quiz results
quizSchema.methods.getResults = function() {
  return this.participants.map(participant => ({
    student: participant.student,
    score: participant.score,
    completedAt: participant.completedAt,
    totalQuestions: this.questions.length
  }));
};

// Method to add participant
quizSchema.methods.addParticipant = function(studentId, answers) {
  // Calculate score
  let correctAnswers = 0;
  // This would need to be implemented with actual question comparison
  const score = Math.round((correctAnswers / this.questions.length) * 100);
  
  this.participants.push({
    student: studentId,
    answers: answers,
    score: score,
    completedAt: new Date()
  });
  
  return this.save();
};

// Static method to find quiz by access code
quizSchema.statics.findByAccessCode = function(accessCode) {
  return this.findOne({ accessCode: accessCode.toUpperCase(), isActive: true });
};

// Static method to get teacher's quizzes
quizSchema.statics.getTeacherQuizzes = function(teacherId) {
  return this.find({ createdBy: teacherId })
             .populate('questions')
             .populate('createdBy', 'name email')
             .sort({ createdAt: -1 });
};

module.exports = mongoose.model('Quiz', quizSchema);
