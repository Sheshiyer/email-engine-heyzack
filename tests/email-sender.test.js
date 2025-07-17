/**
 * Tests for email sender
 */
const assert = require('assert');
const path = require('path');
const emailSender = require('../src/email-sender');
const templateManager = require('../src/template-manager');

// Test data
const testRecipient = {
  email: process.env.TEST_EMAIL || 'heyzackai@gmail.com',
  name: 'Test Recipient'
};
const htmlFilePath = path.join(__dirname, '../templates/customer-simple.html');

describe('Email Sender', function() {
  let templateId;
  
  // Create a template for testing
  before(async function() {
    this.timeout(10000);
    
    try {
      const result = await templateManager.createTemplate(
        'Test Email Template',
        'Test Email Subject',
        htmlFilePath,
        true
      );
      templateId = result.id;
    } catch (error) {
      console.error('Failed to create test template:', error);
    }
  });
  
  // Clean up after tests
  after(async function() {
    this.timeout(10000);
    
    if (templateId) {
      try {
        await templateManager.deleteTemplate(templateId);
      } catch (error) {
        console.error('Failed to delete test template:', error);
      }
    }
  });
  
  it('should send an email with HTML file', async function() {
    this.timeout(15000);
    
    const options = {
      to: [testRecipient],
      subject: 'Test Email with HTML File',
      htmlFilePath: htmlFilePath,
      params: {
        customerName: 'Test Customer',
        discountAmount: '20%'
      },
      preprocessJs: true
    };
    
    const result = await emailSender.sendEmailWithHtmlFile(options);
    
    assert.ok(result.messageId, 'Should return a message ID');
  });
  
  it('should send an email with template ID', async function() {
    this.timeout(15000);
    
    // Skip if no template was created
    if (!templateId) {
      this.skip();
      return;
    }
    
    const options = {
      to: [testRecipient],
      templateId: templateId,
      params: {
        customerName: 'Test Customer',
        discountAmount: '20%'
      }
    };
    
    const result = await emailSender.sendEmailWithTemplate(options);
    
    assert.ok(result.messageId, 'Should return a message ID');
  });
});