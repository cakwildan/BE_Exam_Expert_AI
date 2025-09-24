/**
 * Quiz Controller
 * Handles quiz creation, management, and student participation
 */

const Quiz = require('../models/quiz.model');
const Question = require('../models/question.model');
const User = require('../models/user.model');
const { sendQuizInvitationLetter, sendQuizCreationConfirmationLetter } = require('../utils/letterTemplates');

/**
 * Create a new quiz
 * @route POST /api/quizzes
 * @access Private (Teacher, Admin)
 */
const createQuiz = async (req, res) => {
  try {
    const { title, description, subject, grade, chapter, questions, duration, startDate, endDate } = req.body;
    
    // Validate required fields
    if (!title || !subject || !grade || !chapter || !questions || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Title, mata pelajaran, kelas, bab, and at least one question are required'
      });
    }

    // Validate grade
    const validGrades = ['SMA Kelas 1', 'SMA Kelas 2', 'SMA Kelas 3'];
    if (!validGrades.includes(grade)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid grade. Must be one of: SMA Kelas 1, SMA Kelas 2, SMA Kelas 3'
      });
    }
    
    // Verify that all questions exist
    const questionIds = questions.map(q => q.toString());
    const existingQuestions = await Question.find({ _id: { $in: questionIds } });
    
    if (existingQuestions.length !== questionIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more questions do not exist'
      });
    }
    
    // Create new quiz
    const quiz = await Quiz.create({
      title,
      description: description || '',
      subject,
      grade,
      chapter,
      questions: questionIds,
      createdBy: req.user._id,
      duration: duration || 60,
      startDate: startDate || Date.now(),
      endDate: endDate || null
    });
    
    // Add quiz to user's created quizzes
    await User.findByIdAndUpdate(
      req.user._id,
      { $push: { createdQuizzes: quiz._id } }
    );
    
    // Send quiz creation confirmation email to teacher
    try {
      await sendQuizCreationConfirmationLetter({
        teacherName: req.user.fullName || req.user.name,
        teacherEmail: req.user.email,
        quizTitle: quiz.title,
        accessCode: quiz.accessCode,
        quizDescription: quiz.description,
        duration: quiz.duration,
        questionCount: quiz.questions.length,
        endDate: quiz.endDate
      });
    } catch (emailError) {
      console.warn('Failed to send quiz creation confirmation email:', emailError.message);
      // Don't fail the quiz creation if email fails
    }
    
    res.status(201).json({
      success: true,
      message: 'Quiz created successfully',
      data: quiz
    });
  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create quiz',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Get all quizzes created by the current user
 * @route GET /api/quizzes
 * @access Private (Teacher, Admin)
 */
const getMyQuizzes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const filter = { createdBy: req.user._id };
    
    // Apply filters if provided
    if (req.query.topic) filter.topic = req.query.topic;
    if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
    
    const quizzes = await Quiz.find(filter)
      .populate('questions', 'content type difficulty')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Quiz.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: quizzes.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: quizzes
    });
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve quizzes',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Get a single quiz by ID
 * @route GET /api/quizzes/:id
 * @access Private
 */
const getQuizById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate that ID is provided and not "undefined"
    if (!id || id === 'undefined' || id === 'null') {
      return res.status(400).json({
        success: false,
        message: 'Valid quiz ID is required'
      });
    }

    const quiz = await Quiz.findById(id)
      .populate('questions')
      .populate('createdBy', 'name email');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user has permission to view this quiz
    const isOwner = quiz.createdBy._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isParticipant = quiz.participants.some(p => 
      p.student.toString() === req.user._id.toString()
    );
    
    if (!isOwner && !isAdmin && !isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this quiz'
      });
    }
    
    // If student, only show questions without answers unless quiz is completed
    if (req.user.role === 'student' && !isAdmin) {
      const participant = quiz.participants.find(p => 
        p.student.toString() === req.user._id.toString()
      );
      
      const hasCompleted = participant && participant.submittedAt;
      
      if (!hasCompleted) {
        // Remove correct answers from questions
        quiz.questions = quiz.questions.map(q => {
          const questionObj = q.toObject();
          
          if (questionObj.type === 'multiple_choice') {
            questionObj.options = questionObj.options.map(opt => ({
              text: opt.text,
              _id: opt._id
            }));
          } else {
            delete questionObj.correctAnswer;
          }
          
          delete questionObj.explanation;
          
          return questionObj;
        });
      }
    }
    
    res.status(200).json({
      success: true,
      data: quiz
    });
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve quiz',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Update a quiz
 * @route PUT /api/quizzes/:id
 * @access Private (Teacher, Admin)
 */
const updateQuiz = async (req, res) => {
  try {
    let quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user has permission to update this quiz
    const isOwner = quiz.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this quiz'
      });
    }
    
    // If questions are being updated, verify they exist
    if (req.body.questions && req.body.questions.length > 0) {
      const questionIds = req.body.questions.map(q => q.toString());
      const existingQuestions = await Question.find({ _id: { $in: questionIds } });
      
      if (existingQuestions.length !== questionIds.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more questions do not exist'
        });
      }
    }
    
    // Update quiz
    quiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Quiz updated successfully',
      data: quiz
    });
  } catch (error) {
    console.error('Update quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update quiz',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Delete a quiz
 * @route DELETE /api/quizzes/:id
 * @access Private (Teacher, Admin)
 */
const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user has permission to delete this quiz
    const isOwner = quiz.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this quiz'
      });
    }
    
    // Remove quiz from user's created quizzes
    await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { createdQuizzes: quiz._id } }
    );
    
    // Remove quiz from participants' participated quizzes
    for (const participant of quiz.participants) {
      await User.findByIdAndUpdate(
        participant.student,
        { $pull: { participatedQuizzes: { quiz: quiz._id } } }
      );
    }
    
    await quiz.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Quiz deleted successfully',
      data: {}
    });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete quiz',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Join a quiz using access code
 * @route POST /api/quizzes/join
 * @access Private (Student)
 */
const joinQuiz = async (req, res) => {
  try {
    const { accessCode } = req.body;
    
    if (!accessCode) {
      return res.status(400).json({
        success: false,
        message: 'Access code is required'
      });
    }
    
    const quiz = await Quiz.findOne({ 
      accessCode,
      isActive: true
    });
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found or inactive'
      });
    }
    
    // Check if quiz has expired
    if (quiz.endDate && new Date(quiz.endDate) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'This quiz has expired'
      });
    }
    
    // Check if user is already a participant
    const isParticipant = quiz.participants.some(p => 
      p.student.toString() === req.user._id.toString()
    );
    
    if (isParticipant) {
      return res.status(400).json({
        success: false,
        message: 'You have already joined this quiz'
      });
    }
    
    // Add user to quiz participants
    quiz.participants.push({
      student: req.user._id,
      score: 0,
      submittedAt: null,
      answers: []
    });
    
    await quiz.save();
    
    // Add quiz to user's participated quizzes
    await User.findByIdAndUpdate(
      req.user._id,
      { 
        $push: { 
          participatedQuizzes: {
            quiz: quiz._id,
            score: 0,
            completedAt: null
          }
        }
      }
    );
    
    res.status(200).json({
      success: true,
      message: 'Successfully joined quiz',
      data: {
        quizId: quiz._id,
        title: quiz.title,
        topic: quiz.topic,
        duration: quiz.duration
      }
    });
  } catch (error) {
    console.error('Join quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to join quiz',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Submit quiz answers
 * @route POST /api/quizzes/:id/submit
 * @access Private (Student)
 */
const submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body;
    
    console.log('📥 Quiz submission received:', req.params.id);
    console.log('📝 Answers received:', JSON.stringify(answers, null, 2));
    
    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Answers are required'
      });
    }
    
    const quiz = await Quiz.findById(req.params.id)
      .populate('questions');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user is a participant
    const participantIndex = quiz.participants.findIndex(p => 
      p.student.toString() === req.user._id.toString()
    );
    
    if (participantIndex === -1) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this quiz'
      });
    }
    
    // Check if quiz has already been submitted
    if (quiz.participants[participantIndex].submittedAt) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted this quiz'
      });
    }
    
    // Process answers and calculate score
    let totalScore = 0;
    const processedAnswers = [];
    
    for (const answer of answers) {
      console.log('Processing answer:', answer);
      const question = quiz.questions.find(q => 
        q._id.toString() === answer.questionId
      );
      
      if (!question) {
        console.log(`Question not found for ID: ${answer.questionId}`);
        continue;
      }
      
      // Handle both answer and selectedAnswer fields for backward compatibility
      const studentAnswer = answer.selectedAnswer || answer.answer;
      
      if (!studentAnswer) {
        console.log(`No answer provided for question: ${answer.questionId}`);
        continue;
      }
      
      let isCorrect = false;
      let score = 0;
      
      // Check if answer is correct based on question type
      if (question.type === 'multiple_choice') {
        const correctOption = question.options.find(opt => opt.isCorrect);
        isCorrect = correctOption && studentAnswer === correctOption._id.toString();
        score = isCorrect ? 1 : 0;
        console.log(`Multiple choice question: Student answer: ${studentAnswer}, Correct: ${isCorrect}`);
      } else if (question.type === 'true_false') {
        isCorrect = studentAnswer.toLowerCase() === question.correctAnswer.toLowerCase();
        score = isCorrect ? 1 : 0;
        console.log(`True/False question: Student answer: ${studentAnswer}, Correct: ${isCorrect}`);
      } else if (question.type === 'essay') {
        // For essay questions, teacher will need to grade manually
        // Set initial score to 0
        isCorrect = null;
        score = 0;
        console.log(`Essay question: Student answer length: ${studentAnswer.length}`);
      }
      
      processedAnswers.push({
        question: question._id,
        selectedAnswer: studentAnswer, // Store as selectedAnswer to match the schema
        isCorrect,
        score
      });
      
      totalScore += score;
    }
    
    // Calculate percentage score
    const percentageScore = (totalScore / quiz.questions.length) * 100;
    
    // Update quiz participant
    quiz.participants[participantIndex].answers = processedAnswers;
    quiz.participants[participantIndex].score = percentageScore;
    quiz.participants[participantIndex].submittedAt = new Date();
    
    await quiz.save();
    
    // Update user's participated quizzes
    await User.findByIdAndUpdate(
      req.user._id,
      { 
        $set: { 
          'participatedQuizzes.$[elem].score': percentageScore,
          'participatedQuizzes.$[elem].completedAt': new Date()
        }
      },
      { 
        arrayFilters: [{ 'elem.quiz': quiz._id }]
      }
    );
    
    res.status(200).json({
      success: true,
      message: 'Quiz submitted successfully',
      data: {
        score: percentageScore,
        totalQuestions: quiz.questions.length,
        correctAnswers: totalScore
      }
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit quiz',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Get quiz results
 * @route GET /api/quizzes/:id/results
 * @access Private (Teacher, Admin)
 */
const getQuizResults = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('participants.student', 'name email')
      .populate('questions');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user has permission to view results
    const isOwner = quiz.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view quiz results'
      });
    }
    
    // Format results
    const results = quiz.participants.map(participant => ({
      student: {
        id: participant.student._id,
        name: participant.student.name,
        email: participant.student.email
      },
      score: participant.score,
      submittedAt: participant.submittedAt,
      answers: participant.answers.map(answer => {
        const question = quiz.questions.find(q => 
          q._id.toString() === answer.question.toString()
        );
        
        return {
          question: {
            id: question._id,
            content: question.content,
            type: question.type
          },
          answer: answer.answer,
          isCorrect: answer.isCorrect,
          score: answer.score
        };
      })
    }));
    
    res.status(200).json({
      success: true,
      data: {
        quizId: quiz._id,
        title: quiz.title,
        topic: quiz.topic,
        totalParticipants: results.length,
        averageScore: results.length > 0 
          ? results.reduce((sum, r) => sum + r.score, 0) / results.length 
          : 0,
        results
      }
    });
  } catch (error) {
    console.error('Get quiz results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve quiz results',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Generate access code for quiz
 * @route POST /api/quizzes/:id/generate-code
 * @access Private (Teacher, Admin)
 */
const generateAccessCode = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user has permission to generate code for this quiz
    const isOwner = quiz.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to generate access code for this quiz'
      });
    }
    
    // Generate unique 6-character access code
    const generateCode = () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = '';
      for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    };
    
    let accessCode;
    let isUnique = false;
    
    // Ensure the access code is unique
    while (!isUnique) {
      accessCode = generateCode();
      const existingQuiz = await Quiz.findOne({ accessCode });
      if (!existingQuiz) {
        isUnique = true;
      }
    }
    
    // Update quiz with access code and make it active
    quiz.accessCode = accessCode;
    quiz.isActive = true;
    await quiz.save();
    
    res.status(200).json({
      success: true,
      message: 'Access code generated successfully',
      data: {
        accessCode: accessCode,
        quizId: quiz._id,
        title: quiz.title,
        isActive: quiz.isActive
      }
    });
  } catch (error) {
    console.error('Generate access code error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate access code',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Deactivate quiz (make it inactive)
 * @route PUT /api/quizzes/:id/deactivate
 * @access Private (Teacher, Admin)
 */
const deactivateQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user has permission to deactivate this quiz
    const isOwner = quiz.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to deactivate this quiz'
      });
    }
    
    quiz.isActive = false;
    await quiz.save();
    
    res.status(200).json({
      success: true,
      message: 'Quiz deactivated successfully',
      data: {
        quizId: quiz._id,
        title: quiz.title,
        isActive: quiz.isActive
      }
    });
  } catch (error) {
    console.error('Deactivate quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to deactivate quiz',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Get quiz participants and their results
 * @route GET /api/quizzes/:id/participants
 * @access Private (Teacher, Admin)
 */
const getQuizParticipants = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('participants.student', 'name email')
      .populate('createdBy', 'name email');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user has permission to view participants
    const isOwner = quiz.createdBy._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view participants for this quiz'
      });
    }
    
    const participants = quiz.participants.map(participant => ({
      student: {
        _id: participant.student._id,
        name: participant.student.name,
        email: participant.student.email
      },
      joinedAt: participant.joinedAt,
      completedAt: participant.completedAt,
      status: participant.status,
      score: participant.score,
      correctAnswers: participant.correctAnswers,
      totalQuestions: participant.totalQuestions
    }));
    
    res.status(200).json({
      success: true,
      data: {
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          topic: quiz.topic,
          createdBy: quiz.createdBy.name,
          accessCode: quiz.accessCode,
          isActive: quiz.isActive,
          totalQuestions: quiz.questions.length
        },
        participants: participants,
        stats: {
          totalParticipants: participants.length,
          completedCount: participants.filter(p => p.status === 'completed').length,
          averageScore: participants.length > 0 
            ? Math.round(participants.reduce((sum, p) => sum + (p.score || 0), 0) / participants.length)
            : 0
        }
      }
    });
  } catch (error) {
    console.error('Get quiz participants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve quiz participants',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Export quiz results to CSV/PDF
 * @route GET /api/quizzes/:id/export
 * @access Private (Teacher, Admin)
 */
const exportQuizResults = async (req, res) => {
  try {
    const { format = 'csv' } = req.query; // csv or pdf
    
    const quiz = await Quiz.findById(req.params.id)
      .populate('participants.student', 'name email')
      .populate('questions', 'content type options correctAnswer')
      .populate('createdBy', 'name email');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user has permission to export results
    const isOwner = quiz.createdBy._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to export quiz results'
      });
    }
    
    if (format === 'csv') {
      // Generate CSV
      const csvHeaders = ['Student Name', 'Email', 'Score (%)', 'Correct Answers', 'Total Questions', 'Submitted At'];
      const csvRows = quiz.participants
        .filter(p => p.completedAt)
        .map(participant => [
          participant.student.name,
          participant.student.email,
          participant.score || 0,
          participant.correctAnswers || 0,
          participant.totalQuestions || quiz.questions.length,
          participant.completedAt ? new Date(participant.completedAt).toISOString() : 'Not completed'
        ]);
      
      const csvContent = [csvHeaders, ...csvRows]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="quiz-results-${quiz.title.replace(/[^a-zA-Z0-9]/g, '-')}.csv"`);
      
      return res.send(csvContent);
    } else if (format === 'pdf') {
      // For PDF, you would need to install a PDF library like puppeteer or jsPDF
      // For now, return a simple text response indicating PDF export capability
      return res.status(501).json({
        success: false,
        message: 'PDF export not yet implemented. Please use CSV format.',
        availableFormats: ['csv']
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid export format. Supported formats: csv, pdf'
      });
    }
  } catch (error) {
    console.error('Export quiz results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export quiz results',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Send quiz invitation to multiple students
 * @route POST /api/quizzes/:id/send-invitations
 * @access Private (Teacher, Admin)
 */
const sendQuizInvitations = async (req, res) => {
  try {
    const { studentEmails, customMessage } = req.body;
    
    // Validate input
    if (!studentEmails || !Array.isArray(studentEmails) || studentEmails.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Student emails array is required'
      });
    }
    
    // Get quiz details
    const quiz = await Quiz.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user is authorized to send invitations
    if (quiz.createdBy._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to send invitations for this quiz'
      });
    }
    
    // Get student details from emails
    const students = await User.find({
      email: { $in: studentEmails },
      role: 'student'
    });
    
    if (students.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid student emails found'
      });
    }
    
    // Send invitations
    const invitationResults = {
      sent: 0,
      failed: 0,
      errors: []
    };
    
    const invitationPromises = students.map(async (student) => {
      try {
        const success = await sendQuizInvitationLetter({
          studentName: student.name,
          studentEmail: student.email,
          teacherName: quiz.createdBy.name,
          quizTitle: quiz.title,
          accessCode: quiz.accessCode,
          quizDescription: customMessage || quiz.description,
          duration: quiz.duration,
          endDate: quiz.endDate
        });
        
        if (success) {
          invitationResults.sent++;
        } else {
          invitationResults.failed++;
          invitationResults.errors.push({
            email: student.email,
            error: 'Failed to send invitation'
          });
        }
      } catch (error) {
        invitationResults.failed++;
        invitationResults.errors.push({
          email: student.email,
          error: error.message
        });
      }
    });
    
    // Wait for all invitations to be processed
    await Promise.all(invitationPromises);
    
    res.status(200).json({
      success: true,
      message: 'Quiz invitations processed',
      data: {
        quiz: {
          id: quiz._id,
          title: quiz.title,
          accessCode: quiz.accessCode
        },
        invitations: {
          totalStudents: students.length,
          totalEmails: studentEmails.length,
          sent: invitationResults.sent,
          failed: invitationResults.failed,
          errors: invitationResults.errors
        }
      }
    });
    
  } catch (error) {
    console.error('Error sending quiz invitations:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending invitations',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Send quiz invitation to all students in the system
 * @route POST /api/quizzes/:id/send-broadcast-invitation
 * @access Private (Teacher, Admin)
 */
const sendBroadcastInvitation = async (req, res) => {
  try {
    const { customMessage } = req.body;
    
    // Get quiz details
    const quiz = await Quiz.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user is authorized
    if (quiz.createdBy._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to send invitations for this quiz'
      });
    }
    
    // Get all active students
    const students = await User.find({ 
      role: 'student',
      isActive: true 
    });
    
    if (students.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active students found'
      });
    }
    
    // Send invitations to all students
    const invitationResults = {
      sent: 0,
      failed: 0,
      errors: []
    };
    
    const invitationPromises = students.map(async (student) => {
      try {
        const success = await sendQuizInvitationLetter({
          studentName: student.name,
          studentEmail: student.email,
          teacherName: quiz.createdBy.name,
          quizTitle: quiz.title,
          accessCode: quiz.accessCode,
          quizDescription: customMessage || quiz.description,
          duration: quiz.duration,
          endDate: quiz.endDate
        });
        
        if (success) {
          invitationResults.sent++;
        } else {
          invitationResults.failed++;
          invitationResults.errors.push({
            email: student.email,
            error: 'Failed to send invitation'
          });
        }
      } catch (error) {
        invitationResults.failed++;
        invitationResults.errors.push({
          email: student.email,
          error: error.message
        });
      }
    });
    
    // Wait for all invitations to be processed
    await Promise.all(invitationPromises);
    
    res.status(200).json({
      success: true,
      message: 'Broadcast quiz invitations processed',
      data: {
        quiz: {
          id: quiz._id,
          title: quiz.title,
          accessCode: quiz.accessCode
        },
        invitations: {
          totalStudents: students.length,
          sent: invitationResults.sent,
          failed: invitationResults.failed,
          errors: invitationResults.errors
        }
      }
    });
    
  } catch (error) {
    console.error('Error sending broadcast invitations:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending broadcast invitations',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

module.exports = {
  createQuiz,
  getMyQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  joinQuiz,
  submitQuiz,
  getQuizResults,
  generateAccessCode,
  deactivateQuiz,
  getQuizParticipants,
  exportQuizResults,
  sendQuizInvitations,
  sendBroadcastInvitation
};
