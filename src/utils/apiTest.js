/**
 * API Test Script
 * A simple script to test the API endpoints
 */

const axios = require('axios');
require('dotenv').config();

const API_URL = `http://localhost:${process.env.PORT || 5000}/api`;
let authToken = '';

// Test user credentials
const testUser = {
  name: 'Test Teacher',
  email: 'test.teacher@examexpert.ai',
  password: 'password123',
  role: 'teacher'
};

// Test functions
const tests = {
  // Auth tests
  async register() {
    try {
      console.log('Testing user registration...');
      const response = await axios.post(`${API_URL}/auth/register`, testUser);
      console.log('Registration successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Registration failed:', error.response?.data || error.message);
      // If user already exists, try login instead
      return await tests.login();
    }
  },

  async login() {
    try {
      console.log('Testing user login...');
      const response = await axios.post(`${API_URL}/auth/login`, {
        email: testUser.email,
        password: testUser.password
      });
      console.log('Login successful:', response.data);
      authToken = response.data.data.token;
      return response.data;
    } catch (error) {
      console.error('Login failed:', error.response?.data || error.message);
      throw error;
    }
  },

  async getProfile() {
    try {
      console.log('Testing get profile...');
      const response = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log('Get profile successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Get profile failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Question tests
  async generateQuestions() {
    try {
      console.log('Testing question generation...');
      const response = await axios.post(
        `${API_URL}/questions/generate`,
        {
          topic: 'mathematics',
          type: 'multiple_choice',
          count: 3,
          difficulty: 'medium'
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      console.log('Question generation successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Question generation failed:', error.response?.data || error.message);
      throw error;
    }
  },

  async approveQuestions(questions) {
    try {
      console.log('Testing question approval...');
      const response = await axios.post(
        `${API_URL}/questions/approve`,
        { questions },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      console.log('Question approval successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Question approval failed:', error.response?.data || error.message);
      throw error;
    }
  },

  async getQuestions() {
    try {
      console.log('Testing get questions...');
      const response = await axios.get(`${API_URL}/questions`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log('Get questions successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Get questions failed:', error.response?.data || error.message);
      throw error;
    }
  },

  // Quiz tests
  async createQuiz(questions) {
    try {
      console.log('Testing quiz creation...');
      const response = await axios.post(
        `${API_URL}/quizzes`,
        {
          title: 'Test Mathematics Quiz',
          description: 'A test quiz for mathematics',
          topic: 'mathematics',
          questions: questions.map(q => q._id),
          duration: 30
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );
      console.log('Quiz creation successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Quiz creation failed:', error.response?.data || error.message);
      throw error;
    }
  },

  async getQuizzes() {
    try {
      console.log('Testing get quizzes...');
      const response = await axios.get(`${API_URL}/quizzes`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log('Get quizzes successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Get quizzes failed:', error.response?.data || error.message);
      throw error;
    }
  }
};

// Run tests
async function runTests() {
  try {
    console.log('Starting API tests...');
    
    // Auth tests
    const userData = await tests.register();
    
    // Make sure we have a valid token before proceeding
    if (userData && userData.data && userData.data.token) {
      authToken = userData.data.token;
      console.log('Authentication token set successfully');
      
      // Now proceed with authenticated requests
      await tests.getProfile();
      
      // Question tests
      const generatedQuestions = await tests.generateQuestions();
      if (generatedQuestions && generatedQuestions.data) {
        const approvedQuestions = await tests.approveQuestions(generatedQuestions.data);
        if (approvedQuestions && approvedQuestions.data) {
          // Quiz tests
          await tests.createQuiz(approvedQuestions.data);
          await tests.getQuizzes();
        }
      }
      
      console.log('All tests completed successfully!');
    } else {
      console.error('Failed to obtain authentication token');
    }
  } catch (error) {
    console.error('Test suite failed:', error.message);
  }
}

// Check if this file is being run directly
if (require.main === module) {
  runTests();
}

module.exports = { tests, runTests };
