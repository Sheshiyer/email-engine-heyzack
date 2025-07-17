/**
 * Email image optimization for proper sizing and email client compatibility
 */
const cheerio = require('cheerio');
const logger = require('./logger');

/**
 * Optimize images for email client compatibility
 * @param {string} htmlContent - HTML content
 * @returns {string} - HTML with optimized images
 */
function optimizeImagesForEmail(htmlContent) {
  try {
    logger.debug('Starting image optimization for email');
    
    const $ = cheerio.load(htmlContent, {
      decodeEntities: false,
      lowerCaseAttributeNames: false
    });

    // Optimize different types of images
    optimizeSocialMediaIcons($);
    optimizeLogoImages($);
    optimizeContentImages($);
    addImageFallbacks($);
    
    const result = $.html();
    logger.debug('Image optimization completed successfully');
    
    return result;
    
  } catch (error) {
    logger.error('Error during image optimization', error);
    return htmlContent; // Return original on error
  }
}

/**
 * Optimize social media icons for consistent sizing
 * @param {object} $ - Cheerio instance
 */
function optimizeSocialMediaIcons($) {
  $('.social-icon img, .social-icons img').each((index, element) => {
    const $img = $(element);
    const $parent = $img.parent();
    
    // Set explicit dimensions for social icons
    $img.attr('width', '24');
    $img.attr('height', '24');
    $img.attr('border', '0');
    
    // Add email-safe inline styles
    const style = [
      'width: 24px',
      'height: 24px', 
      'display: block',
      'border: 0',
      'outline: none',
      'text-decoration: none'
    ].join('; ');
    
    $img.attr('style', style);
    
    // Optimize parent container
    if ($parent.hasClass('social-icon')) {
      const parentStyle = [
        'display: inline-block',
        'width: 34px',
        'height: 34px',
        'padding: 5px',
        'border-radius: 17px',
        'background-color: #f5f5f5',
        'text-align: center',
        'vertical-align: middle'
      ].join('; ');
      
      $parent.attr('style', parentStyle);
    }
    
    // Add alt text if missing
    if (!$img.attr('alt')) {
      const src = $img.attr('src') || '';
      const altText = getSocialIconAltText(src);
      $img.attr('alt', altText);
    }
  });
}

/**
 * Optimize logo images
 * @param {object} $ - Cheerio instance
 */
function optimizeLogoImages($) {
  $('.logo img, .header img').each((index, element) => {
    const $img = $(element);
    
    // Set reasonable logo dimensions
    $img.attr('width', '180');
    $img.attr('height', 'auto');
    $img.attr('border', '0');
    
    // Add email-safe inline styles
    const style = [
      'max-width: 180px',
      'height: auto',
      'display: block',
      'margin: 0 auto',
      'border: 0',
      'outline: none'
    ].join('; ');
    
    $img.attr('style', style);
    
    // Ensure alt text exists
    if (!$img.attr('alt')) {
      $img.attr('alt', 'Heyzack Logo');
    }
  });
}

/**
 * Optimize general content images
 * @param {object} $ - Cheerio instance
 */
function optimizeContentImages($) {
  $('img').not('.social-icon img, .social-icons img, .logo img, .header img').each((index, element) => {
    const $img = $(element);
    
    // Add border="0" to prevent unwanted borders
    $img.attr('border', '0');
    
    // Ensure display block for better email client support
    const existingStyle = $img.attr('style') || '';
    if (!existingStyle.includes('display')) {
      const newStyle = existingStyle ? `${existingStyle}; display: block;` : 'display: block;';
      $img.attr('style', newStyle);
    }
    
    // Add outline: none to prevent focus outlines
    const style = $img.attr('style') || '';
    if (!style.includes('outline')) {
      $img.attr('style', `${style}; outline: none;`);
    }
  });
}

/**
 * Add image fallbacks and accessibility improvements
 * @param {object} $ - Cheerio instance
 */
function addImageFallbacks($) {
  $('img').each((index, element) => {
    const $img = $(element);
    
    // Ensure all images have alt text
    if (!$img.attr('alt')) {
      $img.attr('alt', 'Image');
    }
    
    // Add role for accessibility
    $img.attr('role', 'img');
    
    // For images that might not load, add background color fallback
    const $parent = $img.parent();
    if ($parent.hasClass('social-icon')) {
      const parentStyle = $parent.attr('style') || '';
      if (!parentStyle.includes('background-color')) {
        $parent.attr('style', `${parentStyle}; background-color: #f5f5f5;`);
      }
    }
  });
}

/**
 * Get appropriate alt text for social media icons
 * @param {string} src - Image source URL
 * @returns {string} - Alt text
 */
function getSocialIconAltText(src) {
  const socialPlatforms = {
    'linkedin': 'LinkedIn',
    'twitter': 'Twitter', 
    'instagram': 'Instagram',
    'facebook': 'Facebook',
    'youtube': 'YouTube',
    'tiktok': 'TikTok'
  };
  
  const srcLower = src.toLowerCase();
  
  for (const [platform, name] of Object.entries(socialPlatforms)) {
    if (srcLower.includes(platform)) {
      return `${name} Icon`;
    }
  }
  
  return 'Social Media Icon';
}

/**
 * Convert image containers to table-based layout for better email support
 * @param {string} htmlContent - HTML content
 * @returns {string} - HTML with table-based image layouts
 */
function convertImageLayoutsToTables(htmlContent) {
  try {
    const $ = cheerio.load(htmlContent, {
      decodeEntities: false,
      lowerCaseAttributeNames: false
    });

    // Convert social icons container to table
    $('.social-icons').each((index, element) => {
      const $container = $(element);
      const $icons = $container.find('.social-icon');
      
      if ($icons.length > 0) {
        // Create table structure
        const tableHtml = createSocialIconsTable($, $icons);
        $container.replaceWith(tableHtml);
      }
    });
    
    return $.html();
    
  } catch (error) {
    logger.error('Error converting image layouts to tables', error);
    return htmlContent;
  }
}

/**
 * Create table-based layout for social icons
 * @param {object} $ - Cheerio instance
 * @param {object} $icons - Social icon elements
 * @returns {string} - Table HTML
 */
function createSocialIconsTable($, $icons) {
  const iconCells = [];
  
  $icons.each((index, icon) => {
    const $icon = $(icon);
    const $img = $icon.find('img');
    const href = $icon.attr('href') || '#';
    const imgSrc = $img.attr('src') || '';
    const imgAlt = $img.attr('alt') || 'Social Icon';
    
    const cellHtml = `
      <td style="padding: 0 7px; text-align: center;">
        <a href="${href}" style="text-decoration: none;">
          <table cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
            <tr>
              <td style="width: 34px; height: 34px; background-color: #f5f5f5; border-radius: 17px; text-align: center; vertical-align: middle; padding: 5px;">
                <img src="${imgSrc}" alt="${imgAlt}" width="24" height="24" border="0" style="display: block; width: 24px; height: 24px; border: 0; outline: none;">
              </td>
            </tr>
          </table>
        </a>
      </td>
    `;
    
    iconCells.push(cellHtml);
  });
  
  return `
    <table cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; margin: 0 auto;">
      <tr>
        ${iconCells.join('')}
      </tr>
    </table>
  `;
}

/**
 * Optimize images with specific dimensions for different contexts
 * @param {string} htmlContent - HTML content
 * @param {object} options - Optimization options
 * @returns {string} - Optimized HTML
 */
function optimizeWithDimensions(htmlContent, options = {}) {
  const defaults = {
    logoMaxWidth: 180,
    socialIconSize: 24,
    contentImageMaxWidth: 600
  };
  
  const config = { ...defaults, ...options };
  
  try {
    const $ = cheerio.load(htmlContent, {
      decodeEntities: false,
      lowerCaseAttributeNames: false
    });

    // Apply dimension-specific optimizations
    $('.logo img').attr('width', config.logoMaxWidth).attr('height', 'auto');
    $('.social-icon img, .social-icons img').attr('width', config.socialIconSize).attr('height', config.socialIconSize);
    
    $('img').not('.logo img, .social-icon img, .social-icons img').each((index, element) => {
      const $img = $(element);
      if (!$img.attr('width')) {
        $img.attr('style', `${$img.attr('style') || ''}; max-width: ${config.contentImageMaxWidth}px;`);
      }
    });
    
    return $.html();
    
  } catch (error) {
    logger.error('Error optimizing with dimensions', error);
    return htmlContent;
  }
}

module.exports = {
  optimizeImagesForEmail,
  convertImageLayoutsToTables,
  optimizeWithDimensions,
  getSocialIconAltText
};
