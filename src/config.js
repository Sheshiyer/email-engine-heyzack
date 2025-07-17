/**
 * Configuration for Brevo API integration
 */
require('dotenv').config();

// Validate required environment variables
function validateConfig() {
  const required = ['BREVO_API_KEY'];
  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}\nPlease check your .env file.`);
  }
}

// Only validate in production or when explicitly requested
if (process.env.NODE_ENV === 'production' || process.env.VALIDATE_CONFIG === 'true') {
  validateConfig();
}

module.exports = {
  // API key - REQUIRED: Must be set in .env file
  apiKey: process.env.BREVO_API_KEY,

  // SMTP configuration
  smtp: {
    server: process.env.SMTP_SERVER || 'smtp-relay.brevo.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    login: process.env.SMTP_LOGIN,
    password: process.env.SMTP_PASSWORD
  },

  // Default sender information
  defaultSender: {
    email: process.env.DEFAULT_SENDER_EMAIL || 'contact@heyzack.com',
    name: process.env.DEFAULT_SENDER_NAME || 'Heyzack'
  },

  // Template directory
  templateDir: process.env.TEMPLATE_DIR || './templates',

  // API endpoints (for reference)
  endpoints: {
    createTemplate: '/smtp/templates',
    sendEmail: '/smtp/email'
  },

  // Validation function
  validateConfig
};