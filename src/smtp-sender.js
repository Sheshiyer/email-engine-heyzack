/**
 * Direct SMTP email sending functions
 */
const nodemailer = require('nodemailer');
const fs = require('fs');
const config = require('./config');
const renderer = require('./template-renderer');
const logger = require('./logger');
const { handleApiError } = require('./error-handler');

/**
 * Create SMTP transporter
 * @returns {object} - Nodemailer transporter
 */
function createTransporter() {
  return nodemailer.createTransport({
    host: config.smtp.server,
    port: config.smtp.port,
    secure: config.smtp.port === 465, // true for 465, false for other ports
    auth: {
      user: config.smtp.login,
      pass: config.smtp.password
    }
  });
}

/**
 * Send email using SMTP directly
 * @param {object} options - Email options
 * @param {object} options.from - Sender information {email, name}
 * @param {array} options.to - Recipients (string or array)
 * @param {string} options.subject - Email subject
 * @param {string} options.htmlFilePath - Path to HTML template file
 * @param {object} options.params - Parameters for template personalization
 * @param {boolean} options.preprocessJs - Whether to preprocess JavaScript
 * @returns {Promise} - Nodemailer response
 */
async function sendEmail(options) {
  try {
    const {
      from = config.defaultSender,
      to,
      subject,
      htmlFilePath,
      params = {},
      preprocessJs = true
    } = options;
    
    logger.info('Sending email via SMTP', { 
      to,
      subject,
      htmlFilePath
    });
    
    // Read HTML content from file or use provided content
    let htmlContent;
    if (htmlFilePath) {
      htmlContent = fs.readFileSync(htmlFilePath, 'utf8');
    } else if (options.htmlContent) {
      htmlContent = options.htmlContent;
    } else {
      throw new Error('Either htmlFilePath or htmlContent must be provided');
    }
    
    // Preprocess JavaScript and optimize for email if needed
    if (preprocessJs) {
      logger.debug('Preprocessing template for email with optimizations');
      htmlContent = renderer.preprocessTemplateForEmail(htmlContent, params);
    }
    
    // Format sender
    const formattedFrom = from.name 
      ? `"${from.name}" <${from.email}>`
      : from.email;
    
    // Create email object
    const mailOptions = {
      from: formattedFrom,
      to: Array.isArray(to) ? to.join(',') : to,
      subject,
      html: htmlContent
    };
    
    // Create transporter and send email
    const transporter = createTransporter();
    const response = await transporter.sendMail(mailOptions);
    
    logger.info('Email sent successfully via SMTP', { 
      messageId: response.messageId,
      recipients: to
    });
    
    return response;
  } catch (error) {
    return handleApiError(error, 'sendEmailSMTP', { 
      to: options.to,
      subject: options.subject
    });
  }
}

module.exports = {
  sendEmail,
  createTransporter
};