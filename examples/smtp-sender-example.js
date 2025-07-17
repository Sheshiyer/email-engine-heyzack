/**
 * Example of sending an email directly via SMTP
 */
const smtpSender = require('../src/smtp-sender');
const path = require('path');

async function sendSmtpEmailExample() {
  try {
    // Email details
    const options = {
      to: process.env.TEST_EMAIL || 'heyzackai@gmail.com',
      subject: 'Your Smart Home Offer Expires Soon',
      htmlFilePath: path.join(__dirname, '../templates/customer-reminder-email.html'),
      params: {
        customerName: 'John Smith',
        discountAmount: '30%',
        expiryHours: '48'
      },
      preprocessJs: true // Process JavaScript elements server-side
    };
    
    console.log(`Sending SMTP email to ${options.to}...`);
    
    // Send the email
    const result = await smtpSender.sendEmail(options);
    
    console.log('Email sent successfully:');
    console.log(`- Message ID: ${result.messageId}`);
    console.log(`- Response: ${result.response}`);
    
    return result;
  } catch (error) {
    console.error('Failed to send email:', error.message);
    throw error;
  }
}

// Execute if run directly
if (require.main === module) {
  sendSmtpEmailExample()
    .then(() => console.log('Done!'))
    .catch(err => console.error('Error:', err));
}

module.exports = sendSmtpEmailExample;