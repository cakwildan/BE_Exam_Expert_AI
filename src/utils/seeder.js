/**
 * Database Seeder
 * Seeds the database with initial data for testing and development
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Import models
const User = require('../models/user.model');
const Question = require('../models/question.model');
const Quiz = require('../models/quiz.model');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected for seeding'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Sample data
const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin',
    status: 'active'
  },
  {
    name: 'Demo Teacher',
    email: 'teacher@example.com',
    password: 'password123',
    role: 'teacher',
    status: 'active',
    teacherInfo: {
      institution: 'ExamExpert Demo University',
      expertise: 'Mathematics & Science',
      experience: 5
    }
  },
  {
    name: 'Demo Student',
    email: 'student@example.com',
    password: 'password123',
    role: 'student',
    status: 'active'
  },
  {
    name: 'Pending Teacher',
    email: 'pending.teacher@example.com',
    password: 'password123',
    role: 'teacher',
    status: 'pending',
    teacherInfo: {
      institution: 'Example High School',
      expertise: 'Physics',
      experience: 3
    }
  },
  {
    name: 'Additional Student',
    email: 'student2@example.com',
    password: 'password123',
    role: 'student',
    status: 'active'
  }
];

const questions = [
  {
    content: 'Berapakah nilai π (pi) hingga dua tempat desimal?',
    type: 'multiple_choice',
    subject: 'Matematika',
    grade: 'SMA Kelas 1',
    chapter: 'Bilangan',
    difficulty: 'easy',
    options: [
      { text: '3.14', isCorrect: true },
      { text: '3.16', isCorrect: false },
      { text: '3.12', isCorrect: false },
      { text: '3.18', isCorrect: false }
    ],
    explanation: 'Nilai π adalah sekitar 3.14159, yang dibulatkan menjadi 3.14 ketika dinyatakan hingga dua tempat desimal.'
  },
  {
    content: 'Teorema Pythagoras menyatakan bahwa dalam segitiga siku-siku, kuadrat panjang hipotenusa sama dengan jumlah kuadrat dari kedua sisi lainnya.',
    type: 'true_false',
    subject: 'Matematika',
    grade: 'SMA Kelas 2',
    chapter: 'Geometri',
    difficulty: 'medium',
    correctAnswer: 'true',
    explanation: 'Teorema Pythagoras adalah hubungan fundamental dalam geometri Euclidean. Menyatakan bahwa a² + b² = c², dimana c adalah hipotenusa dan a serta b adalah kedua sisi lain dari segitiga siku-siku.'
  },
  {
    content: 'Jelaskan konsep integral dalam kalkulus dan berikan contoh penerapannya dalam kehidupan nyata.',
    type: 'essay',
    subject: 'Matematika',
    grade: 'SMA Kelas 3',
    chapter: 'Kalkulus',
    difficulty: 'hard',
    correctAnswer: 'Integral adalah proses mencari luas di bawah kurva. Ini adalah kebalikan dari proses diferensiasi. Dalam kehidupan nyata, integral dapat digunakan untuk menghitung jarak total yang ditempuh oleh suatu objek berdasarkan fungsi kecepatannya, atau untuk mencari jumlah total suatu zat yang terakumulasi dari waktu ke waktu berdasarkan laju perubahannya.',
    explanation: 'Jawaban yang baik harus menjelaskan konsep matematika integral dan memberikan setidaknya satu contoh penerapan konkret dalam dunia nyata.'
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Question.deleteMany({});
    await Quiz.deleteMany({});
    
    console.log('Database cleared');
    
    // Create users
    const adminUser = await User.create(users[0]);
    const teacherUser = await User.create(users[1]);
    const studentUser = await User.create(users[2]);
    const pendingTeacherUser = await User.create(users[3]);
    const additionalStudentUser = await User.create(users[4]);
    
    console.log('Users seeded');
    
    // Create questions
    const seededQuestions = await Question.insertMany(
      questions.map(question => ({
        ...question,
        createdBy: teacherUser._id,
        status: 'approved',
        approvedBy: teacherUser._id,
        approvedAt: new Date(),
        aiGenerated: false,
        tags: [question.subject, question.grade, question.chapter, question.difficulty, question.type]
      }))
    );
    
    console.log('Questions seeded');
    
    // Create a quiz
    const quiz = await Quiz.create({
      title: 'Kuis Matematika',
      description: 'Kuis contoh yang mencakup konsep dasar matematika',
      subject: 'Matematika',
      grade: 'SMA Kelas 2',
      chapter: 'Geometri',
      questions: seededQuestions.map(q => q._id),
      createdBy: teacherUser._id,
      duration: 30,
      isActive: true,
      accessCode: 'TEST01',
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    });
    
    // Add quiz to teacher's created quizzes
    await User.findByIdAndUpdate(
      teacherUser._id,
      { $push: { createdQuizzes: quiz._id } }
    );
    
    console.log('Quiz seeded');
    
    console.log('\n=== DATABASE SEEDED SUCCESSFULLY ===');
    console.log('\n🔑 Demo Credentials:');
    console.log('Admin: admin@example.com / password123');
    console.log('Teacher: teacher@example.com / password123');
    console.log('Student: student@example.com / password123');
    console.log('\n📚 Additional Test Accounts:');
    console.log('Pending Teacher: pending.teacher@example.com / password123');
    console.log('Student 2: student2@example.com / password123');
    console.log('\n🎯 Test Quiz Access Code: TEST01');
    console.log('Quiz Title: Kuis Matematika');
    console.log('\n✅ Database seeding completed!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();
