/**
 * Test HeyGen Video Integration with Email
 * Demonstrates the complete workflow from video generation to email sending
 */

const { sendEmailWithHtmlFile } = require('./src/email-sender');

async function testHeyGenEmailIntegration() {
  try {
    console.log('🎬 Testing HeyGen Video Integration with Email...\n');
    
    // Test data - using new video with updated English voice ID: 99e0905aebd047e8911ecd325b928555
    const testVideoData = {
      videoId: 'c53d5cb22edd4c39aa5366d9381dcf13', // New video with updated English voice
      videoUrl: 'https://files2.heygen.ai/aws_pacific/avatar_tmp/42b3387272414ba090194119976e0413/c53d5cb22edd4c39aa5366d9381dcf13.mp4?Expires=1753098797&Signature=f5Et~ou70vmO0QN6swZthkUAF2ZDcDwivGcso2hyEH4ZmwfT53TGX1z6GOhKDuGTDEf2r6L-6m2CMTZ5mgbdnM8l48hKXzcDLR7pL3X9Qxt40eIcszxemnFev9bk0IB7lcxGZIcAwTIdJv5pedcQGhgbYjRbv4fCcfFfFX8WWaQcH0pz9yS89nY8UCfo0GcQcFgbnIoKUe3Cy5kbx9QOgCc0FWu1eTfsZQQz~1MdLoVxU6sgLDaWvn0jDhB0NB-KD2duuNWTyvBwUbk~X~AA1A7OfTemzTzx94FzjU-ZOnAWMGzgTepKIS84fbVYrhAQ6CIOe4FL6QGA7gV4URQeew__&Key-Pair-Id=K38HBHX5LX3X2H',
      thumbnailUrl: 'https://files2.heygen.ai/aws_pacific/avatar_tmp/42b3387272414ba090194119976e0413/c53d5cb22edd4c39aa5366d9381dcf13.jpeg?Expires=1753098797&Signature=Repw4a1j71Lf7rHGIB6tIOKZ63wZI4tzRh0cfymtos6gdkHjIXJT2U7WCuA5EQmzBnedc6ryn7-dafW2KwaTIULbRu-yJp5KLt7L-XuY0dkwJygTfxkgokA0vtuI7RJ7JDexFEozPk1V8OXfZY1EFjCqkbImdfI1Wp89xOyJWuSzy4ha444FumEseU0AJATDmnRkYYMs1VGWPWCxDrbVsMAwY12jFw5fLL2Otl3ModcPgFYAPNWQXGVNLFZav9F0gOybL1N1X8~RumXXKtWkImkwkS9c40bNMdE8Cb-vFKTpZSaxi~1WuqNcFtb2wnjWKnv9D4DWrPsJ2eRhitZqxA__&Key-Pair-Id=K38HBHX5LX3X2H',
      duration: 23.973
    };
    
    const customerData = {
      customerName: 'Test Customer',
      companyName: 'HeyZack',
      email: 'heyzackai@gmail.com'
    };
    
    console.log('📧 Sending test email with HeyGen founder video...');
    console.log(`🎥 Video URL: ${testVideoData.videoUrl}`);
    console.log(`📸 Thumbnail: ${testVideoData.thumbnailUrl}`);
    console.log(`⏱️ Duration: ${testVideoData.duration} seconds\n`);
    
    // Create email parameters
    const emailParams = {
      sender: {
        email: 'business@heyzack.io',
        name: 'Gary Abitbol'
      },
      to: [{ email: customerData.email, name: customerData.customerName }],
      subject: '[TEST] Personalized Founder Video - New English Voice (99e0905aebd047e8911ecd325b928555)',
      htmlFilePath: 'templates/heygen-founder-video-test.html',
      params: {
        customerName: customerData.customerName,
        companyName: customerData.companyName,
        videoUrl: testVideoData.videoUrl,
        thumbnailUrl: testVideoData.thumbnailUrl,
        videoDuration: Math.round(testVideoData.duration),
        supportEmail: 'business@heyzack.io'
      }
    };
    
    // Send the email
    const result = await sendEmailWithHtmlFile(emailParams);
    
    console.log('✅ Test email sent successfully!');
    console.log(`📨 Message ID: ${result.messageId}`);
    console.log(`👥 Recipients: ${emailParams.to.map(r => r.email).join(', ')}`);
    console.log('\n🎯 Check your Gmail inbox for the test email with HeyGen founder video!');
    console.log('🎉 Integration test completed successfully!\n');
    
    return {
      success: true,
      videoData: testVideoData,
      emailResult: result
    };
    
  } catch (error) {
    console.error('❌ Error in HeyGen integration test:', error);
    throw error;
  }
}

// Run the test
if (require.main === module) {
  testHeyGenEmailIntegration()
    .then(() => {
      console.log('🏁 Test completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Test failed:', error);
      process.exit(1);
    });
}

module.exports = { testHeyGenEmailIntegration };
