/**
 * Main entry point for Brevo Email Integration
 */
const templateManager = require('./src/template-manager');
const emailSender = require('./src/email-sender');
const smtpSender = require('./src/smtp-sender');
const contactManager = require('./src/contact-manager');
const templateRenderer = require('./src/template-renderer');
const logger = require('./src/logger');
const config = require('./src/config');

module.exports = {
  // Template management
  templateManager,
  
  // Email sending
  emailSender,
  smtpSender,
  
  // Contact management
  contactManager,
  
  // Utilities
  templateRenderer,
  logger,
  
  // Configuration
  config
};