/**
 * Send Loxone Partners Offer template as test email
 */
const emailSender = require('./src/email-sender');
const path = require('path');

async function sendLoxoneTestEmail() {
  try {
    // Email details using your preferred configuration
    const options = {
      to: [
        {
          email: 'heyzackai@gmail.com', // Your testing email
          name: 'Test Partner'
        }
      ],
      subject: '[TEST] Exclusive Partner Offer - Loxone Integration',
      htmlFilePath: path.join(__dirname, 'templates/loxone-partners-offer.html'),
      params: {
        partnerName: 'Test Partner',
        companyName: 'Heyzack',
        supportEmail: 'business@heyzack.io'
      },
      preprocessJs: true // Enable email optimizations for Gmail compatibility
    };
    
    console.log('🎬 Sending Loxone Partners Offer test email...');
    console.log(`📧 To: ${options.to[0].email}`);
    console.log(`📋 Subject: ${options.subject}`);
    console.log(`📄 Template: ${path.basename(options.htmlFilePath)}`);
    console.log('🔧 Parameters:', options.params);
    console.log('');
    
    // Send the email
    const result = await emailSender.sendEmailWithHtmlFile(options);
    
    console.log('✅ Email sent successfully!');
    console.log(`📨 Message ID: ${result.messageId}`);
    console.log(`👥 Recipients: ${options.to.map(r => r.email).join(', ')}`);
    console.log('');
    console.log('🎯 Check your Gmail inbox for the test email with YouTube founder video integration!');
    
    return result;
  } catch (error) {
    console.error('❌ Failed to send test email:', error.message);
    if (error.message.includes('API key')) {
      console.log('💡 Make sure your BREVO_API_KEY is set in the .env file');
    }
    throw error;
  }
}

// Execute if run directly
if (require.main === module) {
  sendLoxoneTestEmail()
    .then(() => console.log('🎉 Done!'))
    .catch(err => console.error('💥 Error:', err));
}

module.exports = sendLoxoneTestEmail;
