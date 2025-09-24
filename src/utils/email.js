/**
 * Email Utility
 * Handles email notifications for system events
 */

const nodemailer = require('nodemailer');

/**
 * Create email transporter with SMTP configuration
 * @returns {Object} - Nodemailer transporter
 */
const createTransporter = () => {
  // Log email configuration (without sensitive data)
  console.log(`[EMAIL-CONFIG] ${new Date().toISOString()} - Creating email transporter with config:`, {
    host: process.env.EMAIL_HOST || 'NOT_SET',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    userSet: !!process.env.EMAIL_USER,
    passSet: !!process.env.EMAIL_PASS,
    rejectUnauthorized: false
  });

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    tls: {
      rejectUnauthorized: false // For development, set to true in production
    }
  });
};

/**
 * Send an email notification
 * @param {Object} options - Email options
 * @param {String} options.email - Recipient email address
 * @param {String} options.subject - Email subject
 * @param {String} options.message - Email message content
 * @param {String} options.html - HTML content (optional)
 * @param {String} options.from - Sender email (optional)
 * @returns {Promise<Boolean>} - Success status
 */
exports.sendEmail = async (options) => {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();
  
  // Log email attempt
  console.log(`[EMAIL-SEND-START] ${timestamp} - Attempting to send email:`, {
    to: options.email,
    subject: options.subject,
    timestamp: timestamp
  });

  try {
    // Validate required options
    if (!options.email || !options.subject || !options.message) {
      const errorMsg = 'Missing required email options: email, subject, or message';
      console.error(`[EMAIL-SEND-ERROR] ${new Date().toISOString()} - Validation failed:`, {
        to: options.email || 'MISSING',
        subject: options.subject || 'MISSING',
        hasMessage: !!options.message,
        error: errorMsg
      });
      throw new Error(errorMsg);
    }

    // Create transporter
    const transporter = createTransporter();

    // Verify transporter configuration
    console.log(`[EMAIL-SEND-INFO] ${new Date().toISOString()} - Verifying SMTP connection for:`, {
      to: options.email,
      host: process.env.EMAIL_HOST || 'NOT_SET'
    });
    
    await transporter.verify();
    console.log(`[EMAIL-SEND-INFO] ${new Date().toISOString()} - SMTP connection verified successfully for:`, {
      to: options.email
    });

    // Define email options
    const mailOptions = {
      from: options.from || `ExamExpert AI <${process.env.EMAIL_USER}>`,
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html || options.message.replace(/\n/g, '<br>')
    };

    // Log email details before sending
    console.log(`[EMAIL-SEND-INFO] ${new Date().toISOString()} - Sending email with details:`, {
      from: mailOptions.from,
      to: mailOptions.to,
      subject: mailOptions.subject,
      hasHtml: !!mailOptions.html,
      messageLength: mailOptions.text.length
    });

    // Send the email
    const info = await transporter.sendMail(mailOptions);
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`[EMAIL-SEND-SUCCESS] ${new Date().toISOString()} - Email sent successfully:`, {
      messageId: info.messageId,
      to: options.email,
      subject: options.subject,
      duration: `${duration}ms`,
      response: info.response,
      accepted: info.accepted,
      rejected: info.rejected
    });
    
    return true;
  } catch (error) {
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.error(`[EMAIL-SEND-ERROR] ${new Date().toISOString()} - Email sending failed:`, {
      to: options?.email || 'UNKNOWN',
      subject: options?.subject || 'UNKNOWN',
      error: error.message,
      code: error.code,
      command: error.command,
      duration: `${duration}ms`,
      stack: error.stack
    });
    
    // Log specific error types for better debugging
    if (error.code === 'EAUTH') {
      console.error(`[EMAIL-SEND-ERROR] ${new Date().toISOString()} - Authentication failed. Check EMAIL_USER and EMAIL_PASS environment variables.`);
    } else if (error.code === 'ECONNECTION') {
      console.error(`[EMAIL-SEND-ERROR] ${new Date().toISOString()} - Connection failed. Check EMAIL_HOST and EMAIL_PORT environment variables.`);
    } else if (error.code === 'EMESSAGE') {
      console.error(`[EMAIL-SEND-ERROR] ${new Date().toISOString()} - Message rejected. Check recipient email format and content.`);
    }
    
    return false;
  }
};

/**
 * Send bulk emails to multiple recipients
 * @param {Array} recipients - Array of recipient email addresses
 * @param {String} subject - Email subject
 * @param {String} message - Email message content
 * @param {String} html - HTML content (optional)
 * @returns {Promise<Object>} - Results with success and failure counts
 */
exports.sendBulkEmail = async (recipients, subject, message, html = null) => {
  const results = {
    success: 0,
    failed: 0,
    errors: []
  };

  try {
    // Send emails in parallel but limit concurrency
    const emailPromises = recipients.map(async (email) => {
      try {
        const success = await exports.sendEmail({
          email,
          subject,
          message,
          html
        });
        
        if (success) {
          results.success++;
        } else {
          results.failed++;
          results.errors.push({ email, error: 'Failed to send email' });
        }
      } catch (error) {
        results.failed++;
        results.errors.push({ email, error: error.message });
      }
    });

    // Wait for all emails to be processed
    await Promise.all(emailPromises);
    
    console.log('Bulk email completed:', {
      total: recipients.length,
      success: results.success,
      failed: results.failed
    });

    return results;
  } catch (error) {
    console.error('Bulk email error:', error);
    return {
      success: 0,
      failed: recipients.length,
      errors: [{ error: error.message }]
    };
  }
};

/**
 * Test email configuration
 * @returns {Promise<Boolean>} - Configuration test result
 */
exports.testEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('Email configuration test passed');
    return true;
  } catch (error) {
    console.error('Email configuration test failed:', error.message);
    return false;
  }
};
