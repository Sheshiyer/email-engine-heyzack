/**
 * Test Loxone Partners Video Integration
 * Specialized script for Loxone partner recruitment emails with HeyGen founder video
 */

const { sendEmailWithHtmlFile } = require('./src/email-sender');
const { generatePersonalizedScript } = require('./scripts/founder-video-scripts');

async function testLoxonePartnersVideo() {
  try {
    console.log('🎬 Testing Loxone Partners Video Integration...\n');
    
    // Partner data for personalization
    const partnerData = {
      partnerName: 'Smart Integration Solutions',
      email: 'heyzackai@gmail.com', // Test email
      contactPerson: 'Michael Johnson',
      region: 'North America',
      businessType: 'Smart Home Installer'
    };
    
    // Generate personalized smart home partners script
    const personalizedScript = generatePersonalizedScript('smartHomePartners', partnerData);
    console.log('📝 Generated Smart Home Partners Script:');
    console.log(`"${personalizedScript}"\n`);
    
    // Video data (will be updated when video completes)
    const videoData = {
      videoId: 'b05bd8316887466db61753dacce93874', // Loxone partners video
      videoUrl: 'pending', // Will be updated when video completes
      thumbnailUrl: 'pending', // Will be updated when video completes
      duration: 'pending' // Will be updated when video completes
    };
    
    console.log('🎥 Video Generation Started:');
    console.log(`📹 Video ID: ${videoData.videoId}`);
    console.log('🎤 Voice: English (99e0905aebd047e8911ecd325b928555)');
    console.log('👤 Avatar: Gary Abitbol (285aa8e6796f4d1aabbdf7aa99ff06db)');
    console.log('📋 Script Type: Smart Home Partners Offer\n');
    
    // For now, let's send the existing Loxone template with a note about the upcoming video
    const emailParams = {
      sender: {
        email: 'business@heyzack.io',
        name: 'Gary Abitbol'
      },
      to: [{ email: partnerData.email, name: partnerData.contactPerson }],
      subject: '[EXCLUSIVE] Loxone Partnership Opportunity - Personal Message from Founder',
      htmlFilePath: 'templates/loxone-partners-offer.html',
      params: {
        partnerName: partnerData.partnerName,
        companyName: 'HeyZack',
        supportEmail: 'business@heyzack.io',
        contactPerson: partnerData.contactPerson,
        region: partnerData.region,
        businessType: partnerData.businessType
      }
    };
    
    console.log('📧 Sending Loxone Partners email...');
    const result = await sendEmailWithHtmlFile(emailParams);
    
    console.log('✅ Loxone Partners email sent successfully!');
    console.log(`📨 Message ID: ${result.messageId}`);
    console.log(`👥 Recipients: ${emailParams.to.map(r => r.email).join(', ')}`);
    console.log('\n🎯 Check your Gmail inbox for the Loxone partners email!');
    
    // Note about video integration
    console.log('\n📹 Video Integration Status:');
    console.log('⏳ Loxone partners video is currently being generated');
    console.log('🔄 Once completed, it can be integrated into the email template');
    console.log('🎬 The video will showcase the exclusive Loxone partnership opportunity');
    console.log('💼 Perfect for partner recruitment and business development\n');
    
    return {
      success: true,
      emailResult: result,
      videoId: videoData.videoId,
      scriptGenerated: personalizedScript,
      partnerData: partnerData
    };
    
  } catch (error) {
    console.error('❌ Error in Loxone partners video test:', error);
    throw error;
  }
}

// Run the test
if (require.main === module) {
  testLoxonePartnersVideo()
    .then((result) => {
      console.log('🎉 Loxone Partners video test completed successfully!');
      console.log('📊 Results summary:');
      console.log(`   - Email sent: ✅`);
      console.log(`   - Video generating: ⏳`);
      console.log(`   - Script personalized: ✅`);
      console.log(`   - Integration ready: 🚀\n`);
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Loxone Partners test failed:', error);
      process.exit(1);
    });
}

module.exports = { testLoxonePartnersVideo };
