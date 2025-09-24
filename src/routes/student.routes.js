/**
 * Student Routes
 * Routes for student-specific functionality
 **/

const express = require('express');
const {
  joinQuiz,
  submitAnswers,
  getQuizResults,
  getQuizHistory,
  getAvailableQuizzes,
  getJoinedQuizzes,
  getQuizQuestion,
  getQuizById,
  startQuiz
} = require('../controllers/student.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// All routes are protected and require student role
router.use(protect);
router.use(authorize('student'));

router.post('/join-quiz', joinQuiz);

router.post('/start-quiz/:quizId', startQuiz);

router.post('/submit-answers', submitAnswers);

router.get('/quiz-results/:quizId', getQuizResults);

router.get('/history', getQuizHistory);

router.get('/available-quizzes', getAvailableQuizzes);

router.get('/joined-quizzes', getJoinedQuizzes);

router.get('/quiz/:quizId', getQuizById);

module.exports = router;
