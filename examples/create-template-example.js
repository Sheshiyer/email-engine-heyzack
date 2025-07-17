/**
 * Example of creating an email template in Brevo
 */
const templateManager = require('../src/template-manager');
const path = require('path');

async function createTemplateExample() {
  try {
    // Template details
    const templateName = 'Heyzack Customer Reminder';
    const subject = 'Your Smart Home Offer Expires Soon!';
    const htmlFilePath = path.join(__dirname, '../templates/customer-reminder-email.html');
    
    console.log(`Creating template: ${templateName}`);
    console.log(`Subject: ${subject}`);
    console.log(`HTML file: ${htmlFilePath}`);
    
    // Create the template
    const result = await templateManager.createTemplate(
      templateName,
      subject,
      htmlFilePath,
      true // isActive
    );
    
    console.log('Template created successfully:');
    console.log(`- Template ID: ${result.id}`);
    console.log(`- Name: ${result.name}`);
    console.log(`- Subject: ${result.subject}`);
    console.log(`- Active: ${result.isActive}`);
    
    // Get all templates to show the new one in context
    console.log('\nAll templates:');
    const allTemplates = await templateManager.getTemplates();
    allTemplates.templates.forEach(template => {
      console.log(`- ${template.name} (ID: ${template.id})`);
    });
    
    return result;
  } catch (error) {
    console.error('Failed to create template:', error.message);
    throw error;
  }
}

// Execute if run directly
if (require.main === module) {
  createTemplateExample()
    .then(() => console.log('Done!'))
    .catch(err => console.error('Error:', err));
}

module.exports = createTemplateExample;
