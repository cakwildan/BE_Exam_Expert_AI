/**
 * Get question by ID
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
    
    // Teacher/Admin access logic
    const isOwner = question.createdBy && question.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isTeacher = req.user.role === 'teacher';
    
    if (!isOwner && !isAdmin && !isTeacher) {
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
