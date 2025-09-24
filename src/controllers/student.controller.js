/**
 * Student Controller
 * Handles student-specific functionality like joining quizzes and viewing results
 */

const Quiz = require('../models/quiz.model');
const Question = require('../models/question.model');
const User = require('../models/user.model');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

/**
 * @desc    Join quiz using access code
 * @route   POST /api/students/join-quiz
 * @access  Private (Student)
 */
exports.joinQuiz = asyncHandler(async (req, res, next) => {
  const { accessCode } = req.body;

  if (!accessCode) {
    return next(
      new ErrorResponse('Access code is required', 400)
    );
  }

  // Find quiz by access code
  const quiz = await Quiz.findOne({ 
    accessCode: accessCode.toUpperCase(),
    isActive: true 
  }).populate('questions');

  if (!quiz) {
    return next(
      new ErrorResponse('Invalid access code or quiz is not active', 404)
    );
  }

  // Check if quiz has started
  if (quiz.startDate && new Date() < quiz.startDate) {
    return next(
      new ErrorResponse('Quiz has not started yet', 400)
    );
  }

  // Check if quiz has ended
  if (quiz.endDate && new Date() > quiz.endDate) {
    return next(
      new ErrorResponse('Quiz has already ended', 400)
    );
  }

  // Check if student has already joined
  const existingParticipant = quiz.participants.find(
    p => p.student && p.student.toString() === req.user._id.toString()
  );

  if (existingParticipant) {
    // If student has already joined, return the quiz details instead of error
    // This allows them to continue or retake the quiz
    const quizDetails = {
      _id: quiz._id,
      id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      topic: quiz.topic,
      duration: quiz.duration,
      totalQuestions: quiz.questions.length,
      startDate: quiz.startDate,
      endDate: quiz.endDate,
      accessCode: quiz.accessCode,
      alreadyJoined: true,
      participantStatus: existingParticipant.status,
      questions: quiz.questions.map(question => ({
        _id: question._id,
        id: question._id,
        content: question.content,
        type: question.type,
        options: question.options ? question.options.map(opt => ({
          text: opt.text,
          // Don't include isCorrect for students
        })) : [],
        // Don't include correctAnswer or explanation
      }))
    };

    return res.status(200).json({
      success: true,
      message: 'You have already joined this quiz',
      data: quizDetails
    });
  }

  // Add student to participants
  quiz.participants.push({
    student: req.user._id,
    joinedAt: new Date(),
    status: 'joined'
  });

  await quiz.save();

  // Return quiz details without correct answers
  const quizDetails = {
    _id: quiz._id,
    id: quiz._id, // For frontend compatibility
    title: quiz.title,
    description: quiz.description,
    topic: quiz.topic,
    duration: quiz.duration,
    totalQuestions: quiz.questions.length,
    startDate: quiz.startDate,
    endDate: quiz.endDate,
    accessCode: quiz.accessCode,
    alreadyJoined: false,
    questions: quiz.questions.map(question => ({
      _id: question._id,
      id: question._id, // For frontend compatibility
      content: question.content,
      type: question.type,
      options: question.options ? question.options.map(opt => ({
        text: opt.text,
        // Don't include isCorrect for students
      })) : [],
      // Don't include correctAnswer or explanation
    }))
  };

  res.status(200).json({
    success: true,
    message: 'Successfully joined quiz',
    data: quizDetails
  });
});

/**
 * @desc    Submit quiz answers
 * @route   POST /api/students/submit-answers
 * @access  Private (Student)
 */
exports.submitAnswers = asyncHandler(async (req, res, next) => {
  const { quizId, answers, timeSpent } = req.body;

  if (!quizId || !answers || !Array.isArray(answers)) {
    return next(
      new ErrorResponse('Quiz ID and answers array are required', 400)
    );
  }

  // Find quiz and populate questions
  const quiz = await Quiz.findById(quizId).populate('questions');

  if (!quiz) {
    return next(
      new ErrorResponse('Quiz not found', 404)
    );
  }

  // Check if quiz is still active
  if (!quiz.isActive) {
    return next(
      new ErrorResponse('Quiz is not active', 400)
    );
  }

  // Check if quiz has ended
  if (quiz.endDate && new Date() > quiz.endDate) {
    return next(
      new ErrorResponse('Quiz submission time has ended', 400)
    );
  }

  // Find participant
  const participantIndex = quiz.participants.findIndex(
    p => p.student.toString() === req.user._id.toString()
  );

  if (participantIndex === -1) {
    return next(
      new ErrorResponse('You have not joined this quiz', 400)
    );
  }

  const participant = quiz.participants[participantIndex];

  // Check if already submitted
  if (participant.status === 'completed') {
    return next(
      new ErrorResponse('You have already submitted answers for this quiz', 400)
    );
  }

  // Calculate score and format answers
  let correctAnswers = 0;
  const totalQuestions = quiz.questions.length;
  const detailedResults = [];
  const formattedAnswers = [];

  for (let i = 0; i < answers.length; i++) {
    const answer = answers[i];
    const question = quiz.questions.find(q => q._id.toString() === answer.questionId);
    
    if (!question) continue;

    let isCorrect = false;
    let correctAnswer = '';

    // Extract the student's answer (could be 'answer' or 'selectedAnswer')
    const studentAnswer = answer.answer || answer.selectedAnswer;

    if (question.type === 'multiple_choice') {
      const correctOption = question.options.find(opt => opt.isCorrect);
      correctAnswer = correctOption ? correctOption.text : '';
      isCorrect = correctAnswer === studentAnswer;
    } else if (question.type === 'true_false') {
      correctAnswer = question.correctAnswer;
      // Case-insensitive comparison for true/false questions
      isCorrect = studentAnswer && correctAnswer && 
                  studentAnswer.toString().toLowerCase() === correctAnswer.toString().toLowerCase();
    } else if (question.type === 'essay') {
      // For essay questions, we'll need manual grading
      correctAnswer = question.correctAnswer;
      isCorrect = null; // Will be graded manually
    }

    if (isCorrect === true) {
      correctAnswers++;
    }

    // Format answer for saving to database (according to schema)
    formattedAnswers.push({
      question: question._id,
      selectedAnswer: studentAnswer,
      isCorrect: isCorrect
    });

    detailedResults.push({
      questionId: question._id,
      questionContent: question.content,
      studentAnswer: studentAnswer,
      correctAnswer: correctAnswer,
      isCorrect: isCorrect,
      explanation: question.explanation
    });
  }

  // Calculate score percentage
  const scorePercentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

  // Update participant with formatted answers
  quiz.participants[participantIndex].answers = formattedAnswers;
  quiz.participants[participantIndex].score = scorePercentage;
  quiz.participants[participantIndex].status = 'completed';
  quiz.participants[participantIndex].submittedAt = new Date();
  if (timeSpent !== undefined && timeSpent !== null) {
    quiz.participants[participantIndex].timeSpent = timeSpent;
  }

  await quiz.save();

  // Update user's participated quizzes
  await User.findByIdAndUpdate(req.user._id, {
    $push: {
      participatedQuizzes: {
        quiz: quizId,
        score: scorePercentage,
        completedAt: new Date()
      }
    }
  });

  res.status(200).json({
    success: true,
    message: 'Answers submitted successfully',
    data: {
      score: scorePercentage,
      correctAnswers: correctAnswers,
      totalQuestions: totalQuestions,
      detailedResults: detailedResults
    }
  });
});

/**
 * @desc    Get quiz results for student
 * @route   GET /api/students/quiz-results/:quizId
 * @access  Private (Student)
 */
exports.getQuizResults = asyncHandler(async (req, res, next) => {
  const { quizId } = req.params;

  const quiz = await Quiz.findById(quizId).populate('questions');

  if (!quiz) {
    return next(
      new ErrorResponse('Quiz not found', 404)
    );
  }

  // Find participant
  const participant = quiz.participants.find(
    p => p.student.toString() === req.user._id.toString()
  );

  if (!participant) {
    return next(
      new ErrorResponse('You have not participated in this quiz', 404)
    );
  }

  if (participant.status !== 'completed') {
    return next(
      new ErrorResponse('You have not completed this quiz yet', 400)
    );
  }

  // Create user answers map
  const userAnswers = {};
  if (participant.answers) {
    participant.answers.forEach(answer => {
      userAnswers[answer.question.toString()] = answer.selectedAnswer;
    });
  }

  // Calculate stats if not present
  const totalQuestions = quiz.questions.length;
  const correctAnswers = participant.answers ? 
    participant.answers.filter(answer => answer.isCorrect === true).length : 0;
  const score = participant.score || 0;

  // Calculate time spent more accurately
  let timeSpent = participant.timeSpent || null;
  if (!timeSpent && (participant.startedAt || participant.joinedAt) && (participant.completedAt || participant.submittedAt)) {
    const startTime = new Date(participant.startedAt || participant.joinedAt);
    const endTime = new Date(participant.completedAt || participant.submittedAt);
    const diffInSeconds = Math.round((endTime.getTime() - startTime.getTime()) / 1000);
    // Convert to minutes, but keep precision for times less than 1 minute
    if (diffInSeconds >= 60) {
      timeSpent = Math.round(diffInSeconds / 60);
    } else if (diffInSeconds > 0) {
      timeSpent = Math.round((diffInSeconds / 60) * 100) / 100; // Keep 2 decimal places
    }
  }
  
  // Fallback: try to calculate from quiz startTime and participant completedAt
  if (!timeSpent && quiz.startTime && (participant.completedAt || participant.submittedAt)) {
    const startTime = new Date(quiz.startTime);
    const endTime = new Date(participant.completedAt || participant.submittedAt);
    const diffInSeconds = Math.round((endTime.getTime() - startTime.getTime()) / 1000);
    if (diffInSeconds >= 60) {
      timeSpent = Math.round(diffInSeconds / 60);
    } else if (diffInSeconds > 0) {
      timeSpent = Math.round((diffInSeconds / 60) * 100) / 100;
    }
  }

  res.status(200).json({
    success: true,
    data: {
      quiz: {
        _id: quiz._id,
        id: quiz._id,
        title: quiz.title,
        topic: quiz.topic,
        description: quiz.description,
        duration: quiz.duration || quiz.timeLimit || null,
        startTime: quiz.startDate || quiz.startTime || null,
        endTime: quiz.endDate || quiz.endTime || null
      },
      result: {
        score: score,
        correctAnswers: correctAnswers,
        totalQuestions: totalQuestions,
        completedAt: participant.submittedAt || participant.completedAt,
        timeSpent: timeSpent
      },
      questions: quiz.questions.map(question => ({
        _id: question._id,
        id: question._id,
        content: question.content,
        type: question.type,
        options: question.options,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation
      })),
      userAnswers: userAnswers
    }
  });
});

/**
 * @desc    Get student's quiz history
 * @route   GET /api/students/history
 * @access  Private (Student)
 */
exports.getQuizHistory = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  // Find all quizzes where user participated
  const quizzes = await Quiz.find({
    'participants.student': req.user._id
  }).populate('createdBy', 'name')
    .sort({ 'participants.completedAt': -1 })
    .skip(skip)
    .limit(limit);

  const total = await Quiz.countDocuments({
    'participants.student': req.user._id
  });

  const history = quizzes.map(quiz => {
    const participant = quiz.participants.find(
      p => p.student.toString() === req.user._id.toString()
    );

    // Calculate stats
    const totalQuestions = quiz.questions.length;
    const correctAnswers = participant.answers ? 
      participant.answers.filter(answer => answer.isCorrect === true).length : 0;

    return {
      _id: quiz._id,
      title: quiz.title,
      topic: quiz.topic,
      createdBy: quiz.createdBy.name,
      joinedAt: participant.joinedAt,
      completedAt: participant.submittedAt || participant.completedAt,
      status: participant.status,
      score: participant.score || 0,
      correctAnswers: correctAnswers,
      totalQuestions: totalQuestions
    };
  });

  res.status(200).json({
    success: true,
    data: {
      data: history,
      pagination: {
        current: page,
        limit: limit,
        total: total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * @desc    Get active quizzes (public quizzes student can join)
 * @route   GET /api/students/available-quizzes
 * @access  Private (Student)
 */
exports.getAvailableQuizzes = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const currentDate = new Date();
  const studentId = req.user._id;

  // First, get all active quizzes that haven't ended
  let quizQuery = {
    isActive: true,
    $or: [
      { endDate: { $gt: currentDate } },
      { endDate: null }
    ]
  };

  // Get all quizzes first
  const allQuizzes = await Quiz.find(quizQuery)
    .populate('createdBy', 'name')
    .populate('questions')
    .select('_id title description topic duration startDate endDate createdBy questions participants')
    .sort({ createdAt: -1 });

  // Filter out quizzes the student has already joined
  const availableQuizzes = allQuizzes.filter(quiz => {
    // Check if student has already joined this quiz
    const hasJoined = quiz.participants && quiz.participants.some(
      participant => participant.student && participant.student.toString() === studentId.toString()
    );
    return !hasJoined;
  });

  // Apply pagination
  const paginatedQuizzes = availableQuizzes.slice(skip, skip + limit);

  // Format response
  const formattedQuizzes = paginatedQuizzes.map(quiz => ({
    _id: quiz._id,
    id: quiz._id, // For frontend compatibility
    title: quiz.title,
    description: quiz.description,
    topic: quiz.topic,
    duration: quiz.duration,
    questionsCount: quiz.questions ? quiz.questions.length : 0,
    teacher: quiz.createdBy ? quiz.createdBy.name : 'Unknown',
    startDate: quiz.startDate,
    endDate: quiz.endDate,
    isActive: quiz.isActive
  }));

  const total = availableQuizzes.length;

  res.status(200).json({
    success: true,
    data: {
      data: formattedQuizzes,
      pagination: {
        current: page,
        limit: limit,
        total: total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * @desc    Get quiz question for student (only for joined quizzes)
 * @route   GET /api/students/quiz-question/:questionId
 * @access  Private (Student)
 */
exports.getQuizQuestion = asyncHandler(async (req, res, next) => {
  const { questionId } = req.params;

  if (!questionId) {
    return next(
      new ErrorResponse('Question ID is required', 400)
    );
  }

  // Find the question
  const question = await Question.findById(questionId);

  if (!question) {
    return next(
      new ErrorResponse('Question not found', 404)
    );
  }

  // Check if student has joined a quiz that contains this question
  const quiz = await Quiz.findOne({
    questions: questionId,
    'participants.student': req.user._id,
    isActive: true
  });

  if (!quiz) {
    return next(
      new ErrorResponse('You are not authorized to access this question. Make sure you have joined the quiz.', 403)
    );
  }

  // Remove correct answers from options for security
  let questionData = question.toObject();
  
  // For multiple choice questions, remove the isCorrect flag from options
  if (questionData.type === 'multiple_choice' && questionData.options) {
    questionData.options = questionData.options.map(option => ({
      text: option.text,
      _id: option._id
    }));
  }

  // Remove correct_answer field for security during quiz taking
  delete questionData.correct_answer;
  delete questionData.explanation;

  res.status(200).json({
    success: true,
    data: questionData
  });
});

/**
 * @desc    Get quiz details for student (only for joined quizzes)
 * @route   GET /api/students/quiz/:quizId
 * @access  Private (Student)
 */
exports.getQuizById = asyncHandler(async (req, res, next) => {
  const { quizId } = req.params;
  const studentId = req.user._id;

  if (!quizId) {
    return next(
      new ErrorResponse('Quiz ID is required', 400)
    );
  }

  // Find quiz and populate questions
  const quiz = await Quiz.findById(quizId)
    .populate('questions')
    .populate('createdBy', 'name email');

  if (!quiz) {
    return next(
      new ErrorResponse('Quiz not found', 404)
    );
  }

  // Check if quiz is active
  if (!quiz.isActive) {
    return next(
      new ErrorResponse('Quiz is not active', 400)
    );
  }

  // Check if student has joined this quiz
  const participant = quiz.participants.find(
    p => p.student && p.student.toString() === studentId.toString()
  );

  if (!participant) {
    return next(
      new ErrorResponse('You have not joined this quiz', 403)
    );
  }

  // Check if quiz has ended
  if (quiz.endDate && new Date() > quiz.endDate) {
    return next(
      new ErrorResponse('Quiz has already ended', 400)
    );
  }

  // Ensure questions are populated
  if (!quiz.questions || quiz.questions.length === 0 || typeof quiz.questions[0] === 'string') {
    return next(
      new ErrorResponse('Quiz questions not found or not properly loaded', 500)
    );
  }

  // Return quiz details with questions but without correct answers
  const quizDetails = {
    _id: quiz._id,
    id: quiz._id,
    title: quiz.title,
    description: quiz.description,
    topic: quiz.topic,
    duration: quiz.duration,
    startDate: quiz.startDate,
    endDate: quiz.endDate,
    createdBy: quiz.createdBy,
    totalQuestions: quiz.questions.length,
    participantStatus: participant.status,
    questions: quiz.questions.map(question => ({
      _id: question._id,
      id: question._id,
      content: question.content,
      type: question.type,
      options: question.options ? question.options.map(opt => ({
        text: opt.text,
        // Don't include isCorrect for students
      })) : [],
      // Don't include correctAnswer or explanation for students taking quiz
    }))
  };

  res.status(200).json({
    success: true,
    data: quizDetails
  });
});

/**
 * @desc    Get joined quizzes that haven't been started yet
 * @route   GET /api/students/joined-quizzes
 * @access  Private (Student)
 */
exports.getJoinedQuizzes = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  const studentId = req.user._id;
  const currentDate = new Date();
  const includeCompleted = req.query.includeCompleted === 'true';

  // Determine status filter based on query parameter
  const statusFilter = includeCompleted 
    ? { $in: ['joined', 'in_progress', 'completed'] }
    : { $in: ['joined', 'in_progress'] };

  // Find all quizzes where user has joined
  const quizzes = await Quiz.find({
    'participants.student': studentId,
    'participants.status': statusFilter,
    isActive: true,
    // Only apply date filter if not including completed quizzes
    ...(includeCompleted ? {} : {
      $or: [
        { endDate: { $gt: currentDate } },
        { endDate: null }
      ]
    })
  }).populate('createdBy', 'name')
    .populate('questions')
    .sort({ 'participants.joinedAt': -1 })
    .skip(skip)
    .limit(limit);

  const total = await Quiz.countDocuments({
    'participants.student': studentId,
    'participants.status': statusFilter,
    isActive: true,
    // Only apply date filter if not including completed quizzes
    ...(includeCompleted ? {} : {
      $or: [
        { endDate: { $gt: currentDate } },
        { endDate: null }
      ]
    })
  });

  const joinedQuizzes = quizzes.map(quiz => {
    const participant = quiz.participants.find(
      p => p.student.toString() === studentId.toString()
    );

    return {
      _id: quiz._id,
      id: quiz._id, // For frontend compatibility
      title: quiz.title,
      description: quiz.description,
      topic: quiz.topic,
      duration: quiz.duration,
      questionsCount: quiz.questions ? quiz.questions.length : 0,
      teacher: quiz.createdBy ? quiz.createdBy.name : 'Unknown',
      startDate: quiz.startDate,
      endDate: quiz.endDate,
      joinedAt: participant.joinedAt,
      status: participant.status,
      isActive: quiz.isActive,
      canStart: participant.status === 'joined' || participant.status === 'in_progress',
      completedAt: participant.completedAt || null,
      submittedAt: participant.submittedAt || null
    };
  });

  res.status(200).json({
    success: true,
    data: {
      data: joinedQuizzes,
      pagination: {
        current: page,
        limit: limit,
        total: total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * @desc    Start taking a quiz (track start time)
 * @route   POST /api/students/start-quiz/:quizId
 * @access  Private (Student)
 */
exports.startQuiz = asyncHandler(async (req, res, next) => {
  const { quizId } = req.params;

  if (!quizId) {
    return next(
      new ErrorResponse('Quiz ID is required', 400)
    );
  }

  // Find quiz
  const quiz = await Quiz.findById(quizId);

  if (!quiz) {
    return next(
      new ErrorResponse('Quiz not found', 404)
    );
  }

  // Check if quiz is active
  if (!quiz.isActive) {
    return next(
      new ErrorResponse('Quiz is not active', 400)
    );
  }

  // Check if quiz has ended
  if (quiz.endDate && new Date() > quiz.endDate) {
    return next(
      new ErrorResponse('Quiz has already ended', 400)
    );
  }

  // Find participant
  const participantIndex = quiz.participants.findIndex(
    p => p.student.toString() === req.user._id.toString()
  );

  if (participantIndex === -1) {
    return next(
      new ErrorResponse('You have not joined this quiz', 400)
    );
  }

  const participant = quiz.participants[participantIndex];

  // Update participant status to in_progress and set start time
  if (participant.status === 'joined') {
    quiz.participants[participantIndex].status = 'in_progress';
    quiz.participants[participantIndex].startedAt = new Date();
    await quiz.save();
  }

  res.status(200).json({
    success: true,
    message: 'Quiz started successfully',
    data: {
      startedAt: quiz.participants[participantIndex].startedAt || quiz.participants[participantIndex].joinedAt,
      duration: quiz.duration
    }
  });
});
