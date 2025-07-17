/**
 * Video Email Handler - Optimized for email client compatibility
 * Handles video elements in email templates with proper fallbacks
 */
const fs = require('fs');
const path = require('path');
const express = require('express');

/**
 * Setup video serving routes for email templates
 * @param {object} app - Express app instance
 */
function setupVideoRoutes(app) {
  
  // Serve the founder intro video
  app.get('/videos/founder-intro.mp4', (req, res) => {
    const videoPath = path.join(__dirname, '../First Try.mp4');
    
    if (!fs.existsSync(videoPath)) {
      return res.status(404).send('Video not found');
    }
    
    const stat = fs.statSync(videoPath);
    const fileSize = stat.size;
    const range = req.headers.range;
    
    if (range) {
      // Support video streaming for better email client compatibility
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(videoPath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'video/mp4',
      };
      res.writeHead(206, head);
      file.pipe(res);
    } else {
      const head = {
        'Content-Length': fileSize,
        'Content-Type': 'video/mp4',
      };
      res.writeHead(200, head);
      fs.createReadStream(videoPath).pipe(res);
    }
  });
  
  // Serve video thumbnail/poster image
  app.get('/videos/founder-intro-thumbnail.jpg', (req, res) => {
    // For now, serve a placeholder. In production, generate from video
    res.redirect('https://via.placeholder.com/500x280/DA3987/FFFFFF?text=Founder+Video');
  });
}

/**
 * Create video-optimized email template
 * @param {string} videoUrl - URL to the video file
 * @param {string} thumbnailUrl - URL to the video thumbnail
 * @param {string} fallbackUrl - URL to redirect if video doesn't work
 * @returns {string} - HTML for video element with fallbacks
 */
function createVideoEmailElement(videoUrl, thumbnailUrl, fallbackUrl) {
  return `
    <!-- Progressive Video Enhancement for Email -->
    <div style="text-align: center; margin: 30px 0;">
      
      <!-- Method 1: HTML5 Video (Works in Apple Mail, some others) -->
      <video width="500" height="280" controls preload="metadata" 
             style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);"
             poster="${thumbnailUrl}">
        <source src="${videoUrl}" type="video/mp4">
        
        <!-- Method 2: Fallback - Clickable Thumbnail -->
        <a href="${fallbackUrl}" target="_blank" style="text-decoration: none;">
          <img src="${thumbnailUrl}" 
               alt="Click to watch founder introduction video" 
               width="500" height="280" 
               style="max-width: 100%; border-radius: 8px; border: 2px solid #DA3987; display: block;">
          
          <!-- Play Button Overlay -->
          <div style="position: relative; top: -150px; left: 50%; transform: translateX(-50%); 
                      width: 80px; height: 80px; background-color: rgba(218, 57, 135, 0.9); 
                      border-radius: 50%; display: inline-flex; align-items: center; 
                      justify-content: center; margin-bottom: -80px;">
            <div style="width: 0; height: 0; border-left: 25px solid white; 
                        border-top: 15px solid transparent; border-bottom: 15px solid transparent; 
                        margin-left: 5px;"></div>
          </div>
        </a>
      </video>
      
      <p style="margin-top: 15px; font-size: 14px; color: #666; font-style: italic;">
        Personal message from our founder about the future of smart homes
      </p>
      
      <!-- Alternative link for email clients that block everything -->
      <p style="font-size: 14px; margin-top: 10px;">
        <a href="${fallbackUrl}" target="_blank" style="color: #DA3987; font-weight: 500;">
          → Can't see the video? Click here to watch on our website
        </a>
      </p>
    </div>
  `;
}

/**
 * Email client compatibility matrix for video elements
 */
function getVideoCompatibilityInfo() {
  return {
    support: {
      'Apple Mail (macOS)': { video: true, autoplay: true, controls: true, rating: 'excellent' },
      'Apple Mail (iOS)': { video: true, autoplay: false, controls: true, rating: 'good' },
      'Gmail (Web)': { video: false, poster: true, controls: false, rating: 'fallback' },
      'Gmail (Mobile)': { video: false, poster: true, controls: false, rating: 'fallback' },
      'Outlook (Windows)': { video: false, poster: false, controls: false, rating: 'image-only' },
      'Outlook (Web)': { video: false, poster: true, controls: false, rating: 'fallback' },
      'Yahoo Mail': { video: false, poster: true, controls: false, rating: 'fallback' },
      'Thunderbird': { video: true, autoplay: false, controls: true, rating: 'good' }
    },
    
    bestPractices: [
      'Always include poster image for video elements',
      'Provide clickable fallback image that links to web version',
      'Keep video files under 10MB for better compatibility',
      'Use MP4 format with H.264 codec for widest support',
      'Include alternative text and descriptions',
      'Test across multiple email clients',
      'Consider animated GIF preview as additional fallback'
    ],
    
    implementation: {
      primary: 'HTML5 video element with controls',
      fallback1: 'Clickable poster image linking to web video',
      fallback2: 'Text link to web video page',
      fallback3: 'Animated GIF preview (optional)'
    }
  };
}

/**
 * Process video template with actual URLs
 * @param {string} templatePath - Path to HTML template
 * @param {object} videoConfig - Video configuration
 * @returns {string} - Processed HTML
 */
function processVideoTemplate(templatePath, videoConfig) {
  const defaults = {
    videoUrl: 'https://your-server.com/videos/founder-intro.mp4',
    thumbnailUrl: 'https://your-server.com/videos/founder-intro-thumbnail.jpg',
    fallbackUrl: 'https://www.heyzack.com/founder-video',
    title: 'Founder Introduction',
    description: 'Meet the founder and learn about Heyzack\'s mission'
  };
  
  const config = { ...defaults, ...videoConfig };
  
  let htmlContent = fs.readFileSync(templatePath, 'utf8');
  
  // Replace video URLs
  htmlContent = htmlContent.replace(/https:\/\/your-server\.com\/videos\/founder-intro\.mp4/g, config.videoUrl);
  htmlContent = htmlContent.replace(/https:\/\/your-server\.com\/founder-video-thumbnail\.jpg/g, config.thumbnailUrl);
  htmlContent = htmlContent.replace(/https:\/\/www\.heyzack\.com\/founder-video/g, config.fallbackUrl);
  
  return htmlContent;
}

/**
 * Example usage for sending video email
 */
function getVideoEmailExample() {
  return `
    // Example: Send founder intro video email
    const videoConfig = {
      videoUrl: 'https://your-domain.com/videos/founder-intro.mp4',
      thumbnailUrl: 'https://your-domain.com/images/founder-thumbnail.jpg',
      fallbackUrl: 'https://www.heyzack.com/founder-video',
      title: 'Meet Our Founder',
      description: 'Personal message about Heyzack\'s mission'
    };
    
    // Process template with video URLs
    const htmlContent = processVideoTemplate('./templates/video-founder-intro.html', videoConfig);
    
    // Send email
    await emailSender.sendEmailWithHtmlFile({
      to: [{ email: 'customer@example.com', name: 'Customer Name' }],
      subject: '🎬 Meet the Founder - The Story Behind Heyzack',
      htmlContent: htmlContent,
      params: {
        customerName: 'Customer Name'
      },
      preprocessJs: true
    });
  `;
}

module.exports = {
  setupVideoRoutes,
  createVideoEmailElement,
  getVideoCompatibilityInfo,
  processVideoTemplate,
  getVideoEmailExample
};
