/**
 * Script to set up templates directory
 */
const fs = require('fs');
const path = require('path');
const config = require('../src/config');

// Source directory for Heyzack templates
const sourceDir = path.join(__dirname, '../Heyzack-Email-Templates-main');

// Destination directory
const destDir = path.join(__dirname, '../templates');

// Create templates directory if it doesn't exist
if (!fs.existsSync(destDir)) {
  console.log(`Creating templates directory: ${destDir}`);
  fs.mkdirSync(destDir, { recursive: true });
}

// Copy templates from source to destination
function copyTemplates() {
  try {
    // Check if source directory exists
    if (!fs.existsSync(sourceDir)) {
      console.error(`Source directory not found: ${sourceDir}`);
      console.log('Please ensure the Heyzack-Email-Templates-main directory is in the project root.');
      return;
    }
    
    // Get all HTML files from source directory
    const files = fs.readdirSync(sourceDir).filter(file => file.endsWith('.html'));
    
    if (files.length === 0) {
      console.log('No HTML templates found in source directory.');
      return;
    }
    
    console.log(`Found ${files.length} HTML templates.`);
    
    // Copy each file
    files.forEach(file => {
      const sourcePath = path.join(sourceDir, file);
      const destPath = path.join(destDir, file);
      
      fs.copyFileSync(sourcePath, destPath);
      console.log(`Copied: ${file}`);
    });
    
    console.log('All templates copied successfully!');
  } catch (error) {
    console.error('Error copying templates:', error);
  }
}

// Execute if run directly
if (require.main === module) {
  copyTemplates();
}

module.exports = copyTemplates;