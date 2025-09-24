/**
 * User Routes
 * Routes for user profile management and admin user management
 **/

const express = require('express');
const {
  getAllUsers,
  getUserById,
  updateUser,
  changePassword,
  deleteUser
} = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// All routes are protected
router.use(protect);

// Admin-only routes
router.get('/', authorize('admin'), getAllUsers);
router.delete('/:id', authorize('admin'), deleteUser);

router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.put('/:id/change-password', changePassword);

module.exports = router;
