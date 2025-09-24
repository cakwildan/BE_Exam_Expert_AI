/**
 * CORS Middleware untuk ExamExpert-AI
 * Konfigurasi CORS yang aman dan spesifik untuk mengizinkan akses hanya dari frontend yang diizinkan
 */

const cors = require('cors');

// Daftar domain yang diizinkan untuk mengakses API
const getAllowedOrigins = () => {
  const allowedOrigins = [
    process.env.FRONTEND_URL, // URL frontend utama dari environment variable
    process.env.CORS_ORIGIN,  // CORS origin dari environment variable
    'http://localhost:3000',  // Development frontend (React default)
    'http://localhost:4000',  // Development frontend (custom port)
    'http://localhost:5173',  // Vite development server
    'http://127.0.0.1:3000',
    'http://127.0.0.1:4000', 
    'http://127.0.0.1:5173'
  ].filter(Boolean); // Remove null/undefined values

  // Tambahkan origins dari environment variable ALLOWED_ORIGINS
  if (process.env.ALLOWED_ORIGINS) {
    const additionalOrigins = process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim());
    allowedOrigins.push(...additionalOrigins);
  }

  // Untuk development, tambahkan production URL juga
  if (process.env.NODE_ENV === 'development') {
    allowedOrigins.push(
      'https://examexpert.wibudev.moe',
      'https://examexpert-ai.vercel.app'
    );
  }

  // Hapus duplikat
  return [...new Set(allowedOrigins)];
};

// Fungsi untuk validasi origin
const isValidOrigin = (origin) => {
  const allowedOrigins = getAllowedOrigins();
  
  // Jika tidak ada origin (misal dari Postman atau app mobile), izinkan jika dalam development
  if (!origin && process.env.NODE_ENV === 'development') {
    return true;
  }
  
  // Cek apakah origin ada dalam daftar yang diizinkan
  return allowedOrigins.includes(origin);
};

// Middleware CORS utama
const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (isValidOrigin(origin)) {
      callback(null, true);
    } else {
      console.log(`🚫 CORS blocked origin: ${origin}`);
      callback(new Error('Access denied by CORS policy. Origin not allowed.'));
    }
  },
  credentials: true, // Mengizinkan cookies dan authorization headers
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'X-API-Key',
    'X-Client-Version',
    'Cache-Control'
  ],
  exposedHeaders: [
    'Content-Length',
    'X-Total-Count',
    'X-Rate-Limit',
    'X-API-Version'
  ],
  preflightContinue: false,
  optionsSuccessStatus: 200,
  maxAge: 86400 // Cache preflight response for 24 hours
});

// Middleware tambahan untuk header keamanan
const additionalSecurityHeaders = (req, res, next) => {
  const origin = req.get('Origin') || req.get('Referer');
  
  // Log setiap request untuk monitoring
  console.log(`📡 API Request: ${req.method} ${req.path} from ${origin || 'Unknown'}`);
  
  // Set header keamanan tambahan
  res.header('X-Content-Type-Options', 'nosniff');
  res.header('X-Frame-Options', 'DENY');
  res.header('X-XSS-Protection', '1; mode=block');
  res.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Validasi additional untuk API key jika diperlukan
  const apiKey = req.get('X-API-Key');
  if (process.env.API_KEY && apiKey && apiKey !== process.env.API_KEY) {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Invalid API key',
        code: 'INVALID_API_KEY'
      }
    });
  }
  
  next();
};

// Middleware untuk validasi referer tambahan
const validateReferer = (req, res, next) => {
  // Skip validation untuk development
  if (process.env.NODE_ENV === 'development') {
    console.log(`🔓 Development mode: Skipping referer validation for ${req.method} ${req.path}`);
    return next();
  }
  
  const referer = req.get('Referer');
  const origin = req.get('Origin');
  const allowedOrigins = getAllowedOrigins();
  
  // Untuk requests yang bukan GET, validasi referer/origin lebih ketat
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const requestSource = origin || referer;
    
    if (!requestSource) {
      console.log(`🚫 Blocked request: No referer/origin for ${req.method} ${req.path}`);
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied: Invalid request source',
          code: 'INVALID_REQUEST_SOURCE'
        }
      });
    }
    
    // Cek apakah referer/origin valid
    const isValidSource = allowedOrigins.some(allowed => 
      requestSource.startsWith(allowed)
    );
    
    if (!isValidSource) {
      console.log(`🚫 Blocked request: Invalid referer ${requestSource} for ${req.method} ${req.path}`);
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied: Invalid request source',
          code: 'INVALID_REQUEST_SOURCE'
        }
      });
    }
  }
  
  next();
};

// Rate limiting untuk keamanan tambahan
const createRateLimiter = () => {
  const rateLimit = require('express-rate-limit');
  
  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit setiap IP ke 100 requests per windowMs
    message: {
      success: false,
      error: {
        message: 'Too many requests from this IP, please try again later.',
        code: 'RATE_LIMIT_EXCEEDED'
      }
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
      // Skip rate limiting untuk requests dari origin yang diizinkan
      const origin = req.get('Origin');
      return isValidOrigin(origin);
    }
  });
};

module.exports = {
  corsMiddleware,
  additionalSecurityHeaders,
  validateReferer,
  createRateLimiter,
  getAllowedOrigins,
  isValidOrigin
};
