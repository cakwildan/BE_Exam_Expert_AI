/**
 * Upload Middleware
 * Handles file uploads for document verification
 */

const multer = require('multer');
const path = require('path');
const ErrorResponse = require('../utils/errorResponse');

// Set storage engine
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'uploads/temp'); // Temporary upload location
  },
  filename: function(req, file, cb) {
    // Create unique filename: timestamp_originalname
    cb(null, `${Date.now()}_${file.originalname.replace(/\s+/g, '_')}`);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Accept images, PDFs, and documents
  const allowedFileTypes = /jpeg|jpg|png|pdf|doc|docx/;
  // Check extension
  const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
  // Check mime type
  const mimetype = allowedFileTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new ErrorResponse(`File type not supported. Please upload images (JPEG, PNG) or documents (PDF, DOC, DOCX)`, 400));
  }
};

// Initialize upload
const upload = multer({
  storage: storage,
  limits: { 
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: fileFilter
});

module.exports = upload;
