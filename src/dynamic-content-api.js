/**
 * Dynamic Content API for Real-Time Email Updates
 * This creates the server endpoints that generate dynamic images/videos
 */
const express = require('express');
const { createCanvas } = require('canvas');
const GIFEncoder = require('gifencoder');

/**
 * Create Express routes for dynamic content generation
 * @param {object} app - Express app instance
 */
function setupDynamicContentRoutes(app) {
  
  // Dynamic countdown image endpoint
  app.get('/api/countdown-image', (req, res) => {
    try {
      const { target, email_id, width = 400, height = 120, style = 'urgent', t } = req.query;
      
      // Calculate current countdown
      const targetDate = new Date(target);
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      
      if (diff <= 0) {
        return generateExpiredImage(res, width, height);
      }
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      // Generate image with current countdown
      const canvas = createCanvas(parseInt(width), parseInt(height));
      const ctx = canvas.getContext('2d');
      
      // Background gradient
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, '#ff6b6b');
      gradient.addColorStop(1, '#ee5a24');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      
      // Border
      ctx.strokeStyle = '#c0392b';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, width, height);
      
      // Text
      ctx.fillStyle = 'white';
      ctx.font = 'bold 28px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      let timeText;
      if (days > 0) {
        timeText = `${days}d ${hours}h ${minutes}m`;
      } else if (hours > 0) {
        timeText = `${hours}h ${minutes}m`;
      } else {
        timeText = `${minutes}m`;
      }
      
      ctx.fillText(timeText, width/2, height/2 - 10);
      
      // Subtitle
      ctx.font = 'bold 14px Arial';
      ctx.fillText('REMAINING', width/2, height/2 + 20);
      
      // Set headers for no caching
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      
      // Send image
      canvas.pngStream().pipe(res);
      
    } catch (error) {
      console.error('Error generating countdown image:', error);
      res.status(500).send('Error generating image');
    }
  });
  
  // Animated GIF countdown endpoint
  app.get('/api/animated-countdown.gif', (req, res) => {
    try {
      const { target, email_id, animation = 'pulse' } = req.query;
      const width = 400;
      const height = 120;
      
      // Calculate countdown
      const targetDate = new Date(target);
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      
      if (diff <= 0) {
        return generateExpiredGif(res, width, height);
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      // Create animated GIF
      const encoder = new GIFEncoder(width, height);
      encoder.createReadStream().pipe(res);
      encoder.start();
      encoder.setRepeat(0); // Loop forever
      encoder.setDelay(500); // 500ms between frames
      encoder.setQuality(10);
      
      // Generate frames
      for (let frame = 0; frame < 4; frame++) {
        const canvas = createCanvas(width, height);
        const ctx = canvas.getContext('2d');
        
        // Pulsing effect
        const opacity = 0.7 + (Math.sin(frame * Math.PI / 2) * 0.3);
        
        // Background
        ctx.fillStyle = `rgba(255, 107, 107, ${opacity})`;
        ctx.fillRect(0, 0, width, height);
        
        // Text
        ctx.fillStyle = 'white';
        ctx.font = 'bold 28px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${hours}h ${minutes}m`, width/2, height/2);
        
        encoder.addFrame(ctx);
      }
      
      encoder.finish();
      
      res.setHeader('Content-Type', 'image/gif');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      
    } catch (error) {
      console.error('Error generating animated GIF:', error);
      res.status(500).send('Error generating GIF');
    }
  });
  
  // Video countdown endpoint (simplified - would need ffmpeg for real implementation)
  app.get('/api/countdown-video', (req, res) => {
    try {
      // For now, redirect to animated GIF as fallback
      // In production, you'd generate an actual MP4 video
      const { target, email_id } = req.query;
      res.redirect(`/api/animated-countdown.gif?target=${target}&email_id=${email_id}`);
      
    } catch (error) {
      console.error('Error generating video:', error);
      res.status(500).send('Error generating video');
    }
  });
}

/**
 * Generate expired countdown image
 */
function generateExpiredImage(res, width, height) {
  const canvas = createCanvas(parseInt(width), parseInt(height));
  const ctx = canvas.getContext('2d');
  
  // Gray background for expired
  ctx.fillStyle = '#95a5a6';
  ctx.fillRect(0, 0, width, height);
  
  ctx.fillStyle = 'white';
  ctx.font = 'bold 24px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OFFER EXPIRED', width/2, height/2);
  
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  
  canvas.pngStream().pipe(res);
}

/**
 * Generate expired countdown GIF
 */
function generateExpiredGif(res, width, height) {
  // Similar to generateExpiredImage but for GIF format
  generateExpiredImage(res, width, height);
}

/**
 * Enhanced template renderer with dynamic content support
 */
function enhanceTemplateWithDynamicContent(htmlContent, params) {
  const baseUrl = process.env.DYNAMIC_CONTENT_BASE_URL || 'https://your-server.com';
  const emailId = params.email_id || generateEmailId();
  const timestamp = Date.now();
  
  // Replace dynamic content placeholders
  let enhancedHtml = htmlContent;
  
  // Replace countdown target
  enhancedHtml = enhancedHtml.replace(/{{countdownTarget}}/g, params.countdownTarget || '');
  
  // Replace email ID
  enhancedHtml = enhancedHtml.replace(/{{email_id}}/g, emailId);
  
  // Replace timestamp for cache busting
  enhancedHtml = enhancedHtml.replace(/{{timestamp}}/g, timestamp);
  
  // Replace base URL
  enhancedHtml = enhancedHtml.replace(/https:\/\/your-server\.com/g, baseUrl);
  
  return enhancedHtml;
}

/**
 * Generate unique email ID for tracking
 */
function generateEmailId() {
  return 'email_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Example usage in your email sending
 */
function exampleUsage() {
  return `
    // In your email sending code:
    const params = {
      customerName: 'John Doe',
      countdownTarget: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
      email_id: generateEmailId()
    };
    
    // Process template with dynamic content
    let htmlContent = fs.readFileSync('./templates/customer-reminder-email.html', 'utf8');
    htmlContent = enhanceTemplateWithDynamicContent(htmlContent, params);
    
    // Send email - now contains dynamic image URLs that update on each open!
    await emailSender.sendEmailWithHtmlFile({
      to: [{ email: 'customer@example.com', name: 'John Doe' }],
      subject: 'Your Dynamic Countdown Offer',
      htmlContent: htmlContent, // Use processed HTML instead of file
      params: params,
      preprocessJs: true
    });
  `;
}

module.exports = {
  setupDynamicContentRoutes,
  enhanceTemplateWithDynamicContent,
  generateEmailId,
  exampleUsage
};
