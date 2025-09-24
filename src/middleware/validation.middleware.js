/**
 * Validation Middleware
 * Validates request data for various API endpoints
 */

/**
 * Validate user registration data
 */
const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  // Check required fields
  if (!name) errors.push('Name is required');
  if (!email) errors.push('Email is required');
  if (!password) errors.push('Password is required');

  // Validate email format
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  if (email && !emailRegex.test(email)) {
    errors.push('Please provide a valid email address');
  }

  // Validate password length
  if (password && password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  // Return errors if any
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

/**
 * Validate login data
 */
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  // Check required fields
  if (!email) errors.push('Email is required');
  if (!password) errors.push('Password is required');

  // Return errors if any
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

/**
 * Validate question generation data
 */
const validateQuestionGeneration = (req, res, next) => {
  const { subject, grade, chapter, type } = req.body;
  const errors = [];

  // Check required fields
  if (!subject) errors.push('Mata pelajaran is required');
  if (!grade) errors.push('Kelas is required');
  if (!chapter) errors.push('Bab is required');
  if (!type) errors.push('Question type is required');

  // Validate question type
  const validTypes = ['multiple_choice', 'true_false', 'essay'];
  if (type && !validTypes.includes(type)) {
    errors.push('Invalid question type. Must be one of: multiple_choice, true_false, essay');
  }

  // Validate grade
  const validGrades = ['SMA Kelas 1', 'SMA Kelas 2', 'SMA Kelas 3'];
  if (grade && !validGrades.includes(grade)) {
    errors.push('Invalid grade. Must be one of: SMA Kelas 1, SMA Kelas 2, SMA Kelas 3');
  }

  // Return errors if any
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

/**
 * Validate quiz creation data
 */
const validateQuizCreation = (req, res, next) => {
  const { title, subject, grade, chapter, questions } = req.body;
  const errors = [];

  // Check required fields
  if (!title) errors.push('Title is required');
  if (!subject) errors.push('Mata pelajaran is required');
  if (!grade) errors.push('Kelas is required');
  if (!chapter) errors.push('Bab is required');
  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    errors.push('At least one question is required');
  }

  // Validate grade
  const validGrades = ['SMA Kelas 1', 'SMA Kelas 2', 'SMA Kelas 3'];
  if (grade && !validGrades.includes(grade)) {
    errors.push('Invalid grade. Must be one of: SMA Kelas 1, SMA Kelas 2, SMA Kelas 3');
  }

  // Return errors if any
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

/**
 * Validate teacher approval/rejection data
 */
const validateTeacherApproval = (req, res, next) => {
  const { reason } = req.body;
  const errors = [];

  // For rejection, reason is required
  if (req.path.includes('reject') && !reason) {
    errors.push('Rejection reason is required');
  }

  // Return errors if any
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateQuestionGeneration,
  validateQuizCreation,
  validateTeacherApproval
};
