/**
 * Migration Script - Convert topic to subject, grade, chapter
 * This script will update existing Questions and Quizzes to use the new schema
 */

const mongoose = require('mongoose');
const Question = require('../models/question.model');
const Quiz = require('../models/quiz.model');

// Configuration from environment
require('dotenv').config();

const subjectMapping = {
  'matematika': 'Matematika',
  'fisika': 'Fisika',
  'kimia': 'Kimia',
  'biologi': 'Biologi',
  'sejarah': 'Sejarah',
  'geografi': 'Geografi',
  'ekonomi': 'Ekonomi',
  'sosiologi': 'Sosiologi',
  'bahasa indonesia': 'Bahasa Indonesia',
  'bahasa inggris': 'Bahasa Inggris'
};

const getSubjectFromTopic = (topic) => {
  if (!topic) return 'Matematika'; // default
  const lowercaseTopic = topic.toLowerCase();
  return subjectMapping[lowercaseTopic] || 'Matematika';
};

const getDefaultGrade = () => {
  return 'SMA Kelas 2'; // default grade
};

const getChapterFromTopic = (topic) => {
  if (!topic) return 'Umum';
  
  // Simple mapping based on common topics
  const topicLower = topic.toLowerCase();
  if (topicLower.includes('aljabar')) return 'Aljabar';
  if (topicLower.includes('geometri')) return 'Geometri';
  if (topicLower.includes('trigonometri')) return 'Trigonometri';
  if (topicLower.includes('kalkulus')) return 'Kalkulus';
  if (topicLower.includes('bilangan')) return 'Bilangan';
  
  return 'Umum'; // default chapter
};

const migrateQuestions = async () => {
  try {
    console.log('🔄 Starting Questions migration...');
    
    // Find all questions that still have 'topic' field
    const questionsToMigrate = await Question.find({ topic: { $exists: true } });
    console.log(`Found ${questionsToMigrate.length} questions to migrate`);
    
    let migratedCount = 0;
    for (const question of questionsToMigrate) {
      try {
        const subject = getSubjectFromTopic(question.topic);
        const grade = getDefaultGrade();
        const chapter = getChapterFromTopic(question.topic);
        
        // Update the question
        await Question.findByIdAndUpdate(question._id, {
          $set: {
            subject: subject,
            grade: grade,
            chapter: chapter
          },
          $unset: {
            topic: 1 // Remove the old topic field
          }
        });
        
        migratedCount++;
        if (migratedCount % 10 === 0) {
          console.log(`Migrated ${migratedCount}/${questionsToMigrate.length} questions...`);
        }
      } catch (error) {
        console.error(`Failed to migrate question ${question._id}:`, error.message);
      }
    }
    
    console.log(`✅ Successfully migrated ${migratedCount} questions`);
  } catch (error) {
    console.error('❌ Error migrating questions:', error);
    throw error;
  }
};

const migrateQuizzes = async () => {
  try {
    console.log('🔄 Starting Quizzes migration...');
    
    // Find all quizzes that still have 'topic' field
    const quizzesToMigrate = await Quiz.find({ topic: { $exists: true } });
    console.log(`Found ${quizzesToMigrate.length} quizzes to migrate`);
    
    let migratedCount = 0;
    for (const quiz of quizzesToMigrate) {
      try {
        const subject = getSubjectFromTopic(quiz.topic);
        const grade = getDefaultGrade();
        const chapter = getChapterFromTopic(quiz.topic);
        
        // Update the quiz
        await Quiz.findByIdAndUpdate(quiz._id, {
          $set: {
            subject: subject,
            grade: grade,
            chapter: chapter
          },
          $unset: {
            topic: 1 // Remove the old topic field
          }
        });
        
        migratedCount++;
        console.log(`Migrated quiz: ${quiz.title} -> ${subject} | ${grade} | ${chapter}`);
      } catch (error) {
        console.error(`Failed to migrate quiz ${quiz._id}:`, error.message);
      }
    }
    
    console.log(`✅ Successfully migrated ${migratedCount} quizzes`);
  } catch (error) {
    console.error('❌ Error migrating quizzes:', error);
    throw error;
  }
};

const runMigration = async () => {
  try {
    console.log('🚀 Starting database migration...');
    console.log('Converting topic -> subject, grade, chapter');
    
    // Connect to MongoDB
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/examexpert';
    await mongoose.connect(mongoUri);
    console.log('📦 Connected to MongoDB');
    
    // Run migrations
    await migrateQuestions();
    await migrateQuizzes();
    
    console.log('🎉 Migration completed successfully!');
    
  } catch (error) {
    console.error('💥 Migration failed:', error);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.disconnect();
    console.log('📦 Disconnected from MongoDB');
  }
};

// Run migration if this file is executed directly
if (require.main === module) {
  runMigration();
}

module.exports = {
  runMigration,
  migrateQuestions,
  migrateQuizzes
};
