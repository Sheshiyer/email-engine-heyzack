/**
 * Example: HeyGen Video Integration with Email Campaigns
 * Demonstrates how to generate personalized founder videos and integrate them into emails
 */

const HeyGenVideoService = require('../services/heygen-video-service');
const { sendEmail } = require('../services/email-service');

// Initialize HeyGen service
const heygenService = new HeyGenVideoService();

/**
 * Example 1: Customer Reminder Email with Personalized Video
 */
async function sendCustomerReminderWithVideo() {
  try {
    console.log('🎬 Starting Customer Reminder Email with HeyGen Video...\n');
    
    // Customer data
    const customerData = {
      customerName: 'John Smith',
      email: 'heyzackai@gmail.com', // Test email
      companyName: 'Smart Home Solutions',
      setupType: 'Loxone Integration'
    };
    
    // Step 1: Generate personalized video
    console.log('📹 Generating personalized reminder video...');
    const videoGeneration = await heygenService.generatePersonalizedVideo('customerReminder', customerData);
    console.log(`✅ Video generation started: ${videoGeneration.videoId}\n`);
    
    // Step 2: Wait for video completion (this can take 2-5 minutes)
    console.log('⏳ Waiting for video completion...');
    const completedVideo = await heygenService.waitForVideoCompletion(videoGeneration.videoId);
    console.log(`🎉 Video completed: ${completedVideo.videoUrl}\n`);
    
    // Step 3: Generate email HTML with video
    const videoHTML = heygenService.generateVideoEmailHTML(
      completedVideo.videoUrl,
      completedVideo.thumbnailUrl,
      customerData
    );
    
    // Step 4: Send email with video
    const emailParams = {
      to: customerData.email,
      subject: `${customerData.customerName}, let's complete your smart home setup`,
      htmlContent: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Complete Your Smart Home Setup</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #f5f5f5;">
          
          <!-- Header -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #253C78;">
            <tr>
              <td style="padding: 20px; text-align: center;">
                <h1 style="color: white; font-family: Arial, sans-serif; margin: 0;">
                  HeyZack Smart Home Solutions
                </h1>
              </td>
            </tr>
          </table>
          
          <!-- Main Content -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: white; max-width: 600px; margin: 0 auto;">
            <tr>
              <td style="padding: 30px;">
                
                <h2 style="color: #253C78; font-family: Arial, sans-serif;">
                  Hi ${customerData.customerName}, let's get your smart home working!
                </h2>
                
                <p style="color: #333; font-family: Arial, sans-serif; font-size: 16px; line-height: 1.6;">
                  I noticed you haven't completed your ${customerData.setupType} setup yet. 
                  I wanted to reach out personally to help you get the most out of your smart home investment.
                </p>
                
                ${videoHTML}
                
                <p style="color: #333; font-family: Arial, sans-serif; font-size: 16px; line-height: 1.6;">
                  Our team is ready to help you complete the setup and start enjoying your automated home. 
                  Simply reply to this email or call us at <strong>(555) 123-4567</strong>.
                </p>
                
                <!-- CTA Button -->
                <table cellpadding="0" cellspacing="0" border="0" style="margin: 30px auto;">
                  <tr>
                    <td style="background-color: #DA3987; border-radius: 25px; padding: 15px 40px;">
                      <a href="mailto:business@heyzack.io?subject=Ready to Complete Setup" 
                         style="color: white; text-decoration: none; font-family: Arial, sans-serif; font-size: 18px; font-weight: bold;">
                        Let's Complete Your Setup
                      </a>
                    </td>
                  </tr>
                </table>
                
              </td>
            </tr>
          </table>
          
          <!-- Footer -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5;">
            <tr>
              <td style="padding: 20px; text-align: center;">
                <p style="color: #666; font-family: Arial, sans-serif; font-size: 14px;">
                  HeyZack Smart Home Solutions | business@heyzack.io
                </p>
              </td>
            </tr>
          </table>
          
        </body>
        </html>
      `,
      senderName: 'Gary Abitbol',
      senderEmail: 'business@heyzack.io'
    };
    
    // Send the email
    console.log('📧 Sending email with personalized video...');
    const emailResult = await sendEmail(emailParams);
    console.log('✅ Email sent successfully!');
    console.log(`📨 Message ID: ${emailResult.messageId}\n`);
    
    return {
      success: true,
      videoId: videoGeneration.videoId,
      videoUrl: completedVideo.videoUrl,
      emailMessageId: emailResult.messageId
    };
    
  } catch (error) {
    console.error('❌ Error in customer reminder email:', error);
    throw error;
  }
}

/**
 * Example 2: Customer Estimate Email with Personalized Video
 */
async function sendCustomerEstimateWithVideo() {
  try {
    console.log('🎬 Starting Customer Estimate Email with HeyGen Video...\n');
    
    // Customer data
    const customerData = {
      customerName: 'Sarah Johnson',
      email: 'heyzackai@gmail.com', // Test email
      companyName: 'Modern Living Spaces',
      estimateAmount: '$12,500',
      projectType: 'Full Home Automation'
    };
    
    // Generate personalized estimate video
    console.log('📹 Generating personalized estimate video...');
    const videoGeneration = await heygenService.generatePersonalizedVideo('customerEstimate', customerData);
    console.log(`✅ Video generation started: ${videoGeneration.videoId}\n`);
    
    // Wait for completion
    console.log('⏳ Waiting for video completion...');
    const completedVideo = await heygenService.waitForVideoCompletion(videoGeneration.videoId);
    console.log(`🎉 Video completed: ${completedVideo.videoUrl}\n`);
    
    // Generate email with video
    const videoHTML = heygenService.generateVideoEmailHTML(
      completedVideo.videoUrl,
      completedVideo.thumbnailUrl,
      customerData
    );
    
    // Send estimate email with video
    const emailParams = {
      to: customerData.email,
      subject: `Your ${customerData.projectType} Estimate - Exclusive Offer Inside`,
      htmlContent: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Your Smart Home Estimate</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #f5f5f5;">
          
          <!-- Header -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #253C78;">
            <tr>
              <td style="padding: 20px; text-align: center;">
                <h1 style="color: white; font-family: Arial, sans-serif; margin: 0;">
                  Your Personalized Smart Home Estimate
                </h1>
              </td>
            </tr>
          </table>
          
          <!-- Main Content -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: white; max-width: 600px; margin: 0 auto;">
            <tr>
              <td style="padding: 30px;">
                
                <h2 style="color: #253C78; font-family: Arial, sans-serif;">
                  Hello ${customerData.customerName}!
                </h2>
                
                <p style="color: #333; font-family: Arial, sans-serif; font-size: 16px; line-height: 1.6;">
                  I'm excited to share your personalized estimate for the ${customerData.projectType} 
                  project at ${customerData.companyName}. This is a special offer created just for you.
                </p>
                
                ${videoHTML}
                
                <!-- Estimate Details -->
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8f9fa; border-radius: 10px; margin: 20px 0;">
                  <tr>
                    <td style="padding: 20px;">
                      <h3 style="color: #253C78; font-family: Arial, sans-serif; margin-top: 0;">
                        Your Exclusive Estimate
                      </h3>
                      <p style="color: #333; font-family: Arial, sans-serif; font-size: 18px; margin: 10px 0;">
                        <strong>Project:</strong> ${customerData.projectType}
                      </p>
                      <p style="color: #333; font-family: Arial, sans-serif; font-size: 18px; margin: 10px 0;">
                        <strong>Investment:</strong> <span style="color: #DA3987; font-size: 24px; font-weight: bold;">${customerData.estimateAmount}</span>
                      </p>
                      <p style="color: #666; font-family: Arial, sans-serif; font-size: 14px; margin: 10px 0;">
                        ⏰ <strong>Limited Time:</strong> This offer expires in 7 days
                      </p>
                    </td>
                  </tr>
                </table>
                
                <!-- CTA Button -->
                <table cellpadding="0" cellspacing="0" border="0" style="margin: 30px auto;">
                  <tr>
                    <td style="background-color: #DA3987; border-radius: 25px; padding: 15px 40px;">
                      <a href="mailto:business@heyzack.io?subject=Ready to Move Forward with Estimate" 
                         style="color: white; text-decoration: none; font-family: Arial, sans-serif; font-size: 18px; font-weight: bold;">
                        Accept This Exclusive Offer
                      </a>
                    </td>
                  </tr>
                </table>
                
              </td>
            </tr>
          </table>
          
        </body>
        </html>
      `,
      senderName: 'Gary Abitbol',
      senderEmail: 'business@heyzack.io'
    };
    
    console.log('📧 Sending estimate email with personalized video...');
    const emailResult = await sendEmail(emailParams);
    console.log('✅ Email sent successfully!');
    console.log(`📨 Message ID: ${emailResult.messageId}\n`);
    
    return {
      success: true,
      videoId: videoGeneration.videoId,
      videoUrl: completedVideo.videoUrl,
      emailMessageId: emailResult.messageId
    };
    
  } catch (error) {
    console.error('❌ Error in customer estimate email:', error);
    throw error;
  }
}

// Export functions for use in other modules
module.exports = {
  sendCustomerReminderWithVideo,
  sendCustomerEstimateWithVideo
};

// Example usage (uncomment to test)
// sendCustomerReminderWithVideo().catch(console.error);
// sendCustomerEstimateWithVideo().catch(console.error);
