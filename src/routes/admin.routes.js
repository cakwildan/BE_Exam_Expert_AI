/**
 * Admin Routes
 * Routes for admin-specific functionality
 **/

const express = require('express');
const {
  getPendingTeachers,
  approveTeacher,
  rejectTeacher,
  getSystemStatistics,
  getAllUsers,
  deleteUser,
  getQuestionStatistics
} = require('../controllers/admin.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const { validateTeacherApproval } = require('../middleware/validation.middleware');

const router = express.Router();

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/pending-teachers', getPendingTeachers);

router.put('/approve-teacher/:id', approveTeacher);

router.put('/reject-teacher/:id', validateTeacherApproval, rejectTeacher);

router.get('/statistics', getSystemStatistics);

router.get('/users', getAllUsers);

router.delete('/users/:id', deleteUser);

router.get('/question-statistics', getQuestionStatistics);

module.exports = router;
