/**
 * Test script to verify Gmail rendering improvements
 * This script sends test emails with the optimized templates to verify proper rendering
 */
const emailSender = require('./src/email-sender');
const smtpSender = require('./src/smtp-sender');
const path = require('path');
const fs = require('fs');

// Test email addresses
const TEST_EMAILS = {
  gmail: process.env.TEST_EMAIL || 'heyzackai@gmail.com',
  business: 'business@heyzack.io'
};

// Test templates to verify
const TEST_TEMPLATES = [
  {
    name: 'Customer Estimate Offer',
    file: 'customer-estimate-offer.html',
    subject: 'TEST: Your Personalized Smart Home Estimate (Gmail Optimized)',
    params: {
      customerName: 'Michael Test',
      discountAmount: '30%',
      estimateAmount: '€642',
      validUntil: '2025-01-20',
      countdownTarget: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
    }
  },
  {
    name: 'Customer Reminder Email',
    file: 'customer-reminder-email.html',
    subject: 'TEST: Final Reminder - Gmail Rendering Test',
    params: {
      customerName: 'Michael Test',
      discountAmount: '30%',
      expiryHours: '24',
      countdownTarget: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    }
  },
  {
    name: 'Customer Simple',
    file: 'customer-simple.html',
    subject: 'TEST: Smart Home Automation - Gmail Optimized',
    params: {
      customerName: 'Michael Test',
      offerAmount: '€99'
    }
  }
];

/**
 * Send test emails via Brevo API
 */
async function testBrevoEmailRendering() {
  console.log('\n🚀 Testing Brevo Email Rendering with Gmail Optimizations...\n');
  
  for (const template of TEST_TEMPLATES) {
    try {
      console.log(`📧 Sending ${template.name}...`);
      
      const htmlFilePath = path.join(__dirname, 'templates', template.file);
      
      // Verify template file exists
      if (!fs.existsSync(htmlFilePath)) {
        console.error(`❌ Template file not found: ${htmlFilePath}`);
        continue;
      }
      
      // Send via Brevo API
      const response = await emailSender.sendEmailWithHtmlFile({
        to: [{ 
          email: TEST_EMAILS.gmail, 
          name: 'Gmail Test User' 
        }],
        subject: template.subject,
        htmlFilePath: htmlFilePath,
        params: template.params,
        preprocessJs: true // Enable email optimizations
      });
      
      console.log(`✅ ${template.name} sent successfully`);
      console.log(`   Message ID: ${response.messageId}`);
      console.log(`   To: ${TEST_EMAILS.gmail}\n`);
      
      // Wait between sends to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
      
    } catch (error) {
      console.error(`❌ Failed to send ${template.name}:`, error.message);
    }
  }
}

/**
 * Send test emails via SMTP
 */
async function testSmtpEmailRendering() {
  console.log('\n📨 Testing SMTP Email Rendering with Gmail Optimizations...\n');
  
  for (const template of TEST_TEMPLATES) {
    try {
      console.log(`📧 Sending ${template.name} via SMTP...`);
      
      const htmlFilePath = path.join(__dirname, 'templates', template.file);
      
      // Verify template file exists
      if (!fs.existsSync(htmlFilePath)) {
        console.error(`❌ Template file not found: ${htmlFilePath}`);
        continue;
      }
      
      // Send via SMTP
      const response = await smtpSender.sendEmail({
        to: TEST_EMAILS.gmail,
        subject: `[SMTP] ${template.subject}`,
        htmlFilePath: htmlFilePath,
        params: template.params,
        preprocessJs: true // Enable email optimizations
      });
      
      console.log(`✅ ${template.name} sent successfully via SMTP`);
      console.log(`   Message ID: ${response.messageId}`);
      console.log(`   To: ${TEST_EMAILS.gmail}\n`);
      
      // Wait between sends to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
      
    } catch (error) {
      console.error(`❌ Failed to send ${template.name} via SMTP:`, error.message);
    }
  }
}

/**
 * Test template processing without sending
 */
async function testTemplateProcessing() {
  console.log('\n🔧 Testing Template Processing and Optimizations...\n');
  
  const renderer = require('./src/template-renderer');
  
  for (const template of TEST_TEMPLATES) {
    try {
      console.log(`🔍 Processing ${template.name}...`);
      
      const htmlFilePath = path.join(__dirname, 'templates', template.file);
      
      if (!fs.existsSync(htmlFilePath)) {
        console.error(`❌ Template file not found: ${htmlFilePath}`);
        continue;
      }
      
      // Read original template
      const originalHtml = fs.readFileSync(htmlFilePath, 'utf8');
      
      // Process with email optimizations
      const optimizedHtml = renderer.preprocessTemplateForEmail(originalHtml, template.params);
      
      // Save processed version for inspection
      const outputPath = path.join(__dirname, 'test-output', `${template.file.replace('.html', '-optimized.html')}`);
      
      // Ensure output directory exists
      const outputDir = path.dirname(outputPath);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      
      fs.writeFileSync(outputPath, optimizedHtml);
      
      console.log(`✅ ${template.name} processed successfully`);
      console.log(`   Original size: ${originalHtml.length} characters`);
      console.log(`   Optimized size: ${optimizedHtml.length} characters`);
      console.log(`   Output saved to: ${outputPath}\n`);
      
      // Check for key optimizations
      const hasInlineStyles = optimizedHtml.includes('style=');
      const hasTableLayout = optimizedHtml.includes('<table');
      const hasImageDimensions = optimizedHtml.includes('width="24"');
      const removedStyleBlocks = !optimizedHtml.includes('<style>');
      
      console.log(`   📊 Optimization Status:`);
      console.log(`   - Inline styles: ${hasInlineStyles ? '✅' : '❌'}`);
      console.log(`   - Table layout: ${hasTableLayout ? '✅' : '❌'}`);
      console.log(`   - Image dimensions: ${hasImageDimensions ? '✅' : '❌'}`);
      console.log(`   - Style blocks removed: ${removedStyleBlocks ? '✅' : '❌'}\n`);
      
    } catch (error) {
      console.error(`❌ Failed to process ${template.name}:`, error.message);
    }
  }
}

/**
 * Display testing instructions
 */
function displayTestingInstructions() {
  console.log('\n📋 Gmail Rendering Test Instructions:\n');
  console.log('1. Check your Gmail inbox for test emails');
  console.log('2. Verify the following improvements:');
  console.log('   ✓ Social media icons are properly sized (24x24px)');
  console.log('   ✓ Layout is properly structured and aligned');
  console.log('   ✓ Colors and fonts display correctly');
  console.log('   ✓ No broken styling or oversized elements');
  console.log('   ✓ Images load with proper dimensions');
  console.log('   ✓ Tables and content are properly aligned');
  console.log('\n3. Compare with previous email versions to see improvements');
  console.log('4. Test in different email clients if possible:');
  console.log('   - Gmail (web and mobile)');
  console.log('   - Outlook');
  console.log('   - Apple Mail');
  console.log('   - Yahoo Mail\n');
  console.log('5. Check the test-output/ directory for processed HTML files');
  console.log('   You can open these in a browser to preview the optimized templates\n');
}

/**
 * Main test function
 */
async function runGmailRenderingTests() {
  console.log('🎯 Gmail Email Rendering Test Suite');
  console.log('=====================================');
  
  try {
    // Test template processing first
    await testTemplateProcessing();
    
    // Test Brevo API sending
    await testBrevoEmailRendering();
    
    // Test SMTP sending
    await testSmtpEmailRendering();
    
    // Display instructions
    displayTestingInstructions();
    
    console.log('✅ All tests completed successfully!');
    console.log('📧 Check your Gmail inbox to verify the rendering improvements.');
    
  } catch (error) {
    console.error('❌ Test suite failed:', error);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runGmailRenderingTests().catch(console.error);
}

module.exports = {
  runGmailRenderingTests,
  testBrevoEmailRendering,
  testSmtpEmailRendering,
  testTemplateProcessing
};
