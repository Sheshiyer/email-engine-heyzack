/**
 * Template rendering and JavaScript preprocessing for email templates
 */
const cheerio = require('cheerio');
const logger = require('./logger');
const htmlValidator = require('./html-validator');
const emailCssInliner = require('./email-css-inliner');
const emailImageOptimizer = require('./email-image-optimizer');
const emailTableConverter = require('./email-table-converter');

/**
 * Preprocess HTML template by handling JavaScript elements server-side
 * @param {string} htmlContent - Raw HTML content
 * @param {object} params - Parameters for template personalization
 * @param {object} options - Processing options
 * @returns {string} - Processed HTML content
 */
function preprocessTemplate(htmlContent, params = {}, options = {}) {
  try {
    logger.debug('Starting template preprocessing', { paramsKeys: Object.keys(params) });

    // Default options
    const defaultOptions = {
      emailOptimization: true,
      inlineStyles: true,
      optimizeImages: true,
      convertToTables: false // Will be handled in separate function
    };

    const config = { ...defaultOptions, ...options };

    // First, validate and clean the HTML
    const validationResult = htmlValidator.validateAndCleanHtml(htmlContent);

    if (!validationResult.isValid) {
      logger.error('HTML validation failed', { errors: validationResult.errors });
      // Try to fix orphaned tags as a fallback
      htmlContent = htmlValidator.fixOrphanedTags(htmlContent);
    } else if (validationResult.warnings.length > 0) {
      logger.info('HTML validation warnings', { warnings: validationResult.warnings });
    }

    // Use cleaned HTML for processing
    let workingHtml = validationResult.cleanedHtml;

    // Load HTML with cheerio with proper options for email templates
    const $ = cheerio.load(workingHtml, {
      decodeEntities: false,
      lowerCaseAttributeNames: false,
      withStartIndices: false,
      withEndIndices: false,
      xmlMode: false,
      recognizeSelfClosing: true
    });

    // Process countdown timers
    processCountdownTimers($, params);

    // Process dynamic content placeholders
    processDynamicContent($, params);

    // Process conditional content
    processConditionalContent($, params);

    // Remove script tags (they won't execute in email clients)
    removeScriptTags($);

    // Process template variables
    processTemplateVariables($, params);

    let processedHtml = $.html();

    // Fix Cheerio's HTML output issues
    processedHtml = fixCheerioOutput(processedHtml);

    // Apply email-specific optimizations
    if (config.emailOptimization) {
      processedHtml = applyEmailOptimizations(processedHtml, config);
    }

    // Final validation check
    if (!htmlValidator.isValidHtml(processedHtml)) {
      logger.error('Final HTML validation failed, returning cleaned HTML');
      return validationResult.cleanedHtml;
    }

    logger.debug('Template preprocessing completed');

    return processedHtml;
  } catch (error) {
    logger.error('Error preprocessing template', error);
    // Try to fix orphaned tags as a fallback
    const fixedHtml = htmlValidator.fixOrphanedTags(htmlContent);
    return fixedHtml || htmlContent;
  }
}

/**
 * Process countdown timer elements
 * @param {object} $ - Cheerio instance
 * @param {object} params - Template parameters
 */
function processCountdownTimers($, params) {
  // Process data-countdown attributes
  $('[data-countdown]').each(function() {
    const element = $(this);
    const targetDate = element.attr('data-countdown') || params.countdownTarget;

    if (targetDate) {
      const timeRemaining = calculateTimeRemaining(targetDate);

      // Replace countdown with static time display
      if (timeRemaining.expired) {
        element.html('<span class="expired">Offer Expired</span>');
      } else {
        const timeDisplay = formatTimeRemaining(timeRemaining);
        element.html(timeDisplay);
      }
    }

    // Remove data attributes
    element.removeAttr('data-countdown');
  });

  // Process countdown elements by ID (for templates with specific structure)
  if (params.countdownTarget) {
    const timeRemaining = calculateTimeRemaining(params.countdownTarget);

    if (!timeRemaining.expired) {
      // Update hours element
      const hoursElement = $('#hours');
      if (hoursElement.length) {
        hoursElement.text(timeRemaining.hours.toString().padStart(2, '0'));
      }

      // Update minutes element
      const minutesElement = $('#minutes');
      if (minutesElement.length) {
        minutesElement.text(timeRemaining.minutes.toString().padStart(2, '0'));
      }

      // Update seconds element (set to random value since it's static)
      const secondsElement = $('#seconds');
      if (secondsElement.length) {
        const randomSeconds = Math.floor(Math.random() * 60);
        secondsElement.text(randomSeconds.toString().padStart(2, '0'));
      }

      // Update hours text
      const hoursTextElement = $('#hours-text');
      if (hoursTextElement.length) {
        const hoursText = timeRemaining.hours === 1 ? '1 hour' : `${timeRemaining.hours} hours`;
        hoursTextElement.text(hoursText);
      }
    } else {
      // Handle expired countdown
      $('#hours, #minutes, #seconds').text('00');
      $('#hours-text').text('0 hours');
    }
  }
}

/**
 * Process dynamic content placeholders
 * @param {object} $ - Cheerio instance
 * @param {object} params - Template parameters
 */
function processDynamicContent($, params) {
  $('[data-dynamic]').each(function() {
    const element = $(this);
    const dynamicType = element.attr('data-dynamic');
    
    switch (dynamicType) {
      case 'current-date':
        element.text(new Date().toLocaleDateString());
        break;
      case 'current-year':
        element.text(new Date().getFullYear());
        break;
      case 'random-discount':
        const discount = params.discountAmount || generateRandomDiscount();
        element.text(discount);
        break;
      default:
        // Try to find value in params
        if (params[dynamicType]) {
          element.text(params[dynamicType]);
        }
    }
    
    element.removeAttr('data-dynamic');
  });
}

/**
 * Process conditional content based on parameters
 * @param {object} $ - Cheerio instance
 * @param {object} params - Template parameters
 */
function processConditionalContent($, params) {
  $('[data-if]').each(function() {
    const element = $(this);
    const condition = element.attr('data-if');
    
    // Simple condition evaluation
    const shouldShow = evaluateCondition(condition, params);
    
    if (!shouldShow) {
      element.remove();
    } else {
      element.removeAttr('data-if');
    }
  });
}

/**
 * Remove script tags that won't execute in email clients
 * @param {object} $ - Cheerio instance
 */
function removeScriptTags($) {
  $('script').remove();
  
  // Also remove event handlers
  $('*').each(function() {
    const element = $(this);
    const attributes = element.get(0).attribs || {};
    
    Object.keys(attributes).forEach(attr => {
      if (attr.startsWith('on')) {
        element.removeAttr(attr);
      }
    });
  });
}

/**
 * Process template variables in format {{variableName}}
 * @param {object} $ - Cheerio instance
 * @param {object} params - Template parameters
 */
function processTemplateVariables($, params) {
  const html = $.html();
  let processedHtml = html;
  
  // Replace template variables
  Object.keys(params).forEach(key => {
    const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
    processedHtml = processedHtml.replace(regex, params[key] || '');
  });
  
  // Replace any remaining unreplaced variables with empty string
  processedHtml = processedHtml.replace(/{{[^}]+}}/g, '');
  
  // Reload the processed HTML
  const newDoc = cheerio.load(processedHtml);
  $.root().html(newDoc.html());
}

/**
 * Calculate time remaining until target date
 * @param {string} targetDate - Target date string
 * @returns {object} - Time remaining object
 */
function calculateTimeRemaining(targetDate) {
  const target = new Date(targetDate);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  
  if (diff <= 0) {
    return { expired: true };
  }
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  return { days, hours, minutes, expired: false };
}

/**
 * Format time remaining for display
 * @param {object} timeRemaining - Time remaining object
 * @returns {string} - Formatted time string
 */
function formatTimeRemaining(timeRemaining) {
  const { days, hours, minutes } = timeRemaining;
  
  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
}

/**
 * Generate random discount percentage
 * @returns {string} - Discount percentage
 */
function generateRandomDiscount() {
  const discounts = ['10%', '15%', '20%', '25%', '30%'];
  return discounts[Math.floor(Math.random() * discounts.length)];
}

/**
 * Evaluate simple conditions
 * @param {string} condition - Condition string
 * @param {object} params - Template parameters
 * @returns {boolean} - Condition result
 */
function evaluateCondition(condition, params) {
  // Simple condition evaluation - can be extended
  if (condition.includes('=')) {
    const [key, value] = condition.split('=').map(s => s.trim());
    return params[key] === value;
  }
  
  // Check if parameter exists and is truthy
  return !!params[condition];
}

/**
 * Render template with parameters (alias for preprocessTemplate)
 * @param {string} htmlContent - Raw HTML content
 * @param {object} params - Parameters for template personalization
 * @returns {string} - Processed HTML content
 */
function renderTemplate(htmlContent, params = {}) {
  return preprocessTemplate(htmlContent, params);
}

/**
 * Fix Cheerio's HTML output issues
 * @param {string} html - HTML from Cheerio
 * @returns {string} - Fixed HTML
 */
function fixCheerioOutput(html) {
  // Fix the common issue where Cheerio creates <html></html> at the beginning
  html = html.replace(/^<html[^>]*><\/html>\s*/, '');

  // Fix DOCTYPE if it got mangled
  if (!html.includes('<!DOCTYPE') && !html.includes('<!doctype')) {
    html = '<!DOCTYPE html>\n' + html;
  }

  // Ensure proper HTML structure
  if (!html.includes('<html')) {
    // If no html tag, wrap everything in html
    html = html.replace(/^(<!DOCTYPE[^>]*>\s*)?/, '$1<html>\n') + '\n</html>';
  }

  // Fix any remaining orphaned closing tags
  html = html.replace(/^[^<]*<\/[^>]+>\s*/, '');

  return html;
}

/**
 * Apply email-specific optimizations
 * @param {string} htmlContent - HTML content
 * @param {object} config - Configuration options
 * @returns {string} - Optimized HTML
 */
function applyEmailOptimizations(htmlContent, config) {
  try {
    logger.debug('Applying email optimizations', config);

    let optimizedHtml = htmlContent;

    // Step 1: Optimize images for email clients
    if (config.optimizeImages) {
      optimizedHtml = emailImageOptimizer.optimizeImagesForEmail(optimizedHtml);
    }

    // Step 2: Inline CSS styles for email client compatibility
    if (config.inlineStyles) {
      optimizedHtml = emailCssInliner.inlineStyles(optimizedHtml);
    }

    // Step 3: Convert layouts to table-based structures
    if (config.convertToTables) {
      optimizedHtml = emailTableConverter.convertToTableLayout(optimizedHtml);
    }

    // Step 4: Add email-specific attributes and meta tags
    optimizedHtml = addEmailSpecificAttributes(optimizedHtml);

    logger.debug('Email optimizations completed successfully');
    return optimizedHtml;

  } catch (error) {
    logger.error('Error applying email optimizations', error);
    return htmlContent; // Return original on error
  }
}

/**
 * Add email-specific attributes and meta tags
 * @param {string} htmlContent - HTML content
 * @returns {string} - HTML with email-specific attributes
 */
function addEmailSpecificAttributes(htmlContent) {
  try {
    const $ = cheerio.load(htmlContent, {
      decodeEntities: false,
      lowerCaseAttributeNames: false
    });

    // Add email-specific attributes to tables
    $('table').each((index, element) => {
      const $table = $(element);

      // Ensure email-safe table attributes
      if (!$table.attr('cellpadding')) $table.attr('cellpadding', '0');
      if (!$table.attr('cellspacing')) $table.attr('cellspacing', '0');
      if (!$table.attr('border')) $table.attr('border', '0');

      // Add border-collapse to style if not present
      const style = $table.attr('style') || '';
      if (!style.includes('border-collapse')) {
        $table.attr('style', `${style}; border-collapse: collapse;`.trim());
      }
    });

    // Ensure all links have proper attributes
    $('a').each((index, element) => {
      const $link = $(element);

      // Add target="_blank" for external links if not present
      if (!$link.attr('target')) {
        $link.attr('target', '_blank');
      }

      // Add rel="noopener" for security
      if (!$link.attr('rel')) {
        $link.attr('rel', 'noopener');
      }
    });

    // Add MSO conditional comments for Outlook compatibility
    const bodyContent = $('body').html();
    if (bodyContent) {
      const outlookWrapper = `
        <!--[if mso]>
        <table cellpadding="0" cellspacing="0" border="0" width="100%">
        <tr>
        <td>
        <![endif]-->
        ${bodyContent}
        <!--[if mso]>
        </td>
        </tr>
        </table>
        <![endif]-->
      `;
      $('body').html(outlookWrapper);
    }

    return $.html();

  } catch (error) {
    logger.error('Error adding email-specific attributes', error);
    return htmlContent;
  }
}

/**
 * Preprocess template specifically for email sending
 * @param {string} htmlContent - Raw HTML content
 * @param {object} params - Parameters for template personalization
 * @returns {string} - Email-optimized HTML content
 */
function preprocessTemplateForEmail(htmlContent, params = {}) {
  const emailOptions = {
    emailOptimization: true,
    inlineStyles: true,
    optimizeImages: true,
    convertToTables: true
  };

  return preprocessTemplate(htmlContent, params, emailOptions);
}

module.exports = {
  preprocessTemplate,
  preprocessTemplateForEmail,
  renderTemplate,
  processCountdownTimers,
  processDynamicContent,
  processConditionalContent,
  removeScriptTags,
  processTemplateVariables,
  fixCheerioOutput,
  applyEmailOptimizations,
  addEmailSpecificAttributes
};
