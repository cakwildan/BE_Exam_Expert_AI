/**
 * Authentication Controller
 * Handles user registration, login, and authentication
 */

const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { sendWelcomeLetter } = require('../utils/letterTemplates');

/**
 * Generate JWT token
 * @param {string} id - User ID
 * @returns {string} - JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

/**
 * Register a new user
 * @route POST /api/auth/register
 * @access Public
 */
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Validate role
    const validRoles = ['admin', 'teacher', 'student'];
    if (role && !validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student' // Default to student if no role provided
    });

    if (user) {
      // Send welcome letter (async, don't wait for completion)
      sendWelcomeLetter({
        name: user.name,
        email: user.email,
        role: user.role
      }).catch(error => {
        console.error('Failed to send welcome letter:', error);
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateToken(user._id)
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid user data'
      });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Login user
 * @route POST /api/auth/login
 * @access Public
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact administrator.'
      });
    }

    // Check if teacher status is pending
    if (user.role === 'teacher' && user.status === 'pending') {
      // Allow login but with limited access - return user data with special flag
      return res.status(200).json({
        success: true,
        message: 'Login successful - pending approval',
        data: {
          user: {
            _id: user._id,
            firstName: user.name.split(' ')[0],
            lastName: user.name.split(' ').slice(1).join(' ') || '',
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            isPending: true
          },
          token: generateToken(user._id)
        }
      });
    }

    // Check if teacher status is rejected
    if (user.role === 'teacher' && user.status === 'rejected') {
      return res.status(403).json({
        success: false,
        message: 'Your teacher application has been rejected. Please contact administrator for more information.',
        applicationRejected: true
      });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          _id: user._id,
          firstName: user.name.split(' ')[0],
          lastName: user.name.split(' ').slice(1).join(' ') || '',
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status
        },
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

/**
 * Get current user profile
 * @route GET /api/auth/me
 * @access Private
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching profile',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

module.exports = {
  register,
  login,
  getMe
};
