/**
 * Question Controller
 * Handles question generation, filtering, and management
 */

const Question = require('../models/question.model');
const { generateQuestions } = require('../utils/perplexity');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

/**
 * Generate questions using AI and save as pending review
 * @route POST /api/questions/generate
 * @access Private (Teacher, Admin)
 */
const generateAIQuestions = asyncHandler(async (req, res, next) => {
  const { subject, grade, chapter, type, count, difficulty } = req.body;
  
  // Validate required fields
  if (!subject || !grade || !chapter || !type) {
    return next(
      new ErrorResponse('Mata pelajaran, kelas, bab, dan jenis soal wajib diisi', 400)
    );
  }
  
  // Validate question type
  const validTypes = ['multiple_choice', 'true_false', 'essay'];
  if (!validTypes.includes(type)) {
    return next(
      new ErrorResponse('Invalid question type. Must be one of: multiple_choice, true_false, essay', 400)
    );
  }

  // Validate grade
  const validGrades = ['SMA Kelas 1', 'SMA Kelas 2', 'SMA Kelas 3'];
  if (!validGrades.includes(grade)) {
    return next(
      new ErrorResponse('Invalid grade. Must be one of: SMA Kelas 1, SMA Kelas 2, SMA Kelas 3', 400)
    );
  }
  
  // Generate questions using Perplexity API
  const generatedQuestions = await generateQuestions(
    subject,
    grade,
    chapter,
    type,
    count || 5,
    difficulty || 'medium'
  );
  
  // Save generated questions with pending_review status
  const questionsToSave = generatedQuestions.map(question => ({
    ...question,
    createdBy: req.user._id,
    status: 'pending_review'
  }));
  
  const savedQuestions = await Question.insertMany(questionsToSave);
  
  res.status(201).json({
    success: true,
    message: 'Questions generated and saved for review',
    count: savedQuestions.length,
    data: savedQuestions
  });
});

/**
 * Get questions pending review
 * @route GET /api/questions/pending-review
 * @access Private (Teacher, Admin)
 */
const getPendingQuestions = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  
  // Only show questions created by the current user (for teachers) or all (for admins)
  const filter = { status: 'pending_review' };
  if (req.user.role === 'teacher') {
    filter.createdBy = req.user._id;
  }
  
  const questions = await Question.find(filter)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
  
  const total = await Question.countDocuments(filter);
  
  res.status(200).json({
    success: true,
    count: questions.length,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    data: questions
  });
});

/**
 * Approve a single question
 * @route PUT /api/questions/:id/approve
 * @access Private (Teacher who created it, Admin)
 */
const approveQuestion = asyncHandler(async (req, res, next) => {
  const question = await Question.findById(req.params.id);
  
  if (!question) {
    return next(
      new ErrorResponse('Question not found', 404)
    );
  }
  
  // Check permissions
  const isOwner = question.createdBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  
  if (!isOwner && !isAdmin) {
    return next(
      new ErrorResponse('Not authorized to approve this question', 403)
    );
  }
  
  if (question.status !== 'pending_review') {
    return next(
      new ErrorResponse('Question is not in pending review status', 400)
    );
  }
  
  // Update question status
  question.status = 'approved';
  question.approvedBy = req.user._id;
  question.approvedAt = new Date();
  await question.save();
  
  res.status(200).json({
    success: true,
    message: 'Question approved successfully',
    data: question
  });
});

/**
 * Reject a question
 * @route PUT /api/questions/:id/reject
 * @access Private (Teacher who created it, Admin)
 */
const rejectQuestion = asyncHandler(async (req, res, next) => {
  const { reason } = req.body;
  
  if (!reason) {
    return next(
      new ErrorResponse('Rejection reason is required', 400)
    );
  }
  
  const question = await Question.findById(req.params.id);
  
  if (!question) {
    return next(
      new ErrorResponse('Question not found', 404)
    );
  }
  
  // Check permissions
  const isOwner = question.createdBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  
  if (!isOwner && !isAdmin) {
    return next(
      new ErrorResponse('Not authorized to reject this question', 403)
    );
  }
  
  if (question.status !== 'pending_review') {
    return next(
      new ErrorResponse('Question is not in pending review status', 400)
    );
  }
  
  // Update question status
  question.status = 'rejected';
  question.rejectionReason = reason;
  question.rejectedBy = req.user._id;
  question.rejectedAt = new Date();
  await question.save();
  
  res.status(200).json({
    success: true,
    message: 'Question rejected successfully',
    data: question
  });
});

/**
 * Approve multiple questions at once
 * @route POST /api/questions/approve-multiple
 * @access Private (Teacher, Admin)
 */
const approveMultipleQuestions = asyncHandler(async (req, res, next) => {
  const { questionIds } = req.body;
  
  if (!questionIds || !Array.isArray(questionIds) || questionIds.length === 0) {
    return next(
      new ErrorResponse('Question IDs array is required', 400)
    );
  }
  
  // Find questions
  const questions = await Question.find({ 
    _id: { $in: questionIds },
    status: 'pending_review'
  });
  
  if (questions.length === 0) {
    return next(
      new ErrorResponse('No pending questions found with provided IDs', 404)
    );
  }
  
  // Check permissions for each question
  for (const question of questions) {
    const isOwner = question.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return next(
        new ErrorResponse(`Not authorized to approve question ${question._id}`, 403)
      );
    }
  }
  
  // Update all questions
  const result = await Question.updateMany(
    { 
      _id: { $in: questionIds },
      status: 'pending_review'
    },
    {
      status: 'approved',
      approvedBy: req.user._id,
      approvedAt: new Date()
    }
  );
  
  res.status(200).json({
    success: true,
    message: `${result.modifiedCount} questions approved successfully`,
    data: {
      approvedCount: result.modifiedCount,
      requestedCount: questionIds.length
    }
  });
});

/**
 * Save approved questions to database
 * @route POST /api/questions/approve
 * @access Private (Teacher, Admin)
 */
const approveQuestions = async (req, res) => {
  try {
    const { questions } = req.body;
    
    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No questions provided for approval'
      });
    }
    
    // Mark questions as approved and save to database
    const savedQuestions = await Question.insertMany(
      questions.map(question => ({
        ...question,
        createdBy: req.user._id,
        isApproved: true
      }))
    );
    
    res.status(201).json({
      success: true,
      message: `${savedQuestions.length} questions approved and saved`,
      data: savedQuestions
    });
  } catch (error) {
    console.error('Question approval error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve questions',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Get all questions created by the current user
 * @route GET /api/questions
 * @access Private (Teacher, Admin)
 */
const getMyQuestions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const filter = { createdBy: req.user._id };
    
    // Apply filters if provided
    if (req.query.topic) filter.topic = req.query.topic;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.difficulty) filter.difficulty = req.query.difficulty;
    
    const questions = await Question.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Question.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: questions.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: questions
    });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve questions',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Get a single question by ID
 * @route GET /api/questions/:id
 * @access Private
 */
const getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }
    
    // Check if user has permission to view this question
    const isOwner = question.createdBy && question.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isTeacher = req.user.role === 'teacher';
    
    if (!isOwner && !isAdmin) {
      // Student access logic - check if student is participating in a quiz with this question
      if (req.user.role === 'student') {
        // Find if this question is in any quiz the student is participating in
        const Quiz = require('../models/quiz.model');
        const quiz = await Quiz.findOne({
          questions: question._id,
          'participants.student': req.user._id
        });

        if (quiz) {
          // Student has access - return question data with sensitive info removed
          let questionData = question.toObject();
          
          // For multiple choice, remove isCorrect flag from options
          if (questionData.type === 'multiple_choice' && questionData.options) {
            questionData.options = questionData.options.map(option => ({
              text: option.text,
              _id: option._id
            }));
          }
          
          // Remove answer-related fields
          delete questionData.correct_answer;
          delete questionData.explanation;
          
          return res.status(200).json({
            success: true,
            data: questionData
          });
        } else {
          // Student not participating in any quiz with this question
          return res.status(403).json({
            success: false,
            message: 'Role student is not authorized to access this resource'
          });
        }
      }
      
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this question'
      });
    }
    
    res.status(200).json({
      success: true,
      data: question
    });
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve question',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Update a question
 * @route PUT /api/questions/:id
 * @access Private (Teacher, Admin)
 */
const updateQuestion = async (req, res) => {
  try {
    let question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }
    
    // Check if user has permission to update this question
    const isOwner = question.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this question'
      });
    }
    
    // Update question
    question = await Question.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Question updated successfully',
      data: question
    });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update question',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Delete a question
 * @route DELETE /api/questions/:id
 * @access Private (Teacher, Admin)
 */
const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }
    
    // Check if user has permission to delete this question
    const isOwner = question.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this question'
      });
    }
    
    await question.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Question deleted successfully',
      data: {}
    });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete question',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

module.exports = {
  generateAIQuestions,
  approveQuestions,
  getMyQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
  getPendingQuestions,
  approveQuestion,
  rejectQuestion,
  approveMultipleQuestions
};
