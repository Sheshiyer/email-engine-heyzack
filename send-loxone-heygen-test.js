/**
 * Send Loxone Partners Email with HeyGen Founder Video
 * Updated template with personalized founder video integration
 */

const { sendEmailWithHtmlFile } = require('./src/email-sender');

async function sendLoxoneHeyGenTest() {
  try {
    console.log('🎬 Sending Loxone Partners Email with HeyGen Founder Video...\n');
    
    // Partner data
    const partnerData = {
      partnerName: 'Smart Integration Pro',
      companyName: 'HeyZack',
      contactPerson: 'Alex Thompson',
      region: 'North America',
      businessType: 'Smart Home Integrator',
      email: 'heyzackai@gmail.com'
    };
    
    // Use the completed HeyGen video (smart home partners script)
    const heygenVideoData = {
      videoId: 'c53d5cb22edd4c39aa5366d9381dcf13',
      videoUrl: 'https://files2.heygen.ai/aws_pacific/avatar_tmp/42b3387272414ba090194119976e0413/c53d5cb22edd4c39aa5366d9381dcf13.mp4?Expires=1753098797&Signature=f5Et~ou70vmO0QN6swZthkUAF2ZDcDwivGcso2hyEH4ZmwfT53TGX1z6GOhKDuGTDEf2r6L-6m2CMTZ5mgbdnM8l48hKXzcDLR7pL3X9Qxt40eIcszxemnFev9bk0IB7lcxGZIcAwTIdJv5pedcQGhgbYjRbv4fCcfFfFX8WWaQcH0pz9yS89nY8UCfo0GcQcFgbnIoKUe3Cy5kbx9QOgCc0FWu1eTfsZQQz~1MdLoVxU6sgLDaWvn0jDhB0NB-KD2duuNWTyvBwUbk~X~AA1A7OfTemzTzx94FzjU-ZOnAWMGzgTepKIS84fbVYrhAQ6CIOe4FL6QGA7gV4URQeew__&Key-Pair-Id=K38HBHX5LX3X2H',
      thumbnailUrl: 'https://files2.heygen.ai/aws_pacific/avatar_tmp/42b3387272414ba090194119976e0413/c53d5cb22edd4c39aa5366d9381dcf13.jpeg?Expires=1753098797&Signature=Repw4a1j71Lf7rHGIB6tIOKZ63wZI4tzRh0cfymtos6gdkHjIXJT2U7WCuA5EQmzBnedc6ryn7-dafW2KwaTIULbRu-yJp5KLt7L-XuY0dkwJygTfxkgokA0vtuI7RJ7JDexFEozPk1V8OXfZY1EFjCqkbImdfI1Wp89xOyJWuSzy4ha444FumEseU0AJATDmnRkYYMs1VGWPWCxDrbVsMAwY12jFw5fLL2Otl3ModcPgFYAPNWQXGVNLFZav9F0gOybL1N1X8~RumXXKtWkImkwkS9c40bNMdE8Cb-vFKTpZSaxi~1WuqNcFtb2wnjWKnv9D4DWrPsJ2eRhitZqxA__&Key-Pair-Id=K38HBHX5LX3X2H',
      duration: 24
    };
    
    console.log('📧 Email Details:');
    console.log(`👤 To: ${partnerData.contactPerson} (${partnerData.email})`);
    console.log(`🏢 Partner: ${partnerData.partnerName}`);
    console.log(`🌍 Region: ${partnerData.region}`);
    console.log(`💼 Type: ${partnerData.businessType}\n`);
    
    console.log('🎥 HeyGen Video Details:');
    console.log(`📹 Video ID: ${heygenVideoData.videoId}`);
    console.log(`⏱️ Duration: ${heygenVideoData.duration} seconds`);
    console.log(`🎤 Voice: English (99e0905aebd047e8911ecd325b928555)`);
    console.log(`👤 Avatar: Gary Abitbol`);
    console.log(`📝 Script: Smart Home Partners (no brand names)\n`);
    
    // Email parameters
    const emailParams = {
      sender: {
        email: 'business@heyzack.io',
        name: 'Gary Abitbol'
      },
      to: [{ email: partnerData.email, name: partnerData.contactPerson }],
      subject: '[EXCLUSIVE] Smart Home Partnership Opportunity - Personal Video from Gary',
      htmlFilePath: 'templates/loxone-partners-offer.html',
      params: {
        partnerName: partnerData.partnerName,
        companyName: partnerData.companyName,
        supportEmail: 'business@heyzack.io',
        contactPerson: partnerData.contactPerson,
        region: partnerData.region,
        businessType: partnerData.businessType,
        // HeyGen video parameters
        videoUrl: heygenVideoData.videoUrl,
        thumbnailUrl: heygenVideoData.thumbnailUrl,
        videoDuration: heygenVideoData.duration
      }
    };
    
    console.log('📤 Sending email with HeyGen founder video...');
    const result = await sendEmailWithHtmlFile(emailParams);
    
    console.log('\n✅ Email sent successfully!');
    console.log(`📨 Message ID: ${result.messageId}`);
    console.log(`👥 Recipients: ${emailParams.to.map(r => r.email).join(', ')}`);
    console.log('\n🎯 Check your Gmail inbox for the updated Loxone partners email!');
    console.log('🎬 The email now includes Gary\'s personalized HeyGen video');
    console.log('🚀 Video showcases smart home partnership opportunity (no brand names)');
    console.log('💼 Perfect for partner recruitment and business development\n');
    
    return {
      success: true,
      emailResult: result,
      videoData: heygenVideoData,
      partnerData: partnerData
    };
    
  } catch (error) {
    console.error('❌ Error sending Loxone HeyGen email:', error);
    throw error;
  }
}

// Run the test
if (require.main === module) {
  sendLoxoneHeyGenTest()
    .then((result) => {
      console.log('🎉 Loxone HeyGen email test completed successfully!');
      console.log('📊 Integration Summary:');
      console.log('   ✅ HeyGen video integrated into email template');
      console.log('   ✅ Smart home partners script (no brand names)');
      console.log('   ✅ Professional video presentation');
      console.log('   ✅ Email optimizations applied');
      console.log('   ✅ Ready for production use\n');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Loxone HeyGen email test failed:', error);
      process.exit(1);
    });
}

module.exports = { sendLoxoneHeyGenTest };
