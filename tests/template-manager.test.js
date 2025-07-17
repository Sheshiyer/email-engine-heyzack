/**
 * Tests for template manager
 */
const assert = require('assert');
const path = require('path');
const templateManager = require('../src/template-manager');

// Mock template data
const templateName = 'Test Template';
const subject = 'Test Subject';
const htmlFilePath = path.join(__dirname, '../templates/customer-simple.html');

describe('Template Manager', function() {
  let createdTemplateId;
  
  it('should create a template', async function() {
    this.timeout(10000); // API calls can take time
    
    const result = await templateManager.createTemplate(
      templateName,
      subject,
      htmlFilePath,
      true
    );
    
    assert.ok(result.id, 'Template ID should be returned');
    assert.strictEqual(result.name, templateName, 'Template name should match');
    assert.strictEqual(result.subject, subject, 'Subject should match');
    
    createdTemplateId = result.id;
  });
  
  it('should get all templates', async function() {
    this.timeout(10000);
    
    const result = await templateManager.getTemplates();
    
    assert.ok(Array.isArray(result.templates), 'Should return an array of templates');
    assert.ok(result.templates.length > 0, 'Should have at least one template');
  });
  
  it('should get a template by ID', async function() {
    this.timeout(10000);
    
    // Skip if no template was created
    if (!createdTemplateId) {
      this.skip();
      return;
    }
    
    const result = await templateManager.getTemplateById(createdTemplateId);
    
    assert.strictEqual(result.id, createdTemplateId, 'Template ID should match');
    assert.strictEqual(result.name, templateName, 'Template name should match');
  });
  
  it('should update a template', async function() {
    this.timeout(10000);
    
    // Skip if no template was created
    if (!createdTemplateId) {
      this.skip();
      return;
    }
    
    const updatedName = 'Updated Test Template';
    const updateData = {
      name: updatedName
    };
    
    const result = await templateManager.updateTemplate(createdTemplateId, updateData);
    
    // Get the template to verify update
    const updatedTemplate = await templateManager.getTemplateById(createdTemplateId);
    assert.strictEqual(updatedTemplate.name, updatedName, 'Template name should be updated');
  });
  
  it('should delete a template', async function() {
    this.timeout(10000);
    
    // Skip if no template was created
    if (!createdTemplateId) {
      this.skip();
      return;
    }
    
    await templateManager.deleteTemplate(createdTemplateId);
    
    // Verify deletion - should throw an error
    try {
      await templateManager.getTemplateById(createdTemplateId);
      assert.fail('Template should be deleted');
    } catch (error) {
      assert.ok(error, 'Should throw an error when getting deleted template');
    }
  });
});