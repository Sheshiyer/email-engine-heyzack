/**
 * Logger utility for Brevo API integration
 */
const fs = require('fs');
const path = require('path');
const util = require('util');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Create log file streams
const errorLogPath = path.join(logsDir, 'error.log');
const infoLogPath = path.join(logsDir, 'info.log');

const errorStream = fs.createWriteStream(errorLogPath, { flags: 'a' });
const infoStream = fs.createWriteStream(infoLogPath, { flags: 'a' });

/**
 * Format log message with timestamp
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @param {object} data - Additional data to log
 * @returns {string} - Formatted log message
 */
function formatLogMessage(level, message, data) {
  const timestamp = new Date().toISOString();
  let logMessage = `[${timestamp}] [${level}] ${message}`;
  
  if (data) {
    logMessage += '\n' + util.inspect(data, { depth: 5, colors: false });
  }
  
  return logMessage + '\n';
}

/**
 * Log error message
 * @param {string} message - Error message
 * @param {object} error - Error object or additional data
 */
function error(message, error) {
  const formattedMessage = formatLogMessage('ERROR', message, error);
  
  // Write to error log file
  errorStream.write(formattedMessage);
  
  // Also output to console
  console.error(formattedMessage);
}

/**
 * Log info message
 * @param {string} message - Info message
 * @param {object} data - Additional data
 */
function info(message, data) {
  const formattedMessage = formatLogMessage('INFO', message, data);
  
  // Write to info log file
  infoStream.write(formattedMessage);
  
  // Also output to console in non-production environments
  if (process.env.NODE_ENV !== 'production') {
    console.log(formattedMessage);
  }
}

/**
 * Log debug message (only in development)
 * @param {string} message - Debug message
 * @param {object} data - Additional data
 */
function debug(message, data) {
  if (process.env.NODE_ENV !== 'production') {
    const formattedMessage = formatLogMessage('DEBUG', message, data);
    console.log(formattedMessage);
  }
}

module.exports = {
  error,
  info,
  debug
};