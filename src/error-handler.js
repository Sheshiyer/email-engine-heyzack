/**
 * Error handling utilities for Brevo API integration
 */
const logger = require('./logger');

/**
 * Custom API error class
 */
class BrevoApiError extends Error {
  constructor(message, statusCode, apiResponse) {
    super(message);
    this.name = 'BrevoApiError';
    this.statusCode = statusCode;
    this.apiResponse = apiResponse;
  }
}

/**
 * Handle API errors
 * @param {Error} error - Error object
 * @param {string} operation - Operation being performed
 * @param {object} context - Additional context
 * @throws {BrevoApiError} - Rethrows wrapped error
 */
function handleApiError(error, operation, context = {}) {
  // Extract API error details if available
  let statusCode = error.status || 500;
  let apiResponse = null;
  
  if (error.response && error.response.body) {
    apiResponse = error.response.body;
  } else if (error.response) {
    apiResponse = error.response;
  }
  
  // Create custom error
  const apiError = new BrevoApiError(
    `Brevo API error during ${operation}: ${error.message}`,
    statusCode,
    apiResponse
  );
  
  // Log the error with context
  logger.error(`API Error in ${operation}`, {
    error: {
      message: error.message,
      stack: error.stack,
      statusCode,
      apiResponse
    },
    context
  });
  
  // Rethrow the wrapped error
  throw apiError;
}

/**
 * Retry a function with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @param {number} baseDelay - Base delay in ms
 * @returns {Promise} - Result of the function
 */
async function retryWithBackoff(fn, maxRetries = 3, baseDelay = 300) {
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      // Don't retry if we've reached max retries
      if (attempt === maxRetries) {
        break;
      }
      
      // Don't retry for certain status codes
      if (error.statusCode && [400, 401, 403, 404].includes(error.statusCode)) {
        break;
      }
      
      // Calculate delay with exponential backoff
      const delay = baseDelay * Math.pow(2, attempt);
      
      // Log retry attempt
      logger.info(`Retrying after error (attempt ${attempt + 1}/${maxRetries})`, {
        error: error.message,
        delay
      });
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError;
}

module.exports = {
  BrevoApiError,
  handleApiError,
  retryWithBackoff
};