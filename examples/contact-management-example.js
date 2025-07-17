/**
 * Example of contact management with Brevo
 */
const contactManager = require('../src/contact-manager');

async function contactManagementExample() {
  try {
    // 1. Create a new list
    console.log('Creating a new contact list...');
    const listResult = await contactManager.createList('Heyzack Customers');
    const listId = listResult.id;
    console.log(`List created with ID: ${listId}`);
    
    // 2. Create a new contact
    console.log('Creating a new contact...');
    const contactEmail = 'customer@example.com';
    const contactAttributes = {
      FIRSTNAME: 'John',
      LASTNAME: 'Smith',
      SMS: '+1234567890',
      CITY: 'New York',
      CUSTOMER_TYPE: 'prospect'
    };
    
    await contactManager.createContact(contactEmail, contactAttributes, [listId]);
    console.log(`Contact created: ${contactEmail}`);
    
    // 3. Get contact information
    console.log('Getting contact information...');
    const contactInfo = await contactManager.getContact(contactEmail);
    console.log('Contact information:', contactInfo);
    
    // 4. Update contact attributes
    console.log('Updating contact attributes...');
    const updatedAttributes = {
      CUSTOMER_TYPE: 'active',
      LAST_PURCHASE_DATE: new Date().toISOString().split('T')[0]
    };
    
    await contactManager.updateContact(contactEmail, updatedAttributes);
    console.log(`Contact updated: ${contactEmail}`);
    
    // 5. Add multiple contacts to list
    console.log('Adding multiple contacts to list...');
    const additionalEmails = [
      'customer2@example.com',
      'customer3@example.com'
    ];
    
    // Create these contacts first
    for (const email of additionalEmails) {
      await contactManager.createContact(email, {
        FIRSTNAME: 'Test',
        LASTNAME: 'User'
      });
    }
    
    await contactManager.addContactsToList(listId, additionalEmails);
    console.log(`Added ${additionalEmails.length} contacts to list ${listId}`);
    
    // 6. Get all lists
    console.log('Getting all lists...');
    const lists = await contactManager.getLists();
    console.log(`Found ${lists.lists.length} lists`);
    
    return {
      listId,
      contactEmail,
      additionalEmails
    };
  } catch (error) {
    console.error('Failed in contact management example:', error.message);
    throw error;
  }
}

// Execute if run directly
if (require.main === module) {
  contactManagementExample()
    .then(() => console.log('Done!'))
    .catch(err => console.error('Error:', err));
}

module.exports = contactManagementExample;