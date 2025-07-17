/**
 * HeyGen Video Service for Email Campaigns
 * Handles video generation, status checking, and email template integration
 */

const { founderVideoScripts, generateVideoParameters } = require('../scripts/founder-video-scripts');

class HeyGenVideoService {
  constructor() {
    this.apiKey = process.env.HEYGEN_API_KEY;
    this.baseUrl = 'https://api.heygen.com';
    this.videoCache = new Map(); // Cache for generated videos
  }

  /**
   * Generate a personalized founder video
   * @param {string} scriptType - 'customerReminder' or 'customerEstimate'
   * @param {object} customerData - Customer information for personalization
   * @returns {Promise<object>} Video generation response
   */
  async generatePersonalizedVideo(scriptType, customerData) {
    try {
      const videoParams = generateVideoParameters(scriptType, customerData);
      
      console.log(`🎬 Generating HeyGen video for ${customerData.customerName || 'customer'}`);
      console.log(`📝 Script type: ${scriptType}`);
      
      const response = await fetch(`${this.baseUrl}/v2/video/generate`, {
        method: 'POST',
        headers: {
          'X-Api-Key': this.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          video_inputs: [{
            character: {
              type: 'avatar',
              avatar_id: videoParams.avatar_id,
              avatar_style: 'normal'
            },
            voice: {
              type: 'text',
              input_text: videoParams.input_text,
              voice_id: videoParams.voice_id,
              speed: videoParams.voice_settings?.speed || 1.0
            }
          }],
          dimension: videoParams.dimension,
          title: videoParams.title
        })
      });

      const result = await response.json();
      
      if (result.error) {
        throw new Error(`HeyGen API Error: ${result.error}`);
      }

      // Cache the video request
      const cacheKey = `${scriptType}_${customerData.customerName || 'default'}`;
      this.videoCache.set(cacheKey, {
        videoId: result.data.video_id,
        status: 'processing',
        customerData,
        scriptType,
        createdAt: new Date()
      });

      return {
        videoId: result.data.video_id,
        status: 'processing',
        message: 'Video generation started successfully'
      };

    } catch (error) {
      console.error('❌ Error generating HeyGen video:', error);
      throw error;
    }
  }

  /**
   * Check video generation status
   * @param {string} videoId - HeyGen video ID
   * @returns {Promise<object>} Video status and URL when ready
   */
  async checkVideoStatus(videoId) {
    try {
      const response = await fetch(`${this.baseUrl}/v1/video_status.get?video_id=${videoId}`, {
        headers: {
          'X-Api-Key': this.apiKey,
          'Accept': 'application/json'
        }
      });

      const result = await response.json();
      
      if (result.code !== 100) {
        throw new Error(`Status check failed: ${result.message}`);
      }

      return {
        videoId,
        status: result.data.status,
        videoUrl: result.data.video_url,
        thumbnailUrl: result.data.thumbnail_url,
        duration: result.data.duration,
        error: result.data.error
      };

    } catch (error) {
      console.error('❌ Error checking video status:', error);
      throw error;
    }
  }

  /**
   * Wait for video completion with polling
   * @param {string} videoId - HeyGen video ID
   * @param {number} maxWaitTime - Maximum wait time in milliseconds (default: 5 minutes)
   * @returns {Promise<object>} Completed video details
   */
  async waitForVideoCompletion(videoId, maxWaitTime = 300000) {
    const startTime = Date.now();
    const pollInterval = 10000; // Check every 10 seconds

    while (Date.now() - startTime < maxWaitTime) {
      const status = await this.checkVideoStatus(videoId);
      
      console.log(`🔄 Video ${videoId} status: ${status.status}`);
      
      if (status.status === 'completed') {
        console.log(`✅ Video completed: ${status.videoUrl}`);
        return status;
      }
      
      if (status.status === 'failed') {
        throw new Error(`Video generation failed: ${status.error?.message || 'Unknown error'}`);
      }
      
      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }
    
    throw new Error('Video generation timeout - exceeded maximum wait time');
  }

  /**
   * Generate video HTML for email template
   * @param {string} videoUrl - HeyGen video URL
   * @param {string} thumbnailUrl - Video thumbnail URL
   * @param {object} customerData - Customer data for personalization
   * @returns {string} HTML for email template
   */
  generateVideoEmailHTML(videoUrl, thumbnailUrl, customerData) {
    return `
      <!-- Personalized Founder Video Section -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 20px auto; max-width: 600px;">
        <tr>
          <td style="text-align: center; padding: 20px;">
            
            <!-- Video Title -->
            <h2 style="color: #253C78; font-family: Arial, sans-serif; font-size: 24px; margin-bottom: 15px;">
              🎬 A Personal Message from Our Founder
            </h2>
            
            <!-- Video Container -->
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto; max-width: 500px;">
              <tr>
                <td style="text-align: center; padding: 0;">
                  
                  <!-- Video Link -->
                  <a href="${videoUrl}" target="_blank" style="text-decoration: none; display: block;">
                    
                    <!-- Video Thumbnail with Play Button -->
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-radius: 12px; overflow: hidden; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15); border: 3px solid #253C78; position: relative;">
                      <tr>
                        <td style="padding: 0; text-align: center; position: relative;">
                          
                          <!-- Thumbnail Image -->
                          <img src="${thumbnailUrl || 'https://heyzack-resources.s3.eu-west-3.amazonaws.com/Screenshot+2025-07-14+at+4.20.29%E2%80%AFPM.png'}" 
                               alt="▶️ Click to watch Gary's personal message for ${customerData.customerName || 'you'}" 
                               width="500" height="280" 
                               style="display: block; width: 100%; max-width: 500px; height: auto; border: 0;">
                          
                        </td>
                      </tr>
                    </table>
                    
                  </a>
                  
                  <!-- Video Description -->
                  <p style="color: #666; font-family: Arial, sans-serif; font-size: 16px; margin-top: 15px; line-height: 1.5;">
                    Gary has recorded a personal message just for you, ${customerData.customerName || 'valued customer'}. 
                    Click above to watch and learn about your next steps with HeyZack.
                  </p>
                  
                  <!-- Call to Action Button -->
                  <table cellpadding="0" cellspacing="0" border="0" style="margin: 20px auto;">
                    <tr>
                      <td style="background-color: #DA3987; border-radius: 25px; padding: 12px 30px;">
                        <a href="${videoUrl}" target="_blank" style="color: white; text-decoration: none; font-family: Arial, sans-serif; font-size: 16px; font-weight: bold;">
                          ▶️ Watch Personal Message
                        </a>
                      </td>
                    </tr>
                  </table>
                  
                </td>
              </tr>
            </table>
            
          </td>
        </tr>
      </table>
    `;
  }

  /**
   * Get cached video information
   * @param {string} cacheKey - Cache key for the video
   * @returns {object|null} Cached video data
   */
  getCachedVideo(cacheKey) {
    return this.videoCache.get(cacheKey) || null;
  }

  /**
   * Clear old cached videos (older than 24 hours)
   */
  clearOldCache() {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    for (const [key, value] of this.videoCache.entries()) {
      if (value.createdAt < oneDayAgo) {
        this.videoCache.delete(key);
      }
    }
  }
}

module.exports = HeyGenVideoService;
