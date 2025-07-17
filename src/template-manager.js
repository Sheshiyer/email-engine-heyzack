/**
 * Template management functions for Brevo API
 */
const SibApiV3Sdk = require('sib-api-v3-sdk');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const logger = require('./logger');
const { handleApiError, retryWithBackoff } = require('./error-handler');

// Configure API key
const defaultClient = SibApiV3Sdk.ApiClient.instance;
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = config.apiKey;

// Create API instance
const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

/**
 * Create a new email template in Brevo
 * @param {string} templateName - Name of the template
 * @param {string} subject - Email subject
 * @param {string} htmlFilePath - Path to HTML template file
 * @param {boolean} isActive - Whether template is active
 * @param {object} sender - Sender information {email, name}
 * @returns {Promise} - API response
 */
async function createTemplate(templateName, subject, htmlFilePath, isActive = true, sender = null) {
  try {
    logger.info(`Creating template: ${templateName}`, { subject, htmlFilePath });

    // Read HTML content from file
    const htmlContent = fs.readFileSync(htmlFilePath, 'utf8');

    // Use provided sender or default from config
    const templateSender = sender || config.defaultSender;

    // Create template data
    const templateData = {
      templateName: templateName,
      htmlContent: htmlContent,
      subject: subject,
      isActive: isActive,
      testSend: false,
      sender: templateSender
    };

    // Create the template via API with retry
    const response = await retryWithBackoff(async () => {
      return await apiInstance.createSmtpTemplate(templateData);
    });

    logger.info(`Template created successfully: ${templateName}`, {
      templateId: response.id
    });

    return response;
  } catch (error) {
    return handleApiError(error, 'createTemplate', {
      templateName,
      subject,
      htmlFilePath,
      sender: sender || config.defaultSender
    });
  }
}

/**
 * Get all templates
 * @returns {Promise} - API response with templates
 */
async function getTemplates() {
  try {
    logger.info('Getting all templates');
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.getSmtpTemplates();
    });
    
    logger.info(`Retrieved ${response.templates ? response.templates.length : 0} templates`);
    
    return response;
  } catch (error) {
    return handleApiError(error, 'getTemplates');
  }
}

/**
 * Get template by ID
 * @param {number} templateId - Template ID
 * @returns {Promise} - API response with template details
 */
async function getTemplateById(templateId) {
  try {
    logger.info(`Getting template by ID: ${templateId}`);
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.getSmtpTemplate(templateId);
    });
    
    logger.info(`Retrieved template: ${response.name}`);
    
    return response;
  } catch (error) {
    return handleApiError(error, 'getTemplateById', { templateId });
  }
}

/**
 * Update existing template
 * @param {number} templateId - Template ID to update
 * @param {object} updateData - Data to update
 * @returns {Promise} - API response
 */
async function updateTemplate(templateId, updateData) {
  try {
    logger.info(`Updating template: ${templateId}`, { updateData });
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.updateSmtpTemplate(templateId, updateData);
    });
    
    logger.info(`Template updated successfully: ${templateId}`);
    
    return response;
  } catch (error) {
    return handleApiError(error, 'updateTemplate', { templateId, updateData });
  }
}

/**
 * Delete template
 * @param {number} templateId - Template ID to delete
 * @returns {Promise} - API response
 */
async function deleteTemplate(templateId) {
  try {
    logger.info(`Deleting template: ${templateId}`);
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.deleteSmtpTemplate(templateId);
    });
    
    logger.info(`Template deleted successfully: ${templateId}`);
    
    return response;
  } catch (error) {
    return handleApiError(error, 'deleteTemplate', { templateId });
  }
}

module.exports = {
  createTemplate,
  getTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate
};