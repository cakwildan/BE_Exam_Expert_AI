/**
 * Simple CORS Middleware untuk Development
 * Middleware CORS sederhana yang lebih permisif untuk development mode
 */

const cors = require('cors');

// Simple CORS middleware untuk development
const createSimpleCorsMiddleware = () => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  if (isDevelopment) {
    console.log('🔓 Development mode: Using permissive CORS configuration');
    
    return cors({
      origin: true, // Allow all origins in development
      credentials: true,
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
      maxAge: 86400
    });
  } else {
    // Production mode - use secure CORS
    const { corsMiddleware } = require('./cors.middleware');
    return corsMiddleware;
  }
};

// Simple additional headers middleware
const simpleSecurityHeaders = (req, res, next) => {
  const origin = req.get('Origin') || req.get('Referer');
  
  // Log setiap request untuk monitoring
  console.log(`📡 API Request: ${req.method} ${req.path} from ${origin || 'Unknown'}`);
  
  // Set basic security headers
  if (process.env.NODE_ENV === 'development') {
    res.header('Access-Control-Allow-Origin', origin || '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');
  }
  
  res.header('X-Content-Type-Options', 'nosniff');
  res.header('X-Frame-Options', 'DENY');
  res.header('X-XSS-Protection', '1; mode=block');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
};

// Simple rate limiting (more permissive for development)
const createSimpleRateLimiter = () => {
  const rateLimit = require('express-rate-limit');
  
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  return rateLimit({
    windowMs: isDevelopment ? 60 * 1000 : 15 * 60 * 1000, // 1 minute in dev, 15 minutes in prod
    max: isDevelopment ? 1000 : 100, // 1000 requests in dev, 100 in prod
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
      // In development, be more lenient
      if (isDevelopment) {
        return req.get('Origin')?.includes('localhost') || req.get('Origin')?.includes('127.0.0.1');
      }
      return false;
    }
  });
};

module.exports = {
  createSimpleCorsMiddleware,
  simpleSecurityHeaders,
  createSimpleRateLimiter
};
