/**
 * Mock Question Generator
 * Generates sample questions for testing without relying on external API
 */

/**
 * Generate mock questions for testing
 * @param {string} subject - The subject for which questions should be generated
 * @param {string} grade - Grade level (SMA Kelas 1, SMA Kelas 2, SMA Kelas 3)
 * @param {string} chapter - Chapter for which questions should be generated
 * @param {string} type - Question type (multiple_choice, true_false, essay)
 * @param {number} count - Number of questions to generate
 * @param {string} difficulty - Difficulty level (easy, medium, hard)
 * @returns {Array} - Array of generated questions
 */
const generateMockQuestions = (subject, grade, chapter, type, count = 5, difficulty = 'medium') => {
  const questions = [];
  
  // Generate the specified number of questions
  for (let i = 1; i <= count; i++) {
    let question = {
      subject,
      grade,
      chapter,
      difficulty,
      type,
      aiGenerated: true,
      isApproved: false,
      tags: [subject, grade, chapter, difficulty, type]
    };
    
    // Generate question based on type
    if (type === 'multiple_choice') {
      question = {
        ...question,
        content: `Sample ${difficulty} multiple-choice question #${i} about ${subject} ${grade} chapter ${chapter}`,
        options: [
          { text: `Option A for question #${i}`, isCorrect: i % 4 === 0 },
          { text: `Option B for question #${i}`, isCorrect: i % 4 === 1 },
          { text: `Option C for question #${i}`, isCorrect: i % 4 === 2 },
          { text: `Option D for question #${i}`, isCorrect: i % 4 === 3 }
        ],
        explanation: `This is an explanation for the ${difficulty} multiple-choice question #${i} about ${subject} ${grade} chapter ${chapter}`
      };
    } else if (type === 'true_false') {
      question = {
        ...question,
        content: `Sample ${difficulty} true/false question #${i} about ${subject} ${grade} chapter ${chapter}`,
        correctAnswer: i % 2 === 0 ? 'true' : 'false',
        explanation: `This is an explanation for the ${difficulty} true/false question #${i} about ${subject} ${grade} chapter ${chapter}`
      };
    } else if (type === 'essay') {
      question = {
        ...question,
        content: `Sample ${difficulty} essay question #${i} about ${subject} ${grade} chapter ${chapter}`,
        correctAnswer: `This is a model answer for the ${difficulty} essay question #${i} about ${subject} ${grade} chapter ${chapter}`,
        explanation: `This is an explanation for the ${difficulty} essay question #${i} about ${subject} ${grade} chapter ${chapter}`
      };
    }
    
    questions.push(question);
  }
  
  return questions;
};

module.exports = { generateMockQuestions };
