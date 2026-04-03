/**
 * ShiELD Backend - Secure SMS Service
 * 
 * This backend server securely handles SMS sending using Twilio.
 * Twilio credentials are stored server-side (NOT exposed to frontend).
 * 
 * Frontend calls: POST /api/send-sms
 * Backend handles Twilio API communication safely.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const twilio = require('twilio');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================================
// CONFIGURATION
// ============================================================================

// Get Twilio credentials from environment variables (SECURE - NOT exposed to frontend)
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

// Validate credentials on startup
if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
  console.error('❌ ERROR: Twilio credentials not configured!');
  console.error('Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in your .env file');
  process.exit(1);
}

// Initialize Twilio client
const twilioClient = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

console.log('✅ Twilio client initialized with account:', TWILIO_ACCOUNT_SID.substring(0, 10) + '...');

// Configure CORS to allow frontend requests
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:19000',
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================================================
// MIDDLEWARE & UTILITIES
// ============================================================================

/**
 * Format phone number to E.164 format
 * Examples:
 *   "9876543210" → "+919876543210"
 *   "8765432109" → "+918765432109"
 *   "+918765432109" → "+918765432109"
 *   "551234567" → "+1551234567"
 */
function formatPhoneNumber(phoneNumber) {
  // Remove all non-digit characters except leading +
  let formatted = phoneNumber.replace(/[\s\-()]/g, '');
  
  if (!formatted.startsWith('+')) {
    // Assume Indian phone if 10 digits
    if (formatted.length === 10) {
      formatted = `+91${formatted}`;
    }
    // US phone if 7-10 digits without country code
    else if (formatted.length >= 7 && formatted.length <= 10) {
      formatted = `+1${formatted}`;
    }
    // Add + if missing but has country code
    else {
      formatted = `+${formatted}`;
    }
  }
  
  return formatted;
}

/**
 * Validate phone number format
 */
function isValidPhoneNumber(phoneNumber) {
  // E.164 format: +[country code][number]
  // Should be 10-15 digits total (including country code)
  const e164Regex = /^\+[1-9]\d{1,14}$/;
  return e164Regex.test(phoneNumber);
}

// ============================================================================
// ROUTES
// ============================================================================

/**
 * Health Check Endpoint
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'ShiELD SMS Backend is running',
    timestamp: new Date().toISOString(),
  });
});

/**
 * Send SMS Endpoint
 * POST /api/send-sms
 * 
 * Request body:
 * {
 *   "to": "+919876543210" or "9876543210",
 *   "messageBody": "Your message here"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "sid": "SM1234567890abcdef1234567890abcdef",
 *   "status": "queued",
 *   "to": "+919876543210",
 *   "message": "SMS sent successfully"
 * }
 */
app.post('/api/send-sms', async (req, res) => {
  const requestId = Math.random().toString(36).substring(7);
  
  try {
    const { to, messageBody } = req.body;

    // ========================================================================
    // VALIDATION
    // ========================================================================

    if (!to) {
      console.warn(`[${requestId}] ❌ Missing 'to' field in request`);
      return res.status(400).json({
        success: false,
        error: 'Missing "to" field (recipient phone number)',
      });
    }

    if (!messageBody) {
      console.warn(`[${requestId}] ❌ Missing 'messageBody' field in request`);
      return res.status(400).json({
        success: false,
        error: 'Missing "messageBody" field',
      });
    }

    // Format phone number to E.164
    const formattedPhone = formatPhoneNumber(to);

    if (!isValidPhoneNumber(formattedPhone)) {
      console.warn(`[${requestId}] ❌ Invalid phone number format: ${to} → ${formattedPhone}`);
      return res.status(400).json({
        success: false,
        error: `Invalid phone number format: ${formattedPhone}. Must be in E.164 format (e.g., +919876543210)`,
      });
    }

    if (messageBody.length > 160) {
      console.warn(`[${requestId}] ⚠️ Message too long (${messageBody.length} chars, limit: 160)`);
      return res.status(400).json({
        success: false,
        error: `Message too long (${messageBody.length} chars). Maximum 160 characters per SMS.`,
      });
    }

    // ========================================================================
    // SEND SMS VIA TWILIO
    // ========================================================================

    console.log(`[${requestId}] 📱 Sending SMS...`);
    console.log(`[${requestId}]    To: ${formattedPhone}`);
    console.log(`[${requestId}]    From: ${TWILIO_PHONE_NUMBER}`);
    console.log(`[${requestId}]    Length: ${messageBody.length} chars`);

    const message = await twilioClient.messages.create({
      body: messageBody,
      from: TWILIO_PHONE_NUMBER,
      to: formattedPhone,
    });

    console.log(`[${requestId}] ✅ SMS sent successfully!`);
    console.log(`[${requestId}]    SID: ${message.sid}`);
    console.log(`[${requestId}]    Status: ${message.status}`);

    // ========================================================================
    // SUCCESS RESPONSE
    // ========================================================================

    res.status(200).json({
      success: true,
      message: 'SMS sent successfully',
      data: {
        sid: message.sid,
        status: message.status,
        to: message.to,
        from: message.from,
        dateCreated: message.dateCreated,
      },
    });
  } catch (error) {
    // ========================================================================
    // ERROR HANDLING
    // ========================================================================

    console.error(`[${requestId}] ❌ Twilio Error:`, error.message);

    // Check for specific Twilio errors
    if (error.code === 20003) {
      console.error(`[${requestId}] ❌ Authentication Error: Invalid Twilio credentials`);
      console.error(`[${requestId}] 💡 Fix: Check TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in backend/.env`);
      
      return res.status(401).json({
        success: false,
        error: 'Twilio Authentication Failed',
        details: 'Invalid account credentials. Check your Twilio Account SID and Auth Token.',
        code: 20003,
      });
    }

    if (error.code === 21211) {
      console.error(`[${requestId}] ❌ Invalid phone number`);
      
      return res.status(400).json({
        success: false,
        error: 'Invalid phone number format',
        details: 'Phone number must be in E.164 format (e.g., +919876543210)',
        code: 21211,
      });
    }

    if (error.code === 30044) {
      console.error(`[${requestId}] ❌ Message too long`);
      
      return res.status(400).json({
        success: false,
        error: 'Message too long',
        details: 'SMS messages must be 160 characters or less',
        code: 30044,
      });
    }

    // Generic error
    res.status(500).json({
      success: false,
      error: 'Failed to send SMS',
      details: error.message,
      code: error.code || 'UNKNOWN',
    });
  }
});

/**
 * 404 Handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    availableEndpoints: [
      'GET /api/health',
      'POST /api/send-sms',
    ],
  });
});

// ============================================================================
// START SERVER
// ============================================================================

app.listen(PORT, () => {
  console.log('');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('🛡️  ShiELD SMS Backend Server');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`📝 Send SMS endpoint: POST http://localhost:${PORT}/api/send-sms`);
  console.log(`❤️  Health check: GET http://localhost:${PORT}/api/health`);
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('');
  console.log('ℹ️  Frontend should call: POST http://[backend-ip]:3000/api/send-sms');
  console.log('');
});

module.exports = app;
