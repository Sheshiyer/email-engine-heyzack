/**
 * Contact management functions for Brevo API
 */
const SibApiV3Sdk = require('sib-api-v3-sdk');
const config = require('./config');
const logger = require('./logger');
const { handleApiError, retryWithBackoff } = require('./error-handler');

// Configure API key
const defaultClient = SibApiV3Sdk.ApiClient.instance;
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = config.apiKey;

// Create API instance
const apiInstance = new SibApiV3Sdk.ContactsApi();

/**
 * Create a new contact
 * @param {string} email - Contact email
 * @param {object} attributes - Contact attributes
 * @param {array} listIds - List IDs to add contact to
 * @param {boolean} updateEnabled - Whether to update if contact exists
 * @returns {Promise} - API response
 */
async function createContact(email, attributes = {}, listIds = [], updateEnabled = true) {
  try {
    logger.info(`Creating contact: ${email}`, { listIds });
    
    const createContact = {
      email,
      attributes,
      listIds,
      updateEnabled
    };
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.createContact(createContact);
    });
    
    logger.info(`Contact created successfully: ${email}`);
    
    return response;
  } catch (error) {
    return handleApiError(error, 'createContact', { email, listIds });
  }
}

/**
 * Get contact information
 * @param {string} email - Contact email
 * @returns {Promise} - API response with contact details
 */
async function getContact(email) {
  try {
    logger.info(`Getting contact: ${email}`);
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.getContactInfo(email);
    });
    
    logger.info(`Retrieved contact: ${email}`);
    
    return response;
  } catch (error) {
    return handleApiError(error, 'getContact', { email });
  }
}

/**
 * Update contact attributes
 * @param {string} email - Contact email
 * @param {object} attributes - Contact attributes to update
 * @returns {Promise} - API response
 */
async function updateContact(email, attributes) {
  try {
    logger.info(`Updating contact: ${email}`, { attributes });
    
    const updateContact = {
      attributes
    };
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.updateContact(email, updateContact);
    });
    
    logger.info(`Contact updated successfully: ${email}`);
    
    return response;
  } catch (error) {
    return handleApiError(error, 'updateContact', { email, attributes });
  }
}

/**
 * Delete a contact
 * @param {string} email - Contact email
 * @returns {Promise} - API response
 */
async function deleteContact(email) {
  try {
    logger.info(`Deleting contact: ${email}`);
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.deleteContact(email);
    });
    
    logger.info(`Contact deleted successfully: ${email}`);
    
    return response;
  } catch (error) {
    return handleApiError(error, 'deleteContact', { email });
  }
}

/**
 * Get all lists
 * @returns {Promise} - API response with lists
 */
async function getLists() {
  try {
    logger.info('Getting all lists');
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.getLists();
    });
    
    logger.info(`Retrieved ${response.lists ? response.lists.length : 0} lists`);
    
    return response;
  } catch (error) {
    return handleApiError(error, 'getLists');
  }
}

/**
 * Create a new list
 * @param {string} name - List name
 * @param {string} folderId - Folder ID
 * @returns {Promise} - API response
 */
async function createList(name, folderId = null) {
  try {
    logger.info(`Creating list: ${name}`);
    
    const createList = {
      name,
      folderId
    };
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.createList(createList);
    });
    
    logger.info(`List created successfully: ${name}`, { listId: response.id });
    
    return response;
  } catch (error) {
    return handleApiError(error, 'createList', { name, folderId });
  }
}

/**
 * Add contacts to a list
 * @param {number} listId - List ID
 * @param {array} emails - Array of contact emails
 * @returns {Promise} - API response
 */
async function addContactsToList(listId, emails) {
  try {
    logger.info(`Adding ${emails.length} contacts to list: ${listId}`);
    
    const addContactsToList = {
      emails
    };
    
    const response = await retryWithBackoff(async () => {
      return await apiInstance.addContactToList(listId, addContactsToList);
    });
    
    logger.info(`Contacts added successfully to list: ${listId}`);
    
    return response;
  } catch (error) {
    return handleApiError(error, 'addContactsToList', { listId, emailCount: emails.length });
  }
}

/**
 * Remove contacts from a list
 * @param {number} listId - List ID
 * @param {array} emails - Array of contact emails
 * @returns {Promise} - API response
 */
async function removeContactsFromList(listId, emails) {
  try {
    logger.info(`Removing ${emails.length} contacts from list: ${listId}`);

    const removeContactsFromList = {
      emails
    };

    const response = await retryWithBackoff(async () => {
      return await apiInstance.removeContactFromList(listId, removeContactsFromList);
    });

    logger.info(`Contacts removed successfully from list: ${listId}`);

    return response;
  } catch (error) {
    return handleApiError(error, 'removeContactsFromList', { listId, emailCount: emails.length });
  }
}

/**
 * Delete a list
 * @param {number} listId - List ID
 * @returns {Promise} - API response
 */
async function deleteList(listId) {
  try {
    logger.info(`Deleting list: ${listId}`);

    const response = await retryWithBackoff(async () => {
      return await apiInstance.deleteList(listId);
    });

    logger.info(`List deleted successfully: ${listId}`);

    return response;
  } catch (error) {
    return handleApiError(error, 'deleteList', { listId });
  }
}

/**
 * Get default folder ID for lists
 * @returns {Promise<number>} - Default folder ID
 */
async function getDefaultFolderId() {
  try {
    // For now, return 1 as default folder ID
    // In a real implementation, you would query the folders API
    logger.info('Using default folder ID: 1');
    return 1;
  } catch (error) {
    logger.error('Failed to get default folder ID', error);
    return 1; // Fallback to folder ID 1
  }
}

module.exports = {
  createContact,
  getContact,
  updateContact,
  deleteContact,
  getLists,
  createList,
  addContactsToList,
  removeContactsFromList,
  deleteList,
  getDefaultFolderId
};