/**
 * Example of sending an email using a Brevo template ID
 */
const emailSender = require('../src/email-sender');
const templateManager = require('../src/template-manager');

async function sendTemplateEmailExample() {
  try {
    // First, get available templates to choose from
    console.log('Getting available templates...');
    const templatesResponse = await templateManager.getTemplates();
    
    if (!templatesResponse.templates || templatesResponse.templates.length === 0) {
      console.log('No templates found. Please create a template first using:');
      console.log('npm run create-template');
      return;
    }
    
    // Use the first available template
    const template = templatesResponse.templates[0];
    console.log(`Using template: ${template.name} (ID: ${template.id})`);
    
    // Email details
    const options = {
      to: [
        {
          email: process.env.TEST_EMAIL || 'heyzackai@gmail.com',
          name: 'Jane Doe'
        }
      ],
      templateId: template.id,
      params: {
        customerName: 'Jane Doe',
        discountAmount: '30%',
        estimateAmount: '$3,200',
        validUntil: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        contactPhone: '+1-555-HEYZACK',
        companyName: 'Heyzack',
        supportEmail: 'support@heyzack.com'
      }
    };
    
    console.log(`Sending template email to ${options.to[0].email}...`);
    console.log(`Template ID: ${options.templateId}`);
    console.log('Parameters:', options.params);
    
    // Send the email
    const result = await emailSender.sendEmailWithTemplate(options);
    
    console.log('Template email sent successfully:');
    console.log(`- Message ID: ${result.messageId}`);
    console.log(`- Recipients: ${options.to.map(r => r.email).join(', ')}`);
    console.log(`- Template used: ${template.name}`);
    
    return result;
  } catch (error) {
    console.error('Failed to send template email:', error.message);
    throw error;
  }
}

// Execute if run directly
if (require.main === module) {
  sendTemplateEmailExample()
    .then(() => console.log('Done!'))
    .catch(err => console.error('Error:', err));
}

module.exports = sendTemplateEmailExample;
