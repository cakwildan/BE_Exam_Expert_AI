/**
 * Test Admin Notification System
 * Quick test to verify that admin notifications are sent to all admin users
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Import models and utilities
const User = require('../models/user.model');
const { sendAdminNotificationLetter } = require('./letterTemplates');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected for testing'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

const testAdminNotification = async () => {
  try {
    console.log('🧪 Testing Admin Notification System...\n');

    // Get all admin users
    const admins = await User.find({ role: 'admin' });
    console.log(`Found ${admins.length} admin user(s):`);
    
    admins.forEach((admin, index) => {
      console.log(`${index + 1}. ${admin.name} (${admin.email})`);
    });
    
    if (admins.length === 0) {
      console.log('❌ No admin users found. Please run the seeder first.');
      process.exit(1);
    }

    console.log('\n📧 Sending test admin notifications...\n');

    // Test sending notification to all admins
    const testTeacherData = {
      teacherName: 'Test Teacher Registration',
      teacherEmail: 'test.teacher@example.com',
      institution: 'Test University',
      expertise: 'Computer Science'
    };

    const notificationPromises = admins.map(async (admin, index) => {
      console.log(`Sending notification ${index + 1}/${admins.length} to ${admin.email}...`);
      
      try {
        const success = await sendAdminNotificationLetter({
          adminName: admin.name,
          adminEmail: admin.email,
          ...testTeacherData
        });
        
        if (success) {
          console.log(`✅ Successfully sent to ${admin.email}`);
          return { email: admin.email, success: true };
        } else {
          console.log(`❌ Failed to send to ${admin.email}`);
          return { email: admin.email, success: false };
        }
      } catch (error) {
        console.log(`❌ Error sending to ${admin.email}:`, error.message);
        return { email: admin.email, success: false, error: error.message };
      }
    });

    // Wait for all notifications to complete
    const results = await Promise.all(notificationPromises);
    
    console.log('\n📊 Test Results:');
    console.log('================');
    
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);
    
    console.log(`✅ Successful: ${successful.length}/${results.length}`);
    console.log(`❌ Failed: ${failed.length}/${results.length}`);
    
    if (failed.length > 0) {
      console.log('\nFailed notifications:');
      failed.forEach(result => {
        console.log(`- ${result.email}: ${result.error || 'Unknown error'}`);
      });
    }
    
    console.log('\n🎉 Admin notification test completed!');
    console.log('\nNote: Check the admin email inboxes to verify the professional letter templates were received.');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
};

// Run the test
testAdminNotification();
