/**
 * Dynamic image generation for real-time email content
 * This creates images that update each time the email is opened
 */
const fs = require('fs');
const path = require('path');

/**
 * Generate dynamic countdown image URL
 * @param {string} targetDate - Target date for countdown
 * @param {string} emailId - Unique email identifier
 * @param {object} options - Image generation options
 * @returns {string} - Dynamic image URL
 */
function generateDynamicCountdownUrl(targetDate, emailId, options = {}) {
  const defaults = {
    width: 400,
    height: 100,
    style: 'urgent',
    format: 'png'
  };
  
  const config = { ...defaults, ...options };
  
  // Create dynamic URL that generates image on each request
  const baseUrl = process.env.DYNAMIC_IMAGE_BASE_URL || 'https://your-server.com';
  const params = new URLSearchParams({
    target: targetDate,
    email_id: emailId,
    width: config.width,
    height: config.height,
    style: config.style,
    format: config.format,
    t: Date.now() // Cache buster
  });
  
  return `${baseUrl}/api/dynamic-countdown?${params.toString()}`;
}

/**
 * Generate dynamic animated GIF URL
 * @param {string} targetDate - Target date for countdown
 * @param {string} emailId - Unique email identifier
 * @returns {string} - Dynamic GIF URL
 */
function generateDynamicGifUrl(targetDate, emailId) {
  const baseUrl = process.env.DYNAMIC_IMAGE_BASE_URL || 'https://your-server.com';
  const params = new URLSearchParams({
    target: targetDate,
    email_id: emailId,
    format: 'gif',
    animation: 'pulse',
    t: Date.now()
  });
  
  return `${baseUrl}/api/animated-countdown?${params.toString()}`;
}

/**
 * Generate dynamic video URL for email
 * @param {string} targetDate - Target date for countdown
 * @param {string} emailId - Unique email identifier
 * @returns {string} - Dynamic video URL
 */
function generateDynamicVideoUrl(targetDate, emailId) {
  const baseUrl = process.env.DYNAMIC_IMAGE_BASE_URL || 'https://your-server.com';
  const params = new URLSearchParams({
    target: targetDate,
    email_id: emailId,
    format: 'mp4',
    duration: 10, // 10 second loop
    t: Date.now()
  });
  
  return `${baseUrl}/api/countdown-video?${params.toString()}`;
}

/**
 * Create HTML for dynamic countdown using various methods
 * @param {string} targetDate - Target date for countdown
 * @param {string} emailId - Unique email identifier
 * @param {string} method - 'image', 'gif', 'video', or 'all'
 * @returns {string} - HTML content
 */
function createDynamicCountdownHtml(targetDate, emailId, method = 'image') {
  const imageUrl = generateDynamicCountdownUrl(targetDate, emailId);
  const gifUrl = generateDynamicGifUrl(targetDate, emailId);
  const videoUrl = generateDynamicVideoUrl(targetDate, emailId);
  
  switch (method) {
    case 'image':
      return `
        <img src="${imageUrl}" 
             alt="Dynamic countdown timer" 
             width="400" height="100" 
             style="display: block; margin: 0 auto;">
      `;
      
    case 'gif':
      return `
        <img src="${gifUrl}" 
             alt="Animated countdown timer" 
             width="400" height="100" 
             style="display: block; margin: 0 auto;">
      `;
      
    case 'video':
      return `
        <video width="400" height="100" autoplay muted loop playsinline 
               style="display: block; margin: 0 auto;">
          <source src="${videoUrl}" type="video/mp4">
          <img src="${imageUrl}" 
               alt="Countdown timer fallback" 
               width="400" height="100">
        </video>
      `;
      
    case 'all':
      return `
        <!-- Progressive enhancement: Video -> GIF -> Static Image -->
        <video width="400" height="100" autoplay muted loop playsinline 
               style="display: block; margin: 0 auto;"
               poster="${imageUrl}">
          <source src="${videoUrl}" type="video/mp4">
          <img src="${gifUrl}" 
               alt="Dynamic countdown timer" 
               width="400" height="100"
               style="display: block; margin: 0 auto;">
        </video>
      `;
      
    default:
      return createDynamicCountdownHtml(targetDate, emailId, 'image');
  }
}

/**
 * Server-side API endpoint simulation for dynamic image generation
 * This would be implemented as an actual API endpoint
 */
function simulateApiEndpoint() {
  return `
    // Express.js API endpoint example:
    app.get('/api/dynamic-countdown', (req, res) => {
      const { target, email_id, width = 400, height = 100, style = 'urgent' } = req.query;
      
      // Calculate current countdown
      const targetDate = new Date(target);
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      // Generate image with current countdown
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');
      
      // Draw countdown with current values
      ctx.fillStyle = '#ff6b6b';
      ctx.fillRect(0, 0, width, height);
      
      ctx.fillStyle = 'white';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(\`\${hours}h \${minutes}m\`, width/2, height/2 + 8);
      
      // Return image
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      canvas.pngStream().pipe(res);
    });
    
    app.get('/api/animated-countdown', (req, res) => {
      // Generate animated GIF with current countdown
      // Use libraries like 'gifencoder' or 'canvas-gif'
    });
    
    app.get('/api/countdown-video', (req, res) => {
      // Generate MP4 video with countdown animation
      // Use libraries like 'ffmpeg' or 'canvas-video'
    });
  `;
}

/**
 * Real-world examples of companies using this technique
 */
function getRealWorldExamples() {
  return {
    examples: [
      {
        company: "Booking.com",
        technique: "Dynamic pricing images",
        description: "Shows current hotel prices that update when email is opened"
      },
      {
        company: "Expedia",
        technique: "Live countdown timers",
        description: "Flight deal countdowns that show real remaining time"
      },
      {
        company: "Amazon",
        technique: "Dynamic product recommendations",
        description: "Product images and prices that update based on current inventory"
      },
      {
        company: "Uber",
        technique: "Live maps",
        description: "Dynamic map images showing current driver locations"
      }
    ],
    
    howItWorks: [
      "1. Email contains image URL with parameters (target date, user ID)",
      "2. When user opens email, image request hits server",
      "3. Server calculates current values (countdown, prices, etc.)",
      "4. Server generates image with current data",
      "5. User sees 'live' content that updates on each email open"
    ]
  };
}

module.exports = {
  generateDynamicCountdownUrl,
  generateDynamicGifUrl,
  generateDynamicVideoUrl,
  createDynamicCountdownHtml,
  simulateApiEndpoint,
  getRealWorldExamples
};
