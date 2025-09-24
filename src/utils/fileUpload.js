/**
 * File Upload Utility
 * Handles file storage and management for document verification
 */

const fs = require('fs');
const path = require('path');
const ErrorResponse = require('./errorResponse');

/**
 * Upload a file to the specified directory
 * @param {Object} file - File object from multer
 * @param {String} directory - Target directory path (relative to uploads folder)
 * @returns {Promise<String>} - URL path to the uploaded file
 */
exports.uploadFile = async (file, directory) => {
  try {
    // Create uploads directory if it doesn't exist
    const baseDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(baseDir)) {
      fs.mkdirSync(baseDir);
    }
    
    // Create temp directory if it doesn't exist
    const tempDir = path.join(baseDir, 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir);
    }
    
    // Create target directory if it doesn't exist
    const targetDir = path.join(baseDir, directory);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    
    // Source file path (from multer temp storage)
    const sourcePath = file.path;
    
    // Generate target filename
    const filename = `${Date.now()}_${path.basename(file.originalname).replace(/\s+/g, '_')}`;
    const targetPath = path.join(targetDir, filename);
    
    // Move file from temp to target directory
    fs.copyFileSync(sourcePath, targetPath);
    fs.unlinkSync(sourcePath); // Remove temp file
    
    // Return relative path for storage in database
    return `/uploads/${directory}/${filename}`;
  } catch (error) {
    console.error('File upload error:', error);
    throw new ErrorResponse('Error uploading file', 500);
  }
};

/**
 * Delete a file from storage
 * @param {String} filePath - Path to the file (relative to server root)
 * @returns {Promise<Boolean>} - Success status
 */
exports.deleteFile = async (filePath) => {
  try {
    const fullPath = path.join(process.cwd(), filePath);
    
    // Check if file exists
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('File deletion error:', error);
    return false;
  }
};
