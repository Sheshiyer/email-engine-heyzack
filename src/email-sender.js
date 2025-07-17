/**
 * Email sending functions for Brevo API
 */
const SibApiV3Sdk = require('sib-api-v3-sdk');
const fs = require('fs');
const config = require('./config');
const renderer = require('./template-renderer');
const logger = require('./logger');
const { handleApiError, retryWithBackoff } = require('./error-handler');

// Configure API key
const defaultClient = SibApiV3Sdk.ApiClient.instance;
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = config.apiKey;

// Create API instance
const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

/**
 * Send email using HTML file
 * @param {object} options - Email options
 * @param {object} options.sender - Sender information {email, name}
 * @param {array} options.to - Recipients [{email, name}]
 * @param {string} options.subject - Email subject
 * @param {string} options.htmlFilePath - Path to HTML template file
 * @param {object} options.params - Parameters for template personalization
 * @param {boolean} options.preprocessJs - Whether to preprocess JavaScript
 * @returns {Promise} - API response
 */
async function sendEmailWithHtmlFile(options) {
  try {
    const {
      sender = config.defaultSender,
      to,
      subject,
      htmlFilePath,
      params = {},
      preprocessJs = true
    } = options;
    
    logger.info('Sending email with HTML file', { 
      to: to.map(r => r.email),
      subject,
      htmlFilePath
    });
    
    // Read HTML content
    let htmlContent = fs.readFileSync(htmlFilePath, 'utf8');
    
    // Preprocess JavaScript and optimize for email if needed
    if (preprocessJs) {
      logger.debug('Preprocessing template for email with optimizations');
      htmlContent = renderer.preprocessTemplateForEmail(htmlContent, params);
    }
    
    // Create email object
    const sendSmtpEmail = {
      sender,
      to,
      subject,
      htmlContent,
      params
    };
    
    // Send the email with retry
    const response = await retryWithBackoff(async () => {
      return await apiInstance.sendTransacEmail(sendSmtpEmail);
    });
    
    logger.info('Email sent successfully', { 
      messageId: response.messageId,
      recipients: to.map(r => r.email)
    });
    
    return response;
  } catch (error) {
    return handleApiError(error, 'sendEmailWithHtmlFile', { 
      to: options.to,
      subject: options.subject
    });
  }
}

/**
 * Send email using template ID
 * @param {object} options - Email options
 * @param {object} options.sender - Sender information {email, name}
 * @param {array} options.to - Recipients [{email, name}]
 * @param {number} options.templateId - Brevo template ID
 * @param {object} options.params - Parameters for template personalization
 * @returns {Promise} - API response
 */
async function sendEmailWithTemplate(options) {
  try {
    const {
      sender = config.defaultSender,
      to,
      templateId,
      params = {}
    } = options;
    
    logger.info('Sending email with template', { 
      to: to.map(r => r.email),
      templateId
    });
    
    // Create email object
    const sendSmtpEmail = {
      sender,
      to,
      templateId,
      params
    };
    
    // Send the email with retry
    const response = await retryWithBackoff(async () => {
      return await apiInstance.sendTransacEmail(sendSmtpEmail);
    });
    
    logger.info('Email sent successfully', { 
      messageId: response.messageId,
      recipients: to.map(r => r.email)
    });
    
    return response;
  } catch (error) {
    return handleApiError(error, 'sendEmailWithTemplate', { 
      to: options.to,
      templateId: options.templateId
    });
  }
}

module.exports = {
  sendEmailWithHtmlFile,
  sendEmailWithTemplate
};