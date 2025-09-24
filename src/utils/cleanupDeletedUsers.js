/**
 * Cleanup Deleted Users
 * Script to permanently remove users that were soft deleted
 */

const User = require('../models/user.model');
const mongoose = require('mongoose');
require('dotenv').config();

const cleanupDeletedUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find all users with status 'deleted'
    const deletedUsers = await User.find({ status: 'deleted' });
    console.log(`Found ${deletedUsers.length} soft-deleted users`);

    if (deletedUsers.length > 0) {
      // Show deleted users before cleanup
      console.log('\nDeleted users to be removed:');
      deletedUsers.forEach(user => {
        console.log(`- ${user.name} (${user.email}) - Role: ${user.role} - Deleted at: ${user.deletedAt}`);
      });

      // Permanently delete all soft-deleted users
      const result = await User.deleteMany({ status: 'deleted' });
      console.log(`\nSuccessfully removed ${result.deletedCount} users from database`);
    } else {
      console.log('No soft-deleted users found');
    }

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Error during cleanup:', error);
    process.exit(1);
  }
};

// Run the cleanup if this file is executed directly
if (require.main === module) {
  cleanupDeletedUsers();
}

module.exports = cleanupDeletedUsers;
