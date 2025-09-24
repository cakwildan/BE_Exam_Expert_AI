/**
 * Email Test Script
 * Test email functionality
 */

const { sendEmail } = require('./email');
require('dotenv').config();

const testEmail = async () => {
  console.log('Testing email configuration...');
  console.log('Email Host:', process.env.EMAIL_HOST);
  console.log('Email Port:', process.env.EMAIL_PORT);
  console.log('Email User:', process.env.EMAIL_USER);
  
  try {
    const result = await sendEmail({
      email: 'test@example.com', // Ganti dengan email test Anda
      subject: 'ExamExpert-AI Email Test',
      message: 'This is a test email from ExamExpert-AI system.\n\nIf you receive this, email configuration is working correctly!'
    });
    
    if (result) {
      console.log('✅ Email sent successfully!');
    } else {
      console.log('❌ Email sending failed');
    }
  } catch (error) {
    console.error('❌ Email test error:', error);
  }
};

// Run test if called directly
if (require.main === module) {
  testEmail();
}

module.exports = testEmail;
