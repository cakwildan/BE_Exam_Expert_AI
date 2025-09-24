/**
 * Integrasi Perplexity API
 * Menangani komunikasi dengan Perplexity API untuk menghasilkan soal dalam bahasa Indonesia
 */

const axios = require('axios');

/**
 * Menghasilkan soal menggunakan Perplexity API dalam bahasa Indonesia
 * @param {string} subject - Mata pelajaran untuk soal yang akan dibuat
 * @param {string} grade - Kelas (SMA Kelas 1, SMA Kelas 2, SMA Kelas 3)
 * @param {string} chapter - Bab untuk soal yang akan dibuat
 * @param {string} type - Jenis soal (multiple_choice, true_false, essay)
 * @param {number} count - Jumlah soal yang akan dibuat
 * @param {string} difficulty - Tingkat kesulitan (easy, medium, hard)
 * @returns {Promise<Array>} - Array soal yang dihasilkan dalam bahasa Indonesia
 */
const generateQuestions = async (subject, grade, chapter, type, count = 5, difficulty = 'medium') => {
  try {
    // Get API key and configuration from environment variables
    const apiKey = process.env.PERPLEXITY_API_KEY;
    const model = process.env.PERPLEXITY_MODEL || 'sonar-pro';
    const maxTokens = parseInt(process.env.PERPLEXITY_MAX_TOKENS) || 4000;
    const temperature = parseFloat(process.env.PERPLEXITY_TEMPERATURE) || 0.7;
    const topP = parseFloat(process.env.PERPLEXITY_TOP_P) || 0.9;
    
    if (!apiKey) {
      throw new Error('Perplexity API key is missing');
    }
    
    // Log configuration (without API key)
    console.log('Perplexity API Configuration:', {
      model,
      maxTokens,
      temperature,
      topP
    });

    // Construct appropriate prompt based on question type
    let prompt = '';
    
    if (type === 'multiple_choice') {
      prompt = `Buatlah ${count} soal pilihan ganda dengan tingkat kesulitan ${difficulty} untuk mata pelajaran ${subject} kelas ${grade} pada bab ${chapter} dalam bahasa Indonesia. 
      Untuk setiap soal, berikan 4 pilihan (A, B, C, D) dengan tepat satu jawaban yang benar. 
      Format setiap soal sebagai objek JSON dengan struktur berikut:
      {
        "content": "Teks soal dalam bahasa Indonesia",
        "options": [
          {"text": "Pilihan A", "isCorrect": false},
          {"text": "Pilihan B", "isCorrect": true},
          {"text": "Pilihan C", "isCorrect": false},
          {"text": "Pilihan D", "isCorrect": false}
        ],
        "explanation": "Penjelasan jawaban yang benar dalam bahasa Indonesia"
      }
      Berikan hasil dalam bentuk array JSON dari objek-objek soal tersebut. Pastikan semua teks menggunakan bahasa Indonesia yang baik dan benar.`;
    } else if (type === 'true_false') {
      prompt = `Buatlah ${count} soal benar/salah dengan tingkat kesulitan ${difficulty} untuk mata pelajaran ${subject} kelas ${grade} pada bab ${chapter} dalam bahasa Indonesia.
      Format setiap soal sebagai objek JSON dengan struktur berikut:
      {
        "content": "Pernyataan soal dalam bahasa Indonesia",
        "correctAnswer": "true" atau "false" (huruf kecil saja),
        "explanation": "Penjelasan mengapa pernyataan tersebut benar atau salah dalam bahasa Indonesia"
      }
      Penting: Gunakan hanya huruf kecil "true" atau "false" untuk field correctAnswer.
      Berikan hasil dalam bentuk array JSON dari objek-objek soal tersebut. Pastikan semua teks menggunakan bahasa Indonesia yang baik dan benar.`;
    } else if (type === 'essay') {
      prompt = `Buatlah ${count} soal essay dengan tingkat kesulitan ${difficulty} untuk mata pelajaran ${subject} kelas ${grade} pada bab ${chapter} dalam bahasa Indonesia.
      Format setiap soal sebagai objek JSON dengan struktur berikut:
      {
        "content": "Soal essay dalam bahasa Indonesia",
        "correctAnswer": "Jawaban model atau poin-poin kunci yang harus disertakan dalam bahasa Indonesia",
        "explanation": "Penjelasan tentang apa yang membuat jawaban yang baik dalam bahasa Indonesia"
      }
      Berikan hasil dalam bentuk array JSON dari objek-objek soal tersebut. Pastikan semua teks menggunakan bahasa Indonesia yang baik dan benar.`;
    }

    // Log request information (without API key)
    console.log(`Mengirim permintaan ke Perplexity API untuk ${count} soal ${type} tingkat ${difficulty} mata pelajaran ${subject} kelas ${grade} bab ${chapter}`);
    
    // Make API request to Perplexity
    const response = await axios.post(
      'https://api.perplexity.ai/chat/completions',
      {
        model: model,
        messages: [
          {
            role: 'system',
            content: 'Anda adalah seorang pendidik ahli yang membuat soal ujian berkualitas tinggi dalam bahasa Indonesia. Selalu berikan respons dalam format JSON yang rapi dan gunakan bahasa Indonesia yang baik dan benar.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: maxTokens,
        temperature: temperature,
        top_p: topP
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    // Log successful API response (without sensitive data)
    console.log('Respons dari Perplexity API berhasil diterima');

    // Parse the response to extract the generated questions
    const generatedContent = response.data.choices[0].message.content;
    
    // Extract JSON array from the response
    const jsonMatch = generatedContent.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Gagal mengurai soal yang dihasilkan - format JSON tidak ditemukan');
    }
    
    const questions = JSON.parse(jsonMatch[0]);
    
    // Validate that questions are in Indonesian
    console.log(`Berhasil menghasilkan ${questions.length} soal dalam bahasa Indonesia`);
    
    // Add metadata to each question
    return questions.map(question => ({
      ...question,
      type,
      subject,
      grade,
      chapter,
      difficulty,
      aiGenerated: true,
      isApproved: false,
      tags: [subject, grade, chapter, difficulty, type]
    }));
  } catch (error) {
    // Enhanced error logging with detailed information
    console.error('Error saat menghasilkan soal:', {
      subject,
      grade,
      chapter,
      type,
      count,
      difficulty,
      errorMessage: error.message,
      errorResponse: error.response?.data
    });
    
    // Provide more specific error message based on the error type
    if (error.response) {
      // The request was made and the server responded with a status code outside of 2xx range
      throw new Error(`Error Perplexity API (${error.response.status}): ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      // The request was made but no response was received
      throw new Error('Tidak ada respons dari Perplexity API. Silakan periksa koneksi internet Anda.');
    } else {
      // Something happened in setting up the request
      throw new Error(`Gagal menghasilkan soal: ${error.message}`);
    }
  }
};

module.exports = { generateQuestions };
