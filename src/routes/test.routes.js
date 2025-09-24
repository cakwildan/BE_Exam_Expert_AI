/**
 * Test Routes
 * Routes for testing various system functionalities
 */

const express = require('express');
const { sendEmail } = require('../utils/email');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/email', protect, authorize('admin'), async (req, res) => {
  try {
    const { email, subject, message } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email address is required'
      });
    }

    const result = await sendEmail({
      email: email,
      subject: subject || 'ExamExpert-AI Test Email',
      message: message || 'This is a test email from ExamExpert-AI system.\n\nIf you receive this, email configuration is working correctly!'
    });

    if (result) {
      res.status(200).json({
        success: true,
        message: 'Test email sent successfully',
        data: {
          recipient: email,
          subject: subject || 'ExamExpert-AI Test Email'
        }
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to send test email'
      });
    }
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

router.get('/ping', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ExamExpert-AI API is running!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

router.get('/db', protect, authorize('admin'), async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const User = require('../models/user.model');

    // Test database connection
    const dbStatus = mongoose.connection.readyState;
    const dbStates = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };

    // Count documents in database
    const userCount = await User.countDocuments();

    res.status(200).json({
      success: true,
      message: 'Database connection test',
      data: {
        status: dbStates[dbStatus],
        readyState: dbStatus,
        userCount: userCount,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Database test error:', error);
    res.status(500).json({
      success: false,
      message: 'Database test failed',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
