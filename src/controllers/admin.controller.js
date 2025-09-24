/**
 * Admin Controller
 * Handles admin-specific functionality like teacher approval and system statistics
 */

const User = require('../models/user.model');
const Quiz = require('../models/quiz.model');
const Question = require('../models/question.model');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { sendEmail } = require('../utils/email');
const { sendTeacherApprovalLetter, sendTeacherRejectionLetter } = require('../utils/letterTemplates');

/**
 * @desc    Get all pending teachers
 * @route   GET /api/admin/pending-teachers
 * @access  Private (Admin only)
 */
exports.getPendingTeachers = asyncHandler(async (req, res, next) => {
  const pendingTeachers = await User.find({
    role: 'teacher',
    status: 'pending'
  }).select('-password');

  res.status(200).json({
    success: true,
    count: pendingTeachers.length,
    data: pendingTeachers
  });
});

/**
 * @desc    Approve teacher registration
 * @route   PUT /api/admin/approve-teacher/:id
 * @access  Private (Admin only)
 */
exports.approveTeacher = asyncHandler(async (req, res, next) => {
  const teacher = await User.findById(req.params.id);

  if (!teacher) {
    return next(
      new ErrorResponse(`Teacher not found with id ${req.params.id}`, 404)
    );
  }

  if (teacher.role !== 'teacher') {
    return next(
      new ErrorResponse('User is not a teacher', 400)
    );
  }

  if (teacher.status !== 'pending') {
    return next(
      new ErrorResponse('Teacher is not in pending status', 400)
    );
  }

  // Update teacher status to active
  teacher.status = 'active';
  teacher.approvedBy = req.user._id;
  teacher.approvedAt = new Date();
  await teacher.save();

  // Send approval letter to teacher (async, don't wait for completion)
  sendTeacherApprovalLetter({
    name: teacher.name,
    email: teacher.email
  }).catch(error => {
    console.error('Failed to send teacher approval letter:', error);
  });

  res.status(200).json({
    success: true,
    message: 'Teacher approved successfully',
    data: {
      id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      status: teacher.status
    }
  });
});

/**
 * @desc    Reject teacher registration
 * @route   PUT /api/admin/reject-teacher/:id
 * @access  Private (Admin only)
 */
exports.rejectTeacher = asyncHandler(async (req, res, next) => {
  const { reason } = req.body;

  if (!reason) {
    return next(
      new ErrorResponse('Rejection reason is required', 400)
    );
  }

  const teacher = await User.findById(req.params.id);

  if (!teacher) {
    return next(
      new ErrorResponse(`Teacher not found with id ${req.params.id}`, 404)
    );
  }

  if (teacher.role !== 'teacher') {
    return next(
      new ErrorResponse('User is not a teacher', 400)
    );
  }

  if (teacher.status !== 'pending') {
    return next(
      new ErrorResponse('Teacher is not in pending status', 400)
    );
  }

  // Update teacher status to rejected
  teacher.status = 'rejected';
  teacher.rejectionReason = reason;
  teacher.rejectedBy = req.user._id;
  teacher.rejectedAt = new Date();
  await teacher.save();

  // Send rejection letter to teacher (async, don't wait for completion)
  sendTeacherRejectionLetter({
    name: teacher.name,
    email: teacher.email,
    reason: reason
  }).catch(error => {
    console.error('Failed to send teacher rejection letter:', error);
  });

  res.status(200).json({
    success: true,
    message: 'Teacher rejected successfully',
    data: {
      id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      status: teacher.status,
      rejectionReason: reason
    }
  });
});

/**
 * @desc    Get system statistics
 * @route   GET /api/admin/statistics
 * @access  Private (Admin only)
 */
exports.getSystemStatistics = asyncHandler(async (req, res, next) => {
  // Get user statistics
  const totalUsers = await User.countDocuments();
  const totalAdmins = await User.countDocuments({ role: 'admin' });
  const totalTeachers = await User.countDocuments({ role: 'teacher', status: 'active' });
  const pendingTeachers = await User.countDocuments({ role: 'teacher', status: 'pending' });
  const totalStudents = await User.countDocuments({ role: 'student' });

  // Get quiz statistics
  const totalQuizzes = await Quiz.countDocuments();
  const activeQuizzes = await Quiz.countDocuments({ isActive: true });
  const completedQuizzes = await Quiz.countDocuments({ isActive: false });

  // Get question statistics
  const totalQuestions = await Question.countDocuments();
  const approvedQuestions = await Question.countDocuments({ status: 'approved' });
  const pendingQuestions = await Question.countDocuments({ status: 'pending_review' });

  // Get recent activity (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentUsers = await User.countDocuments({ 
    createdAt: { $gte: thirtyDaysAgo } 
  });
  const recentQuizzes = await Quiz.countDocuments({ 
    createdAt: { $gte: thirtyDaysAgo } 
  });
  const recentQuestions = await Question.countDocuments({ 
    createdAt: { $gte: thirtyDaysAgo } 
  });

  // Calculate quiz participation rate
  const quizzesWithParticipants = await Quiz.aggregate([
    {
      $match: { 'participants.0': { $exists: true } }
    },
    {
      $count: 'count'
    }
  ]);

  const participationRate = totalQuizzes > 0 
    ? ((quizzesWithParticipants[0]?.count || 0) / totalQuizzes * 100).toFixed(2)
    : 0;

  res.status(200).json({
    success: true,
    data: {
      users: {
        total: totalUsers,
        admins: totalAdmins,
        teachers: totalTeachers,
        pendingTeachers: pendingTeachers,
        students: totalStudents,
        activeUsers: totalUsers - pendingTeachers
      },
      quizzes: {
        total: totalQuizzes,
        active: activeQuizzes,
        completed: completedQuizzes,
        totalParticipants: quizzesWithParticipants[0]?.count || 0
      },
      questions: {
        total: totalQuestions,
        approved: approvedQuestions,
        pending: pendingQuestions,
        rejected: 0 // Add this if you have rejected questions
      },
      submissions: {
        total: 0, // You can add actual submission data here
        thisMonth: 0,
        averageScore: 0
      }
    }
  });
});

/**
 * @desc    Get all users with filters
 * @route   GET /api/admin/users
 * @access  Private (Admin only)
 */
exports.getAllUsers = asyncHandler(async (req, res, next) => {
  const { role, status, page = 1, limit = 10 } = req.query;

  // Build filter object
  let filter = {};
  if (role) filter.role = role;
  if (status) filter.status = status;
  
  // Exclude deleted users (in case any exist from previous soft deletes)
  filter.status = { $ne: 'deleted' };
  if (status) {
    filter.status = status;
  }

  // Calculate pagination
  const skip = (page - 1) * limit;

  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await User.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: users
  });
});

/**
 * @desc    Delete user (hard delete)
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin only)
 */
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new ErrorResponse(`User not found with id ${req.params.id}`, 404)
    );
  }

  // Don't allow deleting another admin
  if (user.role === 'admin' && req.user._id.toString() !== user._id.toString()) {
    return next(
      new ErrorResponse('Cannot delete another admin', 403)
    );
  }

  // Don't allow self-deletion
  if (req.user._id.toString() === user._id.toString()) {
    return next(
      new ErrorResponse('Cannot delete your own account', 403)
    );
  }

  // Hard delete - permanently remove from database
  await user.deleteOne();

  res.status(200).json({
    success: true,
    message: 'User deleted successfully'
  });
});

/**
 * @desc    Get question approval statistics
 * @route   GET /api/admin/question-statistics
 * @access  Private (Admin only)
 */
exports.getQuestionStatistics = asyncHandler(async (req, res, next) => {
  // Get question counts by status
  const questionStats = await Question.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  // Get question counts by type
  const questionsByType = await Question.aggregate([
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 }
      }
    }
  ]);

  // Get question counts by difficulty
  const questionsByDifficulty = await Question.aggregate([
    {
      $group: {
        _id: '$difficulty',
        count: { $sum: 1 }
      }
    }
  ]);

  // Get question counts by subject
  const questionsBySubject = await Question.aggregate([
    {
      $group: {
        _id: '$subject',
        count: { $sum: 1 }
      }
    },
    {
      $sort: { count: -1 }
    },
    {
      $limit: 10
    }
  ]);

  // Format statistics
  const stats = {
    pending: 0,
    approved: 0,
    rejected: 0
  };

  questionStats.forEach(stat => {
    if (stat._id) {
      stats[stat._id] = stat.count;
    }
  });

  // Format question types
  const typeStats = {
    multiple_choice: 0,
    true_false: 0,
    essay: 0,
    matching: 0
  };

  questionsByType.forEach(stat => {
    if (stat._id && typeStats.hasOwnProperty(stat._id)) {
      typeStats[stat._id] = stat.count;
    }
  });

  // Format question difficulties
  const difficultyStats = {
    easy: 0,
    medium: 0,
    hard: 0
  };

  questionsByDifficulty.forEach(stat => {
    if (stat._id && difficultyStats.hasOwnProperty(stat._id)) {
      difficultyStats[stat._id] = stat.count;
    }
  });

  // Format subject statistics
  const subjectStats = questionsBySubject.map(stat => ({
    subject: stat._id || 'Uncategorized',
    count: stat.count
  }));

  res.status(200).json({
    success: true,
    data: {
      totalQuestions: stats.pending + stats.approved + stats.rejected,
      approvedQuestions: stats.approved,
      pendingQuestions: stats.pending,
      rejectedQuestions: stats.rejected,
      questionsByType: typeStats,
      questionsByDifficulty: difficultyStats,
      questionsBySubject: subjectStats
    }
  });
});
