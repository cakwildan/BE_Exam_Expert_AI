/**
 * Teacher Controller
 * Handles teacher registration and approval functionality
 */

const User = require('../models/user.model');
const { uploadFile } = require('../utils/fileUpload');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { sendEmail } = require('../utils/email');
const { sendAdminNotificationLetter, sendTeacherRegistrationConfirmationLetter } = require('../utils/letterTemplates');
const Quiz = require('../models/quiz.model');

/**
 * @desc    Register as a teacher (requires admin approval)
 * @route   POST /api/teachers/register
 * @access  Public
 */
exports.registerAsTeacher = asyncHandler(async (req, res, next) => {
  const { 
    name, 
    email, 
    password, 
    institution, 
    expertise, 
    experience 
  } = req.body;

  // Validate required fields
  if (!name || !email || !password || !institution || !expertise) {
    return next(
      new ErrorResponse('Please provide all required information', 400)
    );
  }

  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(
      new ErrorResponse('Email already registered', 400)
    );
  }

  // Create user with pending status
  const user = new User({
    name,
    email,
    password,
    role: 'teacher', // Set role as teacher
    status: 'pending', // Set status as pending for admin approval
    teacherInfo: {
      institution,
      expertise,
      experience: experience || 0
    }
  });

  // Save user to database
  await user.save();

  // Handle document uploads
  if (req.files && Object.keys(req.files).length > 0) {
    const documents = [];
    
    // Process each uploaded document field
    for (const [fieldName, fileArray] of Object.entries(req.files)) {
      for (const file of fileArray) {
        // Map field names to correct document types based on model enum
        const documentTypeMap = {
          'document_degree': 'degree',
          'document_certification': 'certification',
          'document_reference_letter': 'reference_letter',
          'document_other': 'other'
        };
        
        const documentType = documentTypeMap[fieldName];
        
        if (!documentType) {
          // Skip unknown document fields
          continue;
        }
        
        try {
          // Upload file to storage
          const documentUrl = await uploadFile(file, `teachers/${user._id}/documents`);
          
          // Get description using the original field name format
          const descriptionKey = fieldName.replace('document_', 'description_');
          
          // Add to documents array
          documents.push({
            documentType,
            documentUrl,
            description: req.body[descriptionKey] || ''
          });
        } catch (uploadError) {
          // Continue with other files even if one fails
        }
      }
    }
    
    // Update user with document information
    if (documents.length > 0) {
      user.teacherInfo.verificationDocuments = documents;
      await user.save();
    }
  }

  // Notify admins about new teacher registration (don't block registration if email fails)
  const timestamp = new Date().toISOString();
  console.log(`[TEACHER-REGISTRATION] ${timestamp} - Starting admin notification process for teacher:`, {
    teacherName: name,
    teacherEmail: email,
    institution: institution,
    expertise: expertise,
    userId: user._id
  });

  try {
    const admins = await User.find({ role: 'admin' });
    console.log(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Found ${admins.length} admin(s) to notify:`, {
      adminCount: admins.length,
      adminEmails: admins.map(admin => admin.email),
      teacherName: name
    });

    if (admins.length > 0) {
      let successCount = 0;
      let failureCount = 0;
      
      for (const admin of admins) {
        console.log(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Sending notification to admin:`, {
          adminName: admin.name,
          adminEmail: admin.email,
          teacherName: name,
          teacherEmail: email
        });

        try {
          const notificationResult = await sendAdminNotificationLetter({
            adminName: admin.name,
            adminEmail: admin.email,
            teacherName: name,
            teacherEmail: email,
            institution: institution,
            expertise: expertise
          });

          if (notificationResult) {
            successCount++;
            console.log(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Admin notification sent successfully:`, {
              adminName: admin.name,
              adminEmail: admin.email,
              teacherName: name,
              success: true
            });
          } else {
            failureCount++;
            console.error(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Admin notification failed to send:`, {
              adminName: admin.name,
              adminEmail: admin.email,
              teacherName: name,
              success: false,
              reason: 'sendAdminNotificationLetter returned false'
            });
          }
        } catch (emailError) {
          failureCount++;
          console.error(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Exception sending admin notification:`, {
            adminName: admin.name,
            adminEmail: admin.email,
            teacherName: name,
            error: emailError.message,
            stack: emailError.stack
          });
        }
      }

      console.log(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Admin notification process completed:`, {
        teacherName: name,
        teacherEmail: email,
        totalAdmins: admins.length,
        successCount: successCount,
        failureCount: failureCount,
        success: successCount > 0
      });
    } else {
      console.warn(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - No admins found in system to notify about teacher registration:`, {
        teacherName: name,
        teacherEmail: email
      });
    }
  } catch (notificationError) {
    console.error(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Error in admin notification process:`, {
      teacherName: name,
      teacherEmail: email,
      error: notificationError.message,
      stack: notificationError.stack
    });
    // Don't throw error - registration should still succeed
  }

  // Send confirmation email to teacher (don't block registration if email fails)
  console.log(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Starting teacher confirmation email process:`, {
    teacherName: name,
    teacherEmail: email,
    institution: institution,
    expertise: expertise,
    userId: user._id
  });

  try {
    const confirmationResult = await sendTeacherRegistrationConfirmationLetter({
      teacherName: name,
      teacherEmail: email,
      institution: institution,
      expertise: expertise
    });

    if (confirmationResult) {
      console.log(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Teacher confirmation email sent successfully:`, {
        teacherName: name,
        teacherEmail: email,
        success: true
      });
    } else {
      console.error(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Teacher confirmation email failed to send:`, {
        teacherName: name,
        teacherEmail: email,
        success: false,
        reason: 'sendTeacherRegistrationConfirmationLetter returned false'
      });
    }
  } catch (confirmationError) {
    console.error(`[TEACHER-REGISTRATION] ${new Date().toISOString()} - Exception sending teacher confirmation email:`, {
      teacherName: name,
      teacherEmail: email,
      error: confirmationError.message,
      stack: confirmationError.stack
    });
    // Don't throw error - registration should still succeed
  }

  // Send response
  res.status(201).json({
    success: true,
    message: 'Teacher registration submitted successfully. Your account is pending approval by an administrator.',
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      status: user.status
    }
  });
});

/**
 * @desc    Get all pending teacher registrations
 * @route   GET /api/teachers/pending
 * @access  Admin
 */
exports.getPendingTeachers = asyncHandler(async (req, res, next) => {
  const pendingTeachers = await User.find({ 
    role: 'teacher', 
    status: 'pending' 
  }).select('name email teacherInfo createdAt');

  res.status(200).json({
    success: true,
    count: pendingTeachers.length,
    data: pendingTeachers
  });
});

/**
 * @desc    Get teacher registration details
 * @route   GET /api/teachers/:id
 * @access  Admin
 */
exports.getTeacherDetails = asyncHandler(async (req, res, next) => {
  const teacher = await User.findOne({ 
    _id: req.params.id,
    role: 'teacher'
  }).select('-password');

  if (!teacher) {
    return next(
      new ErrorResponse(`Teacher not found with id ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: teacher
  });
});

/**
 * @desc    Approve or reject teacher registration
 * @route   PUT /api/teachers/:id/approval
 * @access  Admin
 */
exports.approveRejectTeacher = asyncHandler(async (req, res, next) => {
  const { status, rejectionReason } = req.body;

  // Validate status
  if (status !== 'active' && status !== 'rejected') {
    return next(
      new ErrorResponse('Status must be either active or rejected', 400)
    );
  }

  // If rejecting, reason is required
  if (status === 'rejected' && !rejectionReason) {
    return next(
      new ErrorResponse('Rejection reason is required', 400)
    );
  }

  // Find teacher
  const teacher = await User.findOne({ 
    _id: req.params.id,
    role: 'teacher',
    status: 'pending'
  });

  if (!teacher) {
    return next(
      new ErrorResponse(`Pending teacher not found with id ${req.params.id}`, 404)
    );
  }

  // Update teacher status
  teacher.status = status;
  if (status === 'rejected') {
    teacher.rejectionReason = rejectionReason;
  }
  
  await teacher.save();

  // Send notification email to teacher
  const timestamp = new Date().toISOString();
  const subject = status === 'active' 
    ? 'Your Teacher Registration Has Been Approved' 
    : 'Your Teacher Registration Has Been Rejected';
  
  const text = status === 'active'
    ? `Congratulations! Your registration as a teacher has been approved. You can now log in and access all teacher features.`
    : `We regret to inform you that your registration as a teacher has been rejected. Reason: ${rejectionReason}. Please contact the administrator for more information.`;

  console.log(`[TEACHER-APPROVAL] ${timestamp} - Sending ${status} notification to teacher:`, {
    teacherId: teacher._id,
    teacherName: teacher.name,
    teacherEmail: teacher.email,
    status: status,
    subject: subject,
    rejectionReason: status === 'rejected' ? rejectionReason : null
  });

  try {
    const emailResult = await sendEmail({
      email: teacher.email,
      subject,
      message: text
    });

    if (emailResult) {
      console.log(`[TEACHER-APPROVAL] ${new Date().toISOString()} - Teacher notification sent successfully:`, {
        teacherId: teacher._id,
        teacherName: teacher.name,
        teacherEmail: teacher.email,
        status: status,
        emailSent: true
      });
    } else {
      console.error(`[TEACHER-APPROVAL] ${new Date().toISOString()} - Teacher notification failed to send:`, {
        teacherId: teacher._id,
        teacherName: teacher.name,
        teacherEmail: teacher.email,
        status: status,
        emailSent: false,
        reason: 'sendEmail returned false'
      });
    }
  } catch (emailError) {
    console.error(`[TEACHER-APPROVAL] ${new Date().toISOString()} - Exception sending teacher notification:`, {
      teacherId: teacher._id,
      teacherName: teacher.name,
      teacherEmail: teacher.email,
      status: status,
      error: emailError.message,
      stack: emailError.stack
    });
  }

  res.status(200).json({
    success: true,
    message: `Teacher registration ${status === 'active' ? 'approved' : 'rejected'} successfully`,
    data: {
      id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      status: teacher.status
    }
  });
});

/**
 * @desc    Check teacher registration status
 * @route   GET /api/teachers/status
 * @access  Private
 */
exports.checkRegistrationStatus = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('-password');

  if (user.role !== 'teacher') {
    return next(
      new ErrorResponse('You are not registered as a teacher', 400)
    );
  }

  res.status(200).json({
    success: true,
    data: {
      status: user.status,
      rejectionReason: user.rejectionReason || null
    }
  });
});

/**
 * @desc    Get quiz results for teacher's quiz
 * @route   GET /api/teachers/quiz-results/:quizId
 * @access  Private (Teacher)
 */
exports.getQuizResults = asyncHandler(async (req, res, next) => {
  const { quizId } = req.params;

  // Find quiz and verify ownership
  const quiz = await Quiz.findById(quizId)
    .populate('questions')
    .populate('participants.student', 'name email');

  if (!quiz) {
    return next(
      new ErrorResponse('Quiz not found', 404)
    );
  }

  // Verify the teacher owns this quiz
  if (quiz.createdBy.toString() !== req.user._id.toString()) {
    return next(
      new ErrorResponse('Not authorized to view this quiz results', 403)
    );
  }

  // Process participants data
  const results = quiz.participants
    .filter(participant => participant.status === 'completed')
    .map(participant => {
      // Calculate stats
      const totalQuestions = quiz.questions.length;
      const correctAnswers = participant.answers ? 
        participant.answers.filter(answer => answer.isCorrect === true).length : 0;
      const score = participant.score || 0;

      return {
        studentId: participant.student._id,
        studentName: participant.student.name,
        studentEmail: participant.student.email,
        joinedAt: participant.joinedAt,
        completedAt: participant.submittedAt || participant.completedAt,
        score: score,
        correctAnswers: correctAnswers,
        totalQuestions: totalQuestions,
        timeSpent: participant.timeSpent || null,
        answers: participant.answers || []
      };
    })
    .sort((a, b) => b.score - a.score); // Sort by score descending

  // Calculate quiz statistics
  const stats = {
    totalParticipants: quiz.participants.length,
    completedParticipants: results.length,
    averageScore: results.length > 0 ? 
      Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length) : 0,
    highestScore: results.length > 0 ? Math.max(...results.map(r => r.score)) : 0,
    lowestScore: results.length > 0 ? Math.min(...results.map(r => r.score)) : 0,
    passRate: results.length > 0 ? 
      Math.round((results.filter(r => r.score >= 60).length / results.length) * 100) : 0
  };

  res.status(200).json({
    success: true,
    data: {
      quiz: {
        _id: quiz._id,
        id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        topic: quiz.topic,
        duration: quiz.duration,
        totalQuestions: quiz.questions.length,
        createdAt: quiz.createdAt,
        startDate: quiz.startDate,
        endDate: quiz.endDate
      },
      statistics: stats,
      results: results,
      questions: quiz.questions.map(question => ({
        _id: question._id,
        id: question._id,
        content: question.content,
        type: question.type,
        options: question.options,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation
      }))
    }
  });
});

/**
 * @desc    Get detailed student answers for a quiz
 * @route   GET /api/teachers/quiz-results/:quizId/student/:studentId
 * @access  Private (Teacher)
 */
exports.getStudentQuizDetails = asyncHandler(async (req, res, next) => {
  const { quizId, studentId } = req.params;

  // Find quiz and verify ownership
  const quiz = await Quiz.findById(quizId)
    .populate('questions')
    .populate('participants.student', 'name email');

  if (!quiz) {
    return next(
      new ErrorResponse('Quiz not found', 404)
    );
  }

  // Verify the teacher owns this quiz
  if (quiz.createdBy.toString() !== req.user._id.toString()) {
    return next(
      new ErrorResponse('Not authorized to view this quiz results', 403)
    );
  }

  // Find the specific participant
  const participant = quiz.participants.find(
    p => p.student._id.toString() === studentId.toString()
  );

  if (!participant) {
    return next(
      new ErrorResponse('Student not found in this quiz', 404)
    );
  }

  // Build detailed answers
  const detailedAnswers = quiz.questions.map(question => {
    const studentAnswer = participant.answers ? 
      participant.answers.find(a => a.question.toString() === question._id.toString()) : null;

    return {
      question: {
        _id: question._id,
        content: question.content,
        type: question.type,
        options: question.options,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation
      },
      studentAnswer: studentAnswer ? studentAnswer.selectedAnswer : null,
      isCorrect: studentAnswer ? studentAnswer.isCorrect : false,
      answered: !!studentAnswer
    };
  });

  const totalQuestions = quiz.questions.length;
  const correctAnswers = participant.answers ? 
    participant.answers.filter(answer => answer.isCorrect === true).length : 0;

  res.status(200).json({
    success: true,
    data: {
      student: {
        _id: participant.student._id,
        name: participant.student.name,
        email: participant.student.email
      },
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        topic: quiz.topic
      },
      result: {
        score: participant.score || 0,
        correctAnswers: correctAnswers,
        totalQuestions: totalQuestions,
        timeSpent: participant.timeSpent || null,
        joinedAt: participant.joinedAt,
        completedAt: participant.submittedAt || participant.completedAt
      },
      answers: detailedAnswers
    }
  });
});
