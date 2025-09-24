/**
 * Utilitas Template Surat
 * Menangani template surat email untuk pendaftaran pengguna dan notifikasi sistem
 */

const { sendEmail } = require('./email');

/**
 * Send welcome letter for new user registration
 * @param {Object} options - User registration options
 * @param {String} options.name - User's full name
 * @param {String} options.email - User's email address
 * @param {String} options.role - User's role (student, teacher, admin)
 * @returns {Promise<Boolean>} - Success status
 */
exports.sendWelcomeLetter = async (options) => {
  try {
    const { name, email, role } = options;
    
    const subject = 'Selamat Datang di ExamExpert AI - Akun Anda Sudah Siap!';
    
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Selamat Datang di ExamExpert AI</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: #ffffff;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #007bff;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 28px;
            font-weight: bold;
            color: #007bff;
            margin-bottom: 10px;
          }
          .subtitle {
            color: #6c757d;
            font-size: 16px;
          }
          .welcome-message {
            text-align: center;
            margin: 30px 0;
          }
          .role-badge {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 1px;
          }
          .role-student {
            background-color: #d4edda;
            color: #155724;
          }
          .role-teacher {
            background-color: #d1ecf1;
            color: #0c5460;
          }
          .role-admin {
            background-color: #f8d7da;
            color: #721c24;
          }
          .features {
            margin: 30px 0;
          }
          .feature-item {
            display: flex;
            align-items: center;
            margin: 15px 0;
            padding: 15px;
            background-color: #f8f9fa;
            border-radius: 8px;
          }
          .feature-icon {
            width: 40px;
            height: 40px;
            background-color: #007bff;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 15px;
            font-size: 18px;
            color: white;
          }
          .next-steps {
            background-color: #e9ecef;
            padding: 20px;
            border-radius: 8px;
            margin: 30px 0;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #dee2e6;
            color: #6c757d;
            font-size: 14px;
          }
          .btn {
            display: inline-block;
            padding: 12px 24px;
            background-color: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 10px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">ExamExpert AI</div>
            <div class="subtitle">Platform Ujian Cerdas</div>
          </div>
          
          <div class="welcome-message">
            <h2>Selamat bergabung, ${name}! 🎉</h2>
            <p>Akun Anda telah berhasil dibuat sebagai <span class="role-badge role-${role}">${role === 'student' ? 'SISWA' : role === 'teacher' ? 'GURU' : 'ADMIN'}</span></p>
          </div>
          
          <div class="features">
            <h3>Apa yang bisa Anda lakukan dengan ExamExpert AI:</h3>
            
            ${role === 'student' ? `
              <div class="feature-item">
                <div class="feature-icon">📚</div>
                <div>
                  <strong>Ikuti Kuis Interaktif</strong><br>
                  Bergabung dalam kuis menggunakan kode akses dan uji pengetahuan Anda
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">📊</div>
                <div>
                  <strong>Pantau Kemajuan</strong><br>
                  Lihat riwayat kuis dan analisis performa Anda
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">🏆</div>
                <div>
                  <strong>Berkompetisi dan Belajar</strong><br>
                  Tantang diri Anda dengan soal-soal yang dibuat oleh AI
                </div>
              </div>
            ` : role === 'teacher' ? `
              <div class="feature-item">
                <div class="feature-icon">🤖</div>
                <div>
                  <strong>Pembuatan Soal dengan AI</strong><br>
                  Buat soal-soal cerdas secara otomatis menggunakan AI
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">📝</div>
                <div>
                  <strong>Buat Kuis Kustom</strong><br>
                  Susun kuis menarik dari soal-soal yang telah disetujui
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">📈</div>
                <div>
                  <strong>Pantau Performa Siswa</strong><br>
                  Lacak kemajuan siswa dan analisis hasil
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">🔐</div>
                <div>
                  <strong>Kontrol Akses Aman</strong><br>
                  Buat kode akses unik untuk setiap kuis
                </div>
              </div>
            ` : `
              <div class="feature-item">
                <div class="feature-icon">👥</div>
                <div>
                  <strong>Manajemen Pengguna</strong><br>
                  Setujui pendaftaran guru dan kelola akun pengguna
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">📊</div>
                <div>
                  <strong>Analisis Sistem</strong><br>
                  Pantau penggunaan platform dan metrik performa
                </div>
              </div>
              <div class="feature-item">
                <div class="feature-icon">🛠️</div>
                <div>
                  <strong>Administrasi Platform</strong><br>
                  Awasi persetujuan soal dan pengaturan sistem
                </div>
              </div>
            `}
          </div>
          
          <div class="next-steps">
            <h3>🚀 Siap untuk memulai?</h3>
            <p><strong>Langkah Selanjutnya:</strong></p>
            <ul>
              ${role === 'student' ? `
                <li>Masuk ke akun Anda dan jelajahi kuis yang tersedia</li>
                <li>Minta kode akses kuis dari guru Anda</li>
                <li>Lengkapi profil Anda untuk pengalaman yang lebih personal</li>
              ` : role === 'teacher' ? `
                <li><strong>Penting:</strong> Akun Anda sedang menunggu persetujuan dari administrator</li>
                <li>Anda akan menerima email lain setelah akun Anda disetujui</li>
                <li>Setelah disetujui, Anda dapat mulai membuat soal dan kuis</li>
              ` : `
                <li>Masuk dengan kredensial administrator Anda</li>
                <li>Tinjau pendaftaran guru yang tertunda</li>
                <li>Pantau aktivitas sistem dan keterlibatan pengguna</li>
              `}
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" class="btn">Akses Akun Anda</a>
          </div>
          
          <div class="footer">
            <p><strong>Butuh bantuan?</strong></p>
            <p>Hubungi tim dukungan kami di <a href="mailto:${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}">${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}</a></p>
            <p>&copy; 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Selamat Datang di ExamExpert AI, ${name}!

Akun Anda telah berhasil dibuat sebagai ${role === 'student' ? 'SISWA' : role === 'teacher' ? 'GURU' : 'ADMIN'}.

${role === 'student' ? `
Sebagai siswa, Anda dapat:
- Ikuti kuis interaktif menggunakan kode akses
- Pantau kemajuan dan lihat riwayat kuis Anda
- Tantang diri Anda dengan soal-soal yang dibuat oleh AI

Langkah Selanjutnya:
- Masuk ke akun Anda dan jelajahi kuis yang tersedia
- Minta kode akses kuis dari guru Anda
- Lengkapi profil Anda untuk pengalaman yang lebih personal
` : role === 'teacher' ? `
Sebagai guru, Anda dapat:
- Buat soal-soal cerdas secara otomatis menggunakan AI
- Susun kuis kustom dari soal-soal yang telah disetujui
- Pantau performa siswa dan analisis hasil
- Buat kode akses unik untuk setiap kuis

Penting: Akun Anda sedang menunggu persetujuan dari administrator.
Anda akan menerima email lain setelah akun Anda disetujui.
` : `
Sebagai administrator, Anda dapat:
- Kelola akun pengguna dan setujui pendaftaran guru
- Pantau penggunaan platform dan metrik performa
- Awasi persetujuan soal dan pengaturan sistem

Langkah Selanjutnya:
- Masuk dengan kredensial administrator Anda
- Tinjau pendaftaran guru yang tertunda
- Pantau aktivitas sistem dan keterlibatan pengguna
`}

Akses akun Anda: ${process.env.FRONTEND_URL || 'http://localhost:3000'}

Butuh bantuan? Hubungi kami di: ${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}

© 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.
    `;

    return await sendEmail({
      email,
      subject,
      message: textContent,
      html: htmlContent
    });

  } catch (error) {
    console.error('Error sending welcome letter:', error);
    return false;
  }
};

/**
 * Send teacher approval notification letter
 * @param {Object} options - Teacher approval options
 * @param {String} options.name - Teacher's full name
 * @param {String} options.email - Teacher's email address
 * @returns {Promise<Boolean>} - Success status
 */
exports.sendTeacherApprovalLetter = async (options) => {
  try {
    const { name, email } = options;
    
    const subject = 'Selamat! Akun Guru Anda Telah Disetujui';
    
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Akun Guru Disetujui</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: #ffffff;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #28a745;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 28px;
            font-weight: bold;
            color: #28a745;
            margin-bottom: 10px;
          }
          .approval-badge {
            background-color: #d4edda;
            color: #155724;
            padding: 15px 30px;
            border-radius: 25px;
            font-weight: bold;
            font-size: 18px;
            margin: 20px 0;
            border: 2px solid #28a745;
          }
          .features {
            margin: 30px 0;
          }
          .feature-item {
            display: flex;
            align-items: center;
            margin: 15px 0;
            padding: 15px;
            background-color: #f8f9fa;
            border-radius: 8px;
          }
          .feature-icon {
            width: 40px;
            height: 40px;
            background-color: #28a745;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 15px;
            font-size: 18px;
            color: white;
          }
          .btn {
            display: inline-block;
            padding: 12px 24px;
            background-color: #28a745;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 10px 0;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #dee2e6;
            color: #6c757d;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">ExamExpert AI</div>
            <div class="approval-badge">✅ AKUN DISETUJUI</div>
          </div>
          
          <div style="text-align: center;">
            <h2>Selamat, ${name}! 🎉</h2>
            <p>Akun guru Anda telah disetujui dan sekarang aktif!</p>
          </div>
          
          <div class="features">
            <h3>Anda sekarang dapat mengakses semua fitur guru:</h3>
            
            <div class="feature-item">
              <div class="feature-icon">🤖</div>
              <div>
                <strong>Pembuatan Soal dengan AI</strong><br>
                Mulai membuat soal cerdas menggunakan sistem AI kami
              </div>
            </div>
            
            <div class="feature-item">
              <div class="feature-icon">📝</div>
              <div>
                <strong>Pembuatan Kuis</strong><br>
                Susun kuis menarik dari soal-soal yang telah disetujui
              </div>
            </div>
            
            <div class="feature-item">
              <div class="feature-icon">👥</div>
              <div>
                <strong>Manajemen Siswa</strong><br>
                Pantau kemajuan dan performa siswa Anda
              </div>
            </div>
            
            <div class="feature-item">
              <div class="feature-icon">📊</div>
              <div>
                <strong>Dashboard Analitik</strong><br>
                Lihat laporan dan wawasan terperinci
              </div>
            </div>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" class="btn">Mulai Mengajar Sekarang</a>
          </div>
          
          <div class="footer">
            <p><strong>Butuh bantuan?</strong></p>
            <p>Hubungi tim dukungan kami di <a href="mailto:${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}">${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}</a></p>
            <p>&copy; 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Selamat, ${name}!

Akun guru Anda telah disetujui dan sekarang aktif!

Anda sekarang dapat mengakses semua fitur guru:
- Pembuatan Soal dengan AI: Mulai membuat soal cerdas menggunakan sistem AI kami
- Pembuatan Kuis: Susun kuis menarik dari soal-soal yang telah disetujui
- Manajemen Siswa: Pantau kemajuan dan performa siswa Anda
- Dashboard Analitik: Lihat laporan dan wawasan terperinci

Akses akun Anda: ${process.env.FRONTEND_URL || 'http://localhost:3000'}

Butuh bantuan? Hubungi kami di: ${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}

© 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.
    `;

    return await sendEmail({
      email,
      subject,
      message: textContent,
      html: htmlContent
    });

  } catch (error) {
    console.error('Error sending teacher approval letter:', error);
    return false;
  }
};

/**
 * Send teacher rejection notification letter
 * @param {Object} options - Teacher rejection options
 * @param {String} options.name - Teacher's full name
 * @param {String} options.email - Teacher's email address
 * @param {String} options.reason - Rejection reason
 * @returns {Promise<Boolean>} - Success status
 */
exports.sendTeacherRejectionLetter = async (options) => {
  try {
    const { name, email, reason } = options;
    
    const subject = 'Pembaruan Status Aplikasi Akun Guru Anda';
    
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Pembaruan Aplikasi Akun Guru</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: #ffffff;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #dc3545;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 28px;
            font-weight: bold;
            color: #dc3545;
            margin-bottom: 10px;
          }
          .rejection-notice {
            background-color: #f8d7da;
            color: #721c24;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #dc3545;
            margin: 20px 0;
          }
          .reason-box {
            background-color: #e9ecef;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .btn {
            display: inline-block;
            padding: 12px 24px;
            background-color: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 10px 0;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #dee2e6;
            color: #6c757d;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">ExamExpert AI</div>
          </div>
          
          <h2>Yth. ${name},</h2>
          
          <div class="rejection-notice">
            <h3>Pembaruan Status Aplikasi</h3>
            <p>Terima kasih atas minat Anda untuk menjadi guru di ExamExpert AI. Setelah meninjau aplikasi Anda dengan seksama, kami mohon maaf harus memberitahukan bahwa kami tidak dapat menyetujui akun guru Anda saat ini.</p>
          </div>
          
          <div class="reason-box">
            <h4>Alasan Keputusan:</h4>
            <p>${reason || 'Mohon pastikan semua dokumen yang diperlukan telah diajukan dengan benar dan memenuhi standar verifikasi kami.'}</p>
          </div>
          
          <h3>Apa yang Dapat Anda Lakukan:</h3>
          <ul>
            <li><strong>Tinjau Persyaratan:</strong> Periksa persyaratan pendaftaran guru kami dan pastikan semua kriteria terpenuhi</li>
            <li><strong>Ajukan Kembali:</strong> Anda dapat mendaftar lagi setelah mengatasi masalah yang disebutkan di atas</li>
            <li><strong>Hubungi Dukungan:</strong> Hubungi tim dukungan kami untuk klarifikasi persyaratan</li>
            <li><strong>Lanjutkan sebagai Siswa:</strong> Anda masih dapat menggunakan akun Anda untuk berpartisipasi dalam kuis sebagai siswa</li>
          </ul>
          
          <p>Kami menghargai pengertian Anda dan mengundang Anda untuk mendaftar kembali ketika Anda siap memenuhi persyaratan kami.</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" class="btn">Kembali ke Platform</a>
          </div>
          
          <div class="footer">
            <p><strong>Ada pertanyaan?</strong></p>
            <p>Hubungi tim dukungan kami di <a href="mailto:${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}">${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}</a></p>
            <p>&copy; 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Yth. ${name},

Pembaruan Status Aplikasi

Terima kasih atas minat Anda untuk menjadi guru di ExamExpert AI. Setelah meninjau aplikasi Anda dengan seksama, kami mohon maaf harus memberitahukan bahwa kami tidak dapat menyetujui akun guru Anda saat ini.

Alasan Keputusan:
${reason || 'Mohon pastikan semua dokumen yang diperlukan telah diajukan dengan benar dan memenuhi standar verifikasi kami.'}

Apa yang Dapat Anda Lakukan:
- Tinjau Persyaratan: Periksa persyaratan pendaftaran guru kami dan pastikan semua kriteria terpenuhi
- Ajukan Kembali: Anda dapat mendaftar lagi setelah mengatasi masalah yang disebutkan di atas
- Hubungi Dukungan: Hubungi tim dukungan kami untuk klarifikasi persyaratan
- Lanjutkan sebagai Siswa: Anda masih dapat menggunakan akun Anda untuk berpartisipasi dalam kuis sebagai siswa

Kami menghargai pengertian Anda dan mengundang Anda untuk mendaftar kembali ketika Anda siap memenuhi persyaratan kami.

Akses akun Anda: ${process.env.FRONTEND_URL || 'http://localhost:3000'}

Ada pertanyaan? Hubungi kami di: ${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}

© 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.
    `;

    return await sendEmail({
      email,
      subject,
      message: textContent,
      html: htmlContent
    });

  } catch (error) {
    console.error('Error sending teacher rejection letter:', error);
    return false;
  }
};

/**
 * Send quiz invitation letter to students
 * @param {Object} options - Quiz invitation options
 * @param {String} options.studentName - Student's full name
 * @param {String} options.studentEmail - Student's email address
 * @param {String} options.teacherName - Teacher's full name
 * @param {String} options.quizTitle - Quiz title
 * @param {String} options.accessCode - Quiz access code
 * @param {String} options.quizDescription - Quiz description
 * @param {Number} options.duration - Quiz duration in minutes
 * @param {Date} options.endDate - Quiz end date (optional)
 * @returns {Promise<Boolean>} - Success status
 */
exports.sendQuizInvitationLetter = async (options) => {
  try {
    const { studentName, studentEmail, teacherName, quizTitle, accessCode, quizDescription, duration, endDate } = options;
    
    const subject = `Undangan Kuis: ${quizTitle}`;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Undangan Kuis</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: #ffffff;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #17a2b8;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .quiz-info {
            background-color: #d1ecf1;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #17a2b8;
            margin: 20px 0;
          }
          .access-code {
            background-color: #007bff;
            color: white;
            padding: 15px 30px;
            border-radius: 8px;
            font-size: 24px;
            font-weight: bold;
            letter-spacing: 3px;
            text-align: center;
            margin: 20px 0;
            border: 2px dashed #0056b3;
          }
          .quiz-details {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .detail-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #dee2e6;
          }
          .btn {
            display: inline-block;
            padding: 12px 24px;
            background-color: #17a2b8;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 10px 0;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #dee2e6;
            color: #6c757d;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>📚 Undangan Kuis</h2>
            <p>Anda diundang untuk mengikuti kuis!</p>
          </div>
          
          <h3>Halo ${studentName},</h3>
          
          <div class="quiz-info">
            <h3>📋 ${quizTitle}</h3>
            <p><strong>Dari:</strong> ${teacherName}</p>
            <p>${quizDescription || 'Uji pengetahuan dan tantang diri Anda!'}</p>
          </div>
          
          <div class="access-code">
            Kode Akses: ${accessCode}
          </div>
          
          <div class="quiz-details">
            <h4>Detail Kuis:</h4>
            <div class="detail-item">
              <span><strong>Durasi:</strong></span>
              <span>${duration} menit</span>
            </div>
            ${endDate ? `
            <div class="detail-item">
              <span><strong>Tersedia Hingga:</strong></span>
              <span>${new Date(endDate).toLocaleString()}</span>
            </div>
            ` : ''}
            <div class="detail-item">
              <span><strong>Metode Akses:</strong></span>
              <span>Gunakan kode akses di atas</span>
            </div>
          </div>
          
          <h4>Cara Bergabung:</h4>
          <ol>
            <li>Masuk ke akun ExamExpert AI Anda</li>
            <li>Buka bagian "Gabung Kuis"</li>
            <li>Masukkan kode akses: <strong>${accessCode}</strong></li>
            <li>Mulai kuis ketika Anda siap</li>
          </ol>
          
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
            <strong>⚠️ Catatan Penting:</strong>
            <ul>
              <li>Pastikan Anda memiliki koneksi internet yang stabil</li>
              <li>Selesaikan kuis dalam batas waktu yang ditentukan</li>
              <li>Anda hanya dapat mengambil kuis ini satu kali</li>
              ${endDate ? `<li>Kuis berakhir pada ${new Date(endDate).toLocaleString()}</li>` : ''}
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" class="btn">Mulai Kuis Sekarang</a>
          </div>
          
          <div class="footer">
            <p>Selamat mengerjakan kuis!</p>
            <p>&copy; 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Undangan Kuis: ${quizTitle}

Halo ${studentName},

Anda diundang untuk mengikuti kuis!

Kuis: ${quizTitle}
Dari: ${teacherName}
Deskripsi: ${quizDescription || 'Uji pengetahuan dan tantang diri Anda!'}

KODE AKSES: ${accessCode}

Detail Kuis:
- Durasi: ${duration} menit
${endDate ? `- Tersedia Hingga: ${new Date(endDate).toLocaleString()}` : ''}
- Metode Akses: Gunakan kode akses di atas

Cara Bergabung:
1. Masuk ke akun ExamExpert AI Anda
2. Buka bagian "Gabung Kuis"
3. Masukkan kode akses: ${accessCode}
4. Mulai kuis ketika Anda siap

Catatan Penting:
- Pastikan Anda memiliki koneksi internet yang stabil
- Selesaikan kuis dalam batas waktu yang ditentukan
- Anda hanya dapat mengambil kuis ini satu kali
${endDate ? `- Kuis berakhir pada ${new Date(endDate).toLocaleString()}` : ''}

Mulai kuis: ${process.env.FRONTEND_URL || 'http://localhost:3000'}

Selamat mengerjakan kuis!

© 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.
    `;

    return await sendEmail({
      email: studentEmail,
      subject,
      message: textContent,
      html: htmlContent
    });

  } catch (error) {
    console.error('Error sending quiz invitation letter:', error);
    return false;
  }
};

/**
 * Send password reset letter
 * @param {Object} options - Password reset options
 * @param {String} options.name - User's full name
 * @param {String} options.email - User's email address
 * @param {String} options.resetToken - Password reset token
 * @returns {Promise<Boolean>} - Success status
 */
exports.sendPasswordResetLetter = async (options) => {
  try {
    const { name, email, resetToken } = options;
    
    const subject = 'Permintaan Reset Kata Sandi - ExamExpert AI';
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Kata Sandi</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: #ffffff;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #ffc107;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .security-notice {
            background-color: #fff3cd;
            color: #856404;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #ffc107;
            margin: 20px 0;
          }
          .btn {
            display: inline-block;
            padding: 12px 24px;
            background-color: #ffc107;
            color: #212529;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 10px 0;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #dee2e6;
            color: #6c757d;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>🔐 Permintaan Reset Kata Sandi</h2>
          </div>
          
          <h3>Halo ${name},</h3>
          
          <p>Kami menerima permintaan untuk mereset kata sandi akun ExamExpert AI Anda.</p>
          
          <div class="security-notice">
            <strong>🛡️ Pemberitahuan Keamanan:</strong>
            <p>Jika Anda tidak meminta reset kata sandi ini, abaikan email ini. Kata sandi Anda akan tetap tidak berubah.</p>
          </div>
          
          <p>Untuk mereset kata sandi Anda, klik tombol di bawah ini:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" class="btn">Reset Kata Sandi Saya</a>
          </div>
          
          <p>Atau salin dan tempel tautan ini ke browser Anda:</p>
          <p style="word-break: break-all; background-color: #f8f9fa; padding: 10px; border-radius: 5px;">${resetUrl}</p>
          
          <div style="background-color: #f8d7da; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc3545;">
            <strong>⏰ Penting:</strong>
            <p>Tautan reset kata sandi ini akan kadaluarsa dalam 1 jam untuk alasan keamanan. Jika Anda perlu mereset kata sandi setelah waktu ini, silakan minta tautan reset baru.</p>
          </div>
          
          <div class="footer">
            <p><strong>Butuh bantuan?</strong></p>
            <p>Hubungi tim dukungan kami di <a href="mailto:${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}">${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}</a></p>
            <p>&copy; 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Permintaan Reset Kata Sandi - ExamExpert AI

Halo ${name},

Kami menerima permintaan untuk mereset kata sandi akun ExamExpert AI Anda.

Pemberitahuan Keamanan: Jika Anda tidak meminta reset kata sandi ini, abaikan email ini. Kata sandi Anda akan tetap tidak berubah.

Untuk mereset kata sandi Anda, kunjungi tautan ini:
${resetUrl}

Penting: Tautan reset kata sandi ini akan kadaluarsa dalam 1 jam untuk alasan keamanan.

Butuh bantuan? Hubungi kami di: ${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}

© 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.
    `;

    return await sendEmail({
      email,
      subject,
      message: textContent,
      html: htmlContent
    });

  } catch (error) {
    console.error('Error sending password reset letter:', error);
    return false;
  }
};

/**
 * Send admin notification letter for new teacher registration
 * @param {Object} options - Admin notification options
 * @param {String} options.adminName - Admin's full name
 * @param {String} options.adminEmail - Admin's email address
 * @param {String} options.teacherName - Teacher's full name
 * @param {String} options.teacherEmail - Teacher's email address
 * @param {String} options.institution - Teacher's institution
 * @param {String} options.expertise - Teacher's expertise
 * @returns {Promise<Boolean>} - Success status
 */
exports.sendAdminNotificationLetter = async (options) => {
  const timestamp = new Date().toISOString();
  const { adminName, adminEmail, teacherName, teacherEmail, institution, expertise } = options;
  
  // Log notification attempt
  console.log(`[ADMIN-NOTIFICATION-START] ${timestamp} - Sending admin notification for teacher application:`, {
    adminName: adminName,
    adminEmail: adminEmail,
    teacherName: teacherName,
    teacherEmail: teacherEmail,
    institution: institution,
    expertise: expertise
  });

  try {
    const subject = 'Pendaftaran Guru Baru Memerlukan Persetujuan - ExamExpert AI';
    
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Pendaftaran Guru Baru</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background: white;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #007bff;
          }
          .header h1 {
            color: #007bff;
            margin: 0;
            font-size: 24px;
          }
          .header p {
            color: #666;
            margin: 5px 0 0 0;
            font-size: 16px;
          }
          .content {
            margin: 20px 0;
          }
          .teacher-details {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #007bff;
          }
          .teacher-details h3 {
            margin-top: 0;
            color: #007bff;
          }
          .detail-row {
            display: flex;
            margin: 10px 0;
          }
          .detail-label {
            font-weight: bold;
            width: 120px;
            color: #555;
          }
          .detail-value {
            flex: 1;
            color: #333;
          }
          .btn {
            display: inline-block;
            padding: 12px 24px;
            background-color: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
            margin: 5px;
          }
          .btn-approve {
            background-color: #28a745;
          }
          .btn-review {
            background-color: #007bff;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            color: #666;
          }
          .urgent {
            background-color: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 6px;
            padding: 15px;
            margin: 20px 0;
            color: #856404;
          }
          .urgent .icon {
            font-size: 18px;
            margin-right: 8px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎓 ExamExpert AI</h1>
            <p>Notifikasi Admin</p>
          </div>
          
          <div class="content">
            <h2>Halo ${adminName},</h2>
            <p>Seorang guru baru telah mendaftar di ExamExpert AI dan menunggu persetujuan Anda untuk mengakses fitur guru.</p>
            
            <div class="urgent">
              <span class="icon">⚠️</span>
              <strong>Tindakan Diperlukan:</strong> Mohon tinjau dan setujui pendaftaran guru ini.
            </div>
            
            <div class="teacher-details">
              <h3>👨‍🏫 Detail Guru</h3>
              <div class="detail-row">
                <div class="detail-label">Nama:</div>
                <div class="detail-value">${teacherName}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Email:</div>
                <div class="detail-value">${teacherEmail}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Institusi:</div>
                <div class="detail-value">${institution}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Keahlian:</div>
                <div class="detail-value">${expertise}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Status:</div>
                <div class="detail-value"><strong>Menunggu Persetujuan</strong></div>
              </div>
            </div>
            
            <h3>📋 Yang Perlu Anda Lakukan:</h3>
            <ul>
              <li><strong>Tinjau Pendaftaran:</strong> Periksa kredensial dan dokumentasi guru</li>
              <li><strong>Verifikasi Informasi:</strong> Pastikan semua detail yang diperlukan telah diisi dengan benar</li>
              <li><strong>Buat Keputusan:</strong> Setujui atau tolak pendaftaran dengan alasan yang sesuai</li>
              <li><strong>Notifikasi Guru:</strong> Sistem akan mengirim email notifikasi secara otomatis</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin/teachers/pending" class="btn btn-review">Tinjau Pendaftaran</a>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin/dashboard" class="btn">Dashboard Admin</a>
          </div>
          
          <div class="footer">
            <p><strong>Butuh bantuan?</strong></p>
            <p>Hubungi dukungan teknis di <a href="mailto:${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}">${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}</a></p>
            <p>&copy; 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Yth. ${adminName},

PENDAFTARAN GURU BARU - TINDAKAN DIPERLUKAN

Seorang guru baru telah mendaftar di ExamExpert AI dan menunggu persetujuan Anda.

Detail Guru:
- Nama: ${teacherName}
- Email: ${teacherEmail}
- Institusi: ${institution}
- Keahlian: ${expertise}
- Status: Menunggu Persetujuan

Yang Perlu Anda Lakukan:
1. Tinjau Pendaftaran: Periksa kredensial dan dokumentasi guru
2. Verifikasi Informasi: Pastikan semua detail yang diperlukan telah diisi dengan benar
3. Buat Keputusan: Setujui atau tolak pendaftaran dengan alasan yang sesuai
4. Notifikasi Guru: Sistem akan mengirim email notifikasi secara otomatis

Akses Dashboard Admin: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin/dashboard
Tinjau Pendaftaran: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/admin/teachers/pending

Butuh bantuan? Hubungi kami di: ${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}

© 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.
    `;

    console.log(`[ADMIN-NOTIFICATION-INFO] ${new Date().toISOString()} - Calling sendEmail function for admin notification:`, {
      adminEmail: adminEmail,
      subject: subject,
      templateGenerated: true
    });

    const result = await sendEmail({
      email: adminEmail,
      subject,
      message: textContent,
      html: htmlContent
    });

    if (result) {
      console.log(`[ADMIN-NOTIFICATION-SUCCESS] ${new Date().toISOString()} - Admin notification sent successfully:`, {
        adminName: adminName,
        adminEmail: adminEmail,
        teacherName: teacherName,
        teacherEmail: teacherEmail,
        result: result
      });
    } else {
      console.error(`[ADMIN-NOTIFICATION-FAILED] ${new Date().toISOString()} - Admin notification failed to send:`, {
        adminName: adminName,
        adminEmail: adminEmail,
        teacherName: teacherName,
        teacherEmail: teacherEmail,
        result: result
      });
    }

    return result;

  } catch (error) {
    console.error(`[ADMIN-NOTIFICATION-ERROR] ${new Date().toISOString()} - Error in sendAdminNotificationLetter:`, {
      adminName: adminName,
      adminEmail: adminEmail,
      teacherName: teacherName,
      teacherEmail: teacherEmail,
      error: error.message,
      stack: error.stack
    });
    return false;
  }
};

/**
 * Kirim surat konfirmasi pembuatan kuis ke guru
 * @param {Object} options - Opsi konfirmasi pembuatan kuis
 * @param {String} options.teacherName - Nama lengkap guru
 * @param {String} options.teacherEmail - Alamat email guru
 * @param {String} options.quizTitle - Judul kuis
 * @param {String} options.accessCode - Kode akses kuis
 * @param {String} options.quizDescription - Deskripsi kuis (opsional)
 * @param {Number} options.duration - Durasi kuis dalam menit
 * @param {Number} options.questionCount - Jumlah pertanyaan dalam kuis
 * @param {Date} options.endDate - Tanggal berakhir kuis (opsional)
 * @param {Array} options.invitedStudents - Array nama siswa yang diundang (opsional)
 * @returns {Promise<Boolean>} - Status keberhasilan
 */
exports.sendQuizCreationConfirmationLetter = async (options) => {
  try {
    const { 
      teacherName, 
      teacherEmail, 
      quizTitle, 
      accessCode, 
      quizDescription, 
      duration, 
      questionCount, 
      endDate, 
      invitedStudents 
    } = options;
    
    const subject = `Kuis Berhasil Dibuat: ${quizTitle}`;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Konfirmasi Pembuatan Kuis</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background-color: #ffffff;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #28a745;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 28px;
            font-weight: bold;
            color: #28a745;
            margin-bottom: 10px;
          }
          .success-badge {
            background-color: #d4edda;
            color: #155724;
            padding: 15px 30px;
            border-radius: 25px;
            font-weight: bold;
            font-size: 18px;
            margin: 20px 0;
            border: 2px solid #28a745;
          }
          .quiz-info {
            background-color: #e9f7ef;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #28a745;
            margin: 20px 0;
          }
          .access-code {
            background-color: #007bff;
            color: white;
            padding: 15px 30px;
            border-radius: 8px;
            font-size: 24px;
            font-weight: bold;
            letter-spacing: 3px;
            text-align: center;
            margin: 20px 0;
            border: 2px dashed #0056b3;
          }
          .quiz-details {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .detail-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #dee2e6;
          }
          .students-list {
            background-color: #fff3cd;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #ffc107;
          }
          .btn {
            display: inline-block;
            padding: 12px 24px;
            background-color: #28a745;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 10px 0;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #dee2e6;
            color: #6c757d;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">ExamExpert AI</div>
            <div class="success-badge">✅ KUIS BERHASIL DIBUAT</div>
          </div>
          
          <div style="text-align: center;">
            <h2>Selamat, ${teacherName}! 🎉</h2>
            <p>Kuis Anda telah dibuat dan siap untuk siswa!</p>
          </div>
          
          <div class="quiz-info">
            <h3>📋 ${quizTitle}</h3>
            <p>${quizDescription || 'Siswa Anda siap untuk menguji pengetahuan mereka!'}</p>
          </div>
          
          <div class="access-code">
            Kode Akses: ${accessCode}
          </div>
          
          <div class="quiz-details">
            <h4>Konfigurasi Kuis:</h4>
            <div class="detail-item">
              <span><strong>Jumlah Soal:</strong></span>
              <span>${questionCount} soal</span>
            </div>
            <div class="detail-item">
              <span><strong>Durasi:</strong></span>
              <span>${duration} menit</span>
            </div>
            <div class="detail-item">
              <span><strong>Kode Akses:</strong></span>
              <span>${accessCode}</span>
            </div>
            ${endDate ? `
            <div class="detail-item">
              <span><strong>Tersedia Hingga:</strong></span>
              <span>${new Date(endDate).toLocaleString()}</span>
            </div>
            ` : ''}
            <div class="detail-item">
              <span><strong>Dibuat Pada:</strong></span>
              <span>${new Date().toLocaleString()}</span>
            </div>
          </div>
          
          ${invitedStudents && invitedStudents.length > 0 ? `
          <div class="students-list">
            <h4>👥 Siswa yang Diundang (${invitedStudents.length}):</h4>
            <p><strong>Email undangan telah dikirim ke:</strong></p>
            <ul>
              ${invitedStudents.map(student => `<li>${student}</li>`).join('')}
            </ul>
          </div>
          ` : ''}
          
          <h4>Apa yang Terjadi Selanjutnya:</h4>
          <ul>
            <li><strong>Akses Siswa:</strong> Siswa dapat bergabung menggunakan kode akses: <code>${accessCode}</code></li>
            <li><strong>Email Undangan:</strong> ${invitedStudents && invitedStudents.length > 0 ? 'Email undangan telah dikirim secara otomatis' : 'Bagikan kode akses secara manual kepada siswa Anda'}</li>
            <li><strong>Pantau Kemajuan:</strong> Lacak partisipasi siswa di dashboard guru</li>
            <li><strong>Lihat Hasil:</strong> Akses analisis detail setelah siswa menyelesaikan kuis</li>
          </ul>
          
          <div style="background-color: #d1ecf1; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #17a2b8;">
            <strong>💡 Tips Cepat:</strong>
            <ul>
              <li>Bagikan kode akses kepada siswa yang tidak menerima email undangan</li>
              <li>Pantau dashboard kuis untuk melihat partisipasi siswa secara langsung</li>
              <li>Siswa hanya dapat mengambil kuis satu kali</li>
              ${endDate ? `<li>Ingat: Kuis berakhir pada ${new Date(endDate).toLocaleString()}</li>` : ''}
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/teacher/quizzes" class="btn">Lihat Dashboard Kuis</a>
          </div>
          
          <div class="footer">
            <p><strong>Butuh bantuan dengan kuis Anda?</strong></p>
            <p>Hubungi tim dukungan kami di <a href="mailto:${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}">${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}</a></p>
            <p>&copy; 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Kuis Berhasil Dibuat: ${quizTitle}

Selamat, ${teacherName}!

Kuis Anda telah dibuat dan siap untuk siswa!

Kuis: ${quizTitle}
Deskripsi: ${quizDescription || 'Siswa Anda siap untuk menguji pengetahuan mereka!'}

KODE AKSES: ${accessCode}

Konfigurasi Kuis:
- Jumlah Soal: ${questionCount} soal
- Durasi: ${duration} menit
- Kode Akses: ${accessCode}
${endDate ? `- Tersedia Hingga: ${new Date(endDate).toLocaleString()}` : ''}
- Dibuat Pada: ${new Date().toLocaleString()}

${invitedStudents && invitedStudents.length > 0 ? `
Siswa yang Diundang (${invitedStudents.length}):
Email undangan telah dikirim ke:
${invitedStudents.map(student => `- ${student}`).join('\n')}
` : ''}

Apa yang Terjadi Selanjutnya:
- Akses Siswa: Siswa dapat bergabung menggunakan kode akses: ${accessCode}
- Email Undangan: ${invitedStudents && invitedStudents.length > 0 ? 'Email undangan telah dikirim secara otomatis' : 'Bagikan kode akses secara manual kepada siswa Anda'}
- Pantau Kemajuan: Lacak partisipasi siswa di dashboard guru
- Lihat Hasil: Akses analisis detail setelah siswa menyelesaikan kuis

Tips Cepat:
- Bagikan kode akses kepada siswa yang tidak menerima email undangan
- Pantau dashboard kuis untuk melihat partisipasi siswa secara langsung
- Siswa hanya dapat mengambil kuis satu kali
${endDate ? `- Ingat: Kuis berakhir pada ${new Date(endDate).toLocaleString()}` : ''}

Lihat Dashboard Kuis: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/teacher/quizzes

Butuh bantuan? Hubungi kami di: ${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}

© 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.
    `;

    return await sendEmail({
      email: teacherEmail,
      subject,
      message: textContent,
      html: htmlContent
    });

  } catch (error) {
    console.error('Error sending quiz creation confirmation letter:', error);
    return false;
  }
};

/**
 * Kirim surat konfirmasi pendaftaran guru
 * @param {Object} options - Opsi konfirmasi pendaftaran guru
 * @param {String} options.teacherName - Nama lengkap guru
 * @param {String} options.teacherEmail - Alamat email guru
 * @param {String} options.institution - Institusi guru
 * @param {String} options.expertise - Keahlian guru
 * @returns {Promise<Boolean>} - Status keberhasilan
 */
exports.sendTeacherRegistrationConfirmationLetter = async (options) => {
  const timestamp = new Date().toISOString();
  const { teacherName, teacherEmail, institution, expertise } = options;
  
  // Log confirmation attempt
  console.log(`[TEACHER-CONFIRMATION-START] ${timestamp} - Sending registration confirmation to teacher:`, {
    teacherName: teacherName,
    teacherEmail: teacherEmail,
    institution: institution,
    expertise: expertise
  });

  try {
    const subject = 'Pendaftaran Diterima - Aplikasi Guru ExamExpert AI';
    
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Konfirmasi Pendaftaran Guru</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background: white;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #007bff;
          }
          .header h1 {
            color: #007bff;
            margin: 0;
            font-size: 24px;
          }
          .header p {
            color: #666;
            margin: 5px 0 0 0;
            font-size: 16px;
          }
          .content {
            margin: 20px 0;
          }
          .status-badge {
            display: inline-block;
            padding: 8px 16px;
            background-color: #fff3cd;
            color: #856404;
            border: 1px solid #ffeaa7;
            border-radius: 20px;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 1px;
            margin: 15px 0;
          }
          .teacher-details {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #007bff;
          }
          .teacher-details h3 {
            margin-top: 0;
            color: #007bff;
          }
          .detail-row {
            display: flex;
            margin: 10px 0;
          }
          .detail-label {
            font-weight: bold;
            width: 120px;
            color: #555;
          }
          .detail-value {
            flex: 1;
            color: #333;
          }
          .next-steps {
            background-color: #e7f3ff;
            border: 1px solid #b3d9ff;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
          }
          .next-steps h3 {
            margin-top: 0;
            color: #0056b3;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            color: #666;
          }
          .info-box {
            background-color: #d1ecf1;
            border: 1px solid #bee5eb;
            border-radius: 6px;
            padding: 15px;
            margin: 20px 0;
            color: #0c5460;
          }
          .info-box .icon {
            font-size: 18px;
            margin-right: 8px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎓 ExamExpert AI</h1>
            <p>Konfirmasi Pendaftaran Guru</p>
          </div>
          
          <div class="content">
            <h2>Halo ${teacherName},</h2>
            <p>Terima kasih atas minat Anda untuk menjadi guru di ExamExpert AI! Kami telah berhasil menerima pendaftaran Anda.</p>
            
            <div style="text-align: center;">
              <span class="status-badge">⏳ Menunggu Persetujuan</span>
            </div>
            
            <div class="teacher-details">
              <h3>📝 Detail Pendaftaran Anda</h3>
              <div class="detail-row">
                <div class="detail-label">Nama:</div>
                <div class="detail-value">${teacherName}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Email:</div>
                <div class="detail-value">${teacherEmail}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Institusi:</div>
                <div class="detail-value">${institution}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Keahlian:</div>
                <div class="detail-value">${expertise}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Status:</div>
                <div class="detail-value"><strong>Menunggu Persetujuan Admin</strong></div>
              </div>
            </div>
            
            <div class="next-steps">
              <h3>🔍 Apa yang Terjadi Selanjutnya?</h3>
              <ol>
                <li><strong>Proses Peninjauan:</strong> Admin kami akan meninjau pendaftaran dan dokumen yang Anda kirimkan</li>
                <li><strong>Verifikasi:</strong> Kami akan memverifikasi kredensial dan afiliasi institusi Anda</li>
                <li><strong>Keputusan:</strong> Anda akan menerima email notifikasi dengan keputusan persetujuan</li>
                <li><strong>Akses:</strong> Setelah disetujui, Anda dapat masuk dan mengakses semua fitur guru</li>
              </ol>
            </div>
            
            <div class="info-box">
              <span class="icon">💡</span>
              <strong>Perlu Diperhatikan:</strong> Proses peninjauan biasanya membutuhkan waktu 1-3 hari kerja. Anda akan menerima notifikasi email segera setelah pendaftaran Anda diproses.
            </div>
            
            <h3>🎯 Setelah Disetujui, Anda Dapat:</h3>
            <ul>
              <li>Membuat dan mengelola kuis dengan soal yang dibuat oleh AI</li>
              <li>Mengundang siswa untuk berpartisipasi dalam kuis Anda</li>
              <li>Memantau kemajuan dan hasil siswa</li>
              <li>Mengakses analisis dan laporan terperinci</li>
              <li>Menyesuaikan pengaturan dan parameter kuis</li>
            </ul>
          </div>
          
          <div class="footer">
            <p><strong>Ada pertanyaan tentang pendaftaran Anda?</strong></p>
            <p>Hubungi tim dukungan kami di <a href="mailto:${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}">${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}</a></p>
            <p>&copy; 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Halo ${teacherName},

Terima kasih atas minat Anda untuk menjadi guru di ExamExpert AI! Kami telah berhasil menerima pendaftaran Anda.

STATUS: MENUNGGU PERSETUJUAN

Detail Pendaftaran Anda:
- Nama: ${teacherName}
- Email: ${teacherEmail}
- Institusi: ${institution}
- Keahlian: ${expertise}
- Status: Menunggu Persetujuan Admin

Apa yang Terjadi Selanjutnya?
1. Proses Peninjauan: Admin kami akan meninjau pendaftaran dan dokumen yang Anda kirimkan
2. Verifikasi: Kami akan memverifikasi kredensial dan afiliasi institusi Anda
3. Keputusan: Anda akan menerima email notifikasi dengan keputusan persetujuan
4. Akses: Setelah disetujui, Anda dapat masuk dan mengakses semua fitur guru

Perlu Diperhatikan: Proses peninjauan biasanya membutuhkan waktu 1-3 hari kerja. Anda akan menerima notifikasi email segera setelah pendaftaran Anda diproses.

Setelah Disetujui, Anda Dapat:
- Membuat dan mengelola kuis dengan soal yang dibuat oleh AI
- Mengundang siswa untuk berpartisipasi dalam kuis Anda
- Memantau kemajuan dan hasil siswa
- Mengakses analisis dan laporan terperinci
- Menyesuaikan pengaturan dan parameter kuis

Ada pertanyaan tentang pendaftaran Anda?
Hubungi tim dukungan kami di: ${process.env.SUPPORT_EMAIL || process.env.EMAIL_USER}

© 2025 ExamExpert AI. Hak cipta dilindungi undang-undang.
    `;

    console.log(`[TEACHER-CONFIRMATION-INFO] ${new Date().toISOString()} - Calling sendEmail function for teacher confirmation:`, {
      teacherEmail: teacherEmail,
      subject: subject,
      templateGenerated: true
    });

    const result = await sendEmail({
      email: teacherEmail,
      subject,
      message: textContent,
      html: htmlContent
    });

    if (result) {
      console.log(`[TEACHER-CONFIRMATION-SUCCESS] ${new Date().toISOString()} - Teacher confirmation sent successfully:`, {
        teacherName: teacherName,
        teacherEmail: teacherEmail,
        result: result
      });
    } else {
      console.error(`[TEACHER-CONFIRMATION-FAILED] ${new Date().toISOString()} - Teacher confirmation failed to send:`, {
        teacherName: teacherName,
        teacherEmail: teacherEmail,
        result: result
      });
    }

    return result;

  } catch (error) {
    console.error(`[TEACHER-CONFIRMATION-ERROR] ${new Date().toISOString()} - Error in sendTeacherRegistrationConfirmationLetter:`, {
      teacherName: teacherName,
      teacherEmail: teacherEmail,
      error: error.message,
      stack: error.stack
    });
    return false;
  }
};

module.exports = {
  sendWelcomeLetter: exports.sendWelcomeLetter,
  sendTeacherApprovalLetter: exports.sendTeacherApprovalLetter,
  sendTeacherRejectionLetter: exports.sendTeacherRejectionLetter,
  sendQuizInvitationLetter: exports.sendQuizInvitationLetter,
  sendPasswordResetLetter: exports.sendPasswordResetLetter,
  sendAdminNotificationLetter: exports.sendAdminNotificationLetter,
  sendQuizCreationConfirmationLetter: exports.sendQuizCreationConfirmationLetter,
  sendTeacherRegistrationConfirmationLetter: exports.sendTeacherRegistrationConfirmationLetter
};
