/**
 * Example of sending an email with HTML file via Brevo API
 */
const emailSender = require('../src/email-sender');
const path = require('path');

async function sendEmailExample() {
  try {
    // Email details
    const options = {
      to: [
        {
          email: process.env.TEST_EMAIL || 'heyzackai@gmail.com',
          name: 'John Smith'
        }
      ],
      subject: 'Your Smart Home Estimate is Ready!',
      htmlFilePath: path.join(__dirname, '../templates/customer-estimate-offer.html'),
      params: {
        customerName: 'John Smith',
        discountAmount: '25%',
        estimateAmount: '$2,500',
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        contactPhone: '+1-555-HEYZACK',
        countdownTarget: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
      },
      preprocessJs: true // Process JavaScript elements server-side
    };
    
    console.log(`Sending email to ${options.to[0].email}...`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Template: ${path.basename(options.htmlFilePath)}`);
    console.log('Parameters:', options.params);
    
    // Send the email
    const result = await emailSender.sendEmailWithHtmlFile(options);
    
    console.log('Email sent successfully:');
    console.log(`- Message ID: ${result.messageId}`);
    console.log(`- Recipients: ${options.to.map(r => r.email).join(', ')}`);
    
    return result;
  } catch (error) {
    console.error('Failed to send email:', error.message);
    throw error;
  }
}

// Execute if run directly
if (require.main === module) {
  sendEmailExample()
    .then(() => console.log('Done!'))
    .catch(err => console.error('Error:', err));
}

module.exports = sendEmailExample;
