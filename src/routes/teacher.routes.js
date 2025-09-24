/**
 * Teacher Routes
 * Routes for teacher registration and approval process
 **/

const express = require('express');
const {
  registerAsTeacher,
  getPendingTeachers,
  getTeacherDetails,
  approveRejectTeacher,
  checkRegistrationStatus,
  getQuizResults,
  getStudentQuizDetails
} = require('../controllers/teacher.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

router.post(
  '/register',
  upload.fields([
    { name: 'document_degree', maxCount: 1 },
    { name: 'document_certification', maxCount: 1 },
    { name: 'document_reference_letter', maxCount: 1 },
    { name: 'document_other', maxCount: 3 }
  ]),
  registerAsTeacher
);

router.get('/status', protect, checkRegistrationStatus);

// Teacher only routes (protected)
router.get('/quiz-results/:quizId', protect, authorize('teacher'), getQuizResults);

router.get('/quiz-results/:quizId/student/:studentId', protect, authorize('teacher'), getStudentQuizDetails);

// Admin only routes

router.get('/pending', protect, authorize('admin'), getPendingTeachers);

router.get('/:id', protect, authorize('admin'), getTeacherDetails);

router.put('/:id/approval', protect, authorize('admin'), approveRejectTeacher);

module.exports = router;
