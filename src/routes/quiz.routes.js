/**
 * Quiz Routes
 * Routes for quiz creation, management, and student participation
 **/

const express = require('express');
const {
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
} = require('../controllers/quiz.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const { validateQuizCreation } = require('../middleware/validation.middleware');

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/', authorize('teacher', 'admin'), validateQuizCreation, createQuiz);
router.get('/', authorize('teacher', 'admin'), getMyQuizzes);
router.put('/:id', authorize('teacher', 'admin'), updateQuiz);
router.delete('/:id', authorize('teacher', 'admin'), deleteQuiz);
router.get('/:id/results', authorize('teacher', 'admin'), getQuizResults);

router.post('/join', authorize('student'), joinQuiz);

router.post('/:id/submit', authorize('student'), submitQuiz);

// Get quiz by ID (all authenticated users)
router.get('/:id', getQuizById);

// Generate access code for quiz (teachers and admins only)
router.post('/:id/generate-code', authorize('teacher', 'admin'), generateAccessCode);

// Deactivate quiz (teachers and admins only)
router.put('/:id/deactivate', authorize('teacher', 'admin'), deactivateQuiz);

// Get quiz participants (teachers and admins only)
router.get('/:id/participants', authorize('teacher', 'admin'), getQuizParticipants);

// Send quiz invitations to specific students (teachers and admins only)
router.post('/:id/send-invitations', authorize('teacher', 'admin'), sendQuizInvitations);

// Send quiz invitation to all students (teachers and admins only)
router.post('/:id/send-broadcast-invitation', authorize('teacher', 'admin'), sendBroadcastInvitation);

router.get('/:id/export', authorize('teacher', 'admin'), exportQuizResults);

module.exports = router;
