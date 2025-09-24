/**
 * Email Testing Utility
 * Comprehensive utility for testing email configuration and letter templates
 */

const { testEmailConfig, sendEmail } = require('./email');
const { sendWelcomeLetter, sendTeacherApprovalLetter, sendQuizInvitationLetter } = require('./letterTemplates');

/**
 * Test email configuration
 * @returns {Promise<Boolean>} - Configuration test result
 */
const testEmailConfiguration = async () => {
  console.log('🔧 Testing email configuration...');
  
  try {
    const isConfigValid = await testEmailConfig();
    
    if (isConfigValid) {
      console.log('✅ Email configuration test passed');
      return true;
    } else {
      console.log('❌ Email configuration test failed');
      return false;
    }
  } catch (error) {
    console.error('❌ Email configuration test error:', error.message);
    return false;
  }
};

/**
 * Send test email to verify email functionality
 * @param {String} recipientEmail - Email address to send test email
 * @returns {Promise<Boolean>} - Test email result
 */
const sendTestEmail = async (recipientEmail) => {
  console.log(`📧 Sending test email to: ${recipientEmail}`);
  
  try {
    const subject = 'ExamExpert AI - Email Configuration Test';
    const message = `
Hello!

This is a test email from ExamExpert AI to verify that the email configuration is working correctly.

If you received this email, it means:
✅ SMTP configuration is correct
✅ Email sending functionality is working
✅ Email delivery is successful

Test Details:
- Sent at: ${new Date().toISOString()}
- From: ExamExpert AI System
- Purpose: Email configuration verification

Best regards,
ExamExpert AI Team
    `;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #007bff; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          .success { background-color: #d4edda; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; color: #666; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>ExamExpert AI - Email Test</h2>
          </div>
          <div class="content">
            <h3>✅ Email Configuration Test Successful!</h3>
            
            <div class="success">
              <p><strong>Congratulations!</strong> If you received this email, it means your ExamExpert AI email configuration is working correctly.</p>
            </div>
            
            <p>This test confirms that:</p>
            <ul>
              <li>SMTP configuration is correct</li>
              <li>Email sending functionality is working</li>
              <li>Email delivery is successful</li>
            </ul>
            
            <p><strong>Test Details:</strong></p>
            <p>Sent at: ${new Date().toISOString()}<br>
            From: ExamExpert AI System<br>
            Purpose: Email configuration verification</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 ExamExpert AI. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const success = await sendEmail({
      email: recipientEmail,
      subject,
      message,
      html
    });
    
    if (success) {
      console.log('✅ Test email sent successfully');
      return true;
    } else {
      console.log('❌ Test email failed to send');
      return false;
    }
  } catch (error) {
    console.error('❌ Test email error:', error.message);
    return false;
  }
};

/**
 * Test all letter templates
 * @param {String} recipientEmail - Email address to send test emails
 * @returns {Promise<Object>} - Test results for all templates
 */
const testAllLetterTemplates = async (recipientEmail) => {
  console.log(`📧 Testing all letter templates with recipient: ${recipientEmail}`);
  
  const results = {
    welcomeLetter: false,
    teacherApproval: false,
    quizInvitation: false,
    totalTests: 3,
    passedTests: 0
  };
  
  try {
    // Test welcome letter
    console.log('📝 Testing welcome letter template...');
    results.welcomeLetter = await sendWelcomeLetter({
      name: 'Test User',
      email: recipientEmail,
      role: 'student'
    });
    if (results.welcomeLetter) results.passedTests++;
    
    // Test teacher approval letter
    console.log('📝 Testing teacher approval letter template...');
    results.teacherApproval = await sendTeacherApprovalLetter({
      name: 'Test Teacher',
      email: recipientEmail
    });
    if (results.teacherApproval) results.passedTests++;
    
    // Test quiz invitation letter
    console.log('📝 Testing quiz invitation letter template...');
    results.quizInvitation = await sendQuizInvitationLetter({
      studentName: 'Test Student',
      studentEmail: recipientEmail,
      teacherName: 'Test Teacher',
      quizTitle: 'Sample Quiz Test',
      accessCode: 'TEST123',
      quizDescription: 'This is a test quiz invitation to verify email template functionality.',
      duration: 30,
      endDate: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
    });
    if (results.quizInvitation) results.passedTests++;
    
    console.log(`📊 Template testing completed: ${results.passedTests}/${results.totalTests} tests passed`);
    
    return results;
  } catch (error) {
    console.error('❌ Template testing error:', error.message);
    return results;
  }
};

/**
 * Run comprehensive email system test
 * @param {String} recipientEmail - Email address for testing
 * @returns {Promise<Object>} - Comprehensive test results
 */
const runEmailSystemTest = async (recipientEmail) => {
  console.log('🚀 Starting comprehensive email system test...');
  
  const testResults = {
    configuration: false,
    basicEmail: false,
    templates: {
      welcomeLetter: false,
      teacherApproval: false,
      quizInvitation: false
    },
    summary: {
      totalTests: 5,
      passedTests: 0,
      status: 'FAILED'
    }
  };
  
  try {
    // Test 1: Configuration
    console.log('\n1. Testing email configuration...');
    testResults.configuration = await testEmailConfiguration();
    if (testResults.configuration) testResults.summary.passedTests++;
    
    if (!testResults.configuration) {
      console.log('❌ Email configuration failed. Stopping tests.');
      return testResults;
    }
    
    // Test 2: Basic email
    console.log('\n2. Testing basic email sending...');
    testResults.basicEmail = await sendTestEmail(recipientEmail);
    if (testResults.basicEmail) testResults.summary.passedTests++;
    
    // Test 3: Templates
    console.log('\n3. Testing letter templates...');
    const templateResults = await testAllLetterTemplates(recipientEmail);
    testResults.templates = {
      welcomeLetter: templateResults.welcomeLetter,
      teacherApproval: templateResults.teacherApproval,
      quizInvitation: templateResults.quizInvitation
    };
    testResults.summary.passedTests += templateResults.passedTests;
    
    // Calculate final status
    if (testResults.summary.passedTests === testResults.summary.totalTests) {
      testResults.summary.status = 'PASSED';
      console.log('\n🎉 All email system tests PASSED!');
    } else if (testResults.summary.passedTests > 0) {
      testResults.summary.status = 'PARTIAL';
      console.log(`\n⚠️  Email system tests PARTIALLY PASSED: ${testResults.summary.passedTests}/${testResults.summary.totalTests}`);
    } else {
      testResults.summary.status = 'FAILED';
      console.log('\n❌ All email system tests FAILED!');
    }
    
    return testResults;
  } catch (error) {
    console.error('❌ Email system test error:', error.message);
    return testResults;
  }
};

// CLI execution
if (require.main === module) {
  require('dotenv').config();
  
  const recipientEmail = process.argv[2];
  
  if (!recipientEmail) {
    console.log('Usage: node letterTest.js <recipient-email>');
    console.log('Example: node letterTest.js test@example.com');
    process.exit(1);
  }
  
  runEmailSystemTest(recipientEmail)
    .then((results) => {
      console.log('\n📋 Final Test Results:');
      console.log('='.repeat(40));
      console.log(`Configuration Test: ${results.configuration ? '✅ PASS' : '❌ FAIL'}`);
      console.log(`Basic Email Test: ${results.basicEmail ? '✅ PASS' : '❌ FAIL'}`);
      console.log(`Welcome Letter: ${results.templates.welcomeLetter ? '✅ PASS' : '❌ FAIL'}`);
      console.log(`Teacher Approval: ${results.templates.teacherApproval ? '✅ PASS' : '❌ FAIL'}`);
      console.log(`Quiz Invitation: ${results.templates.quizInvitation ? '✅ PASS' : '❌ FAIL'}`);
      console.log('='.repeat(40));
      console.log(`Overall Status: ${results.summary.status}`);
      console.log(`Tests Passed: ${results.summary.passedTests}/${results.summary.totalTests}`);
      
      process.exit(results.summary.status === 'PASSED' ? 0 : 1);
    })
    .catch((error) => {
      console.error('Test execution error:', error);
      process.exit(1);
    });
}

module.exports = {
  testEmailConfiguration,
  sendTestEmail,
  testAllLetterTemplates,
  runEmailSystemTest
};
