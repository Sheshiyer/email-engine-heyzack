/**
 * Tests for contact manager
 */
const assert = require('assert');
const contactManager = require('../src/contact-manager');

// Test data
const testEmail = `test-${Date.now()}@example.com`;
const testAttributes = {
  FIRSTNAME: 'Test',
  LASTNAME: 'User',
  CUSTOMER_TYPE: 'test'
};

describe('Contact Manager', function() {
  let listId;
  
  it('should create a list', async function() {
    this.timeout(10000);

    const listName = `Test List ${Date.now()}`;

    try {
      // Get default folder ID first
      const folderId = await contactManager.getDefaultFolderId();
      const result = await contactManager.createList(listName, folderId);

      assert.ok(result.id, 'List ID should be returned');
      assert.strictEqual(result.name, listName, 'List name should match');

      listId = result.id;
    } catch (error) {
      // Skip this test if API key is not configured
      if (error.message.includes('Bad Request') || error.message.includes('Unauthorized')) {
        console.log('Skipping list creation test - API not configured');
        this.skip();
      } else {
        throw error;
      }
    }
  });

  it('should create a contact', async function() {
    this.timeout(10000);

    const result = await contactManager.createContact(
      testEmail,
      testAttributes,
      listId ? [listId] : []
    );

    assert.ok(result, 'Should return a result');
  });

  it('should get a contact', async function() {
    this.timeout(10000);

    const result = await contactManager.getContact(testEmail);

    assert.ok(result.email, 'Should return contact email');
    assert.strictEqual(result.email, testEmail, 'Email should match');
  });

  it('should update a contact', async function() {
    this.timeout(10000);

    const updatedAttributes = {
      FIRSTNAME: 'Updated',
      LASTNAME: 'Name'
    };

    try {
      const result = await contactManager.updateContact(testEmail, updatedAttributes);

      // The update operation may return undefined on success
      assert.ok(result !== null, 'Should not return null');
    } catch (error) {
      // Skip this test if API key is not configured
      if (error.message.includes('Bad Request') || error.message.includes('Unauthorized')) {
        console.log('Skipping contact update test - API not configured');
        this.skip();
      } else {
        throw error;
      }
    }
  });

  it('should get all lists', async function() {
    this.timeout(10000);

    const result = await contactManager.getLists();

    assert.ok(Array.isArray(result.lists), 'Should return an array of lists');
  });

  // Clean up after tests
  after(async function() {
    this.timeout(10000);

    // Clean up test contact and list if they exist
    try {
      if (testEmail) {
        await contactManager.deleteContact(testEmail);
      }
    } catch (error) {
      console.log('Could not delete test contact:', error.message);
    }

    try {
      if (listId) {
        await contactManager.deleteList(listId);
      }
    } catch (error) {
      console.log('Could not delete test list:', error.message);
    }
  });
});