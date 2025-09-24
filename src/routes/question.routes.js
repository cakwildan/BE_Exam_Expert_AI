/**
 * Question Routes
 * Routes for question generation, filtering, and management
 **/

const express = require('express');
const {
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
} = require('../controllers/question.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const { validateQuestionGeneration } = require('../middleware/validation.middleware');

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/generate', authorize('teacher', 'admin'), validateQuestionGeneration, generateAIQuestions);

router.post('/approve', authorize('teacher', 'admin'), approveQuestions);
router.get('/', authorize('teacher', 'admin'), getMyQuestions);
router.put('/:id', authorize('teacher', 'admin'), updateQuestion);
router.delete('/:id', authorize('teacher', 'admin'), deleteQuestion);

// Get question by ID (auth required, but no role restriction)
router.get('/:id', getQuestionById);

router.get('/pending-review', authorize('teacher', 'admin'), getPendingQuestions);

router.put('/:id/approve', authorize('teacher', 'admin'), approveQuestion);

router.put('/:id/reject', authorize('teacher', 'admin'), rejectQuestion);

router.post('/approve-multiple', authorize('teacher', 'admin'), approveMultipleQuestions);

module.exports = router;
