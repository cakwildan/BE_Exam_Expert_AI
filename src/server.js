/**
 * ExamExpert-AI Server
 * Main server file for the ExamExpert-AI application
 */

const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Import custom CORS middleware
const { 
  corsMiddleware, 
  additionalSecurityHeaders, 
  validateReferer, 
  createRateLimiter 
} = require('./middleware/cors.middleware');

// Import simple CORS middleware for development
const {
  createSimpleCorsMiddleware,
  simpleSecurityHeaders,
  createSimpleRateLimiter
} = require('./middleware/simple-cors.middleware');

// Import routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const questionRoutes = require('./routes/question.routes');
const quizRoutes = require('./routes/quiz.routes');
const teacherRoutes = require('./routes/teacher.routes');
const adminRoutes = require('./routes/admin.routes');
const studentRoutes = require('./routes/student.routes');
const testRoutes = require('./routes/test.routes');

// Initialize express app
const app = express();
const PORT = process.env.PORT || 5000;

// Log email configuration on startup
console.log('=== EMAIL CONFIGURATION CHECK ===');
console.log('📧 Email Settings:');
console.log('- EMAIL_HOST:', process.env.EMAIL_HOST || '❌ NOT_SET');
console.log('- EMAIL_PORT:', process.env.EMAIL_PORT || '❌ NOT_SET');
console.log('- EMAIL_SECURE:', process.env.EMAIL_SECURE || '❌ NOT_SET');
console.log('- EMAIL_USER:', process.env.EMAIL_USER || '❌ NOT_SET');
console.log('- EMAIL_PASS:', process.env.EMAIL_PASS ? '✅ SET' : '❌ NOT_SET');
console.log('- SUPPORT_EMAIL:', process.env.SUPPORT_EMAIL || '⚠️ NOT_SET (will use EMAIL_USER)');

if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
  console.log('⚠️  WARNING: Email configuration incomplete! Email sending may fail.');
  console.log('   Please set EMAIL_HOST, EMAIL_USER, and EMAIL_PASS in your .env file');
}
console.log('=====================================');
console.log();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Determine which middleware to use based on environment
const isDevelopment = process.env.NODE_ENV === 'development';

if (isDevelopment) {
  console.log('🔓 Running in DEVELOPMENT mode with permissive CORS');
  
  // Development CORS - more permissive
  app.use(createSimpleCorsMiddleware());
  app.use(simpleSecurityHeaders);
  app.use(createSimpleRateLimiter());
  
  // Basic helmet for development
  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  }));
} else {
  console.log('🔒 Running in PRODUCTION mode with strict CORS');
  
  // Production security
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    crossOriginEmbedderPolicy: false
  }));
  
  // Production CORS - strict
  app.use(createRateLimiter());
  app.use(corsMiddleware);
  app.use(additionalSecurityHeaders);
  app.use(validateReferer);
}

app.use(morgan(isDevelopment ? 'dev' : 'combined'));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/test', testRoutes);

// Static directory for uploads
app.use('/uploads', express.static('uploads'));

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to ExamExpert-AI API',
    version: '1.0.0'
  });
});

// Import error handling middleware
const { notFound, errorHandler } = require('./middleware/error.middleware');

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
