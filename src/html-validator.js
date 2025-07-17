/**
 * HTML validation and sanitization utilities for email templates
 */
const cheerio = require('cheerio');
const logger = require('./logger');

/**
 * Validation result structure
 * @typedef {Object} ValidationResult
 * @property {boolean} isValid - Whether the HTML is valid
 * @property {Array} errors - Array of validation errors
 * @property {Array} warnings - Array of validation warnings
 * @property {string} cleanedHtml - Cleaned and fixed HTML
 */

/**
 * Validate and clean HTML content
 * @param {string} htmlContent - Raw HTML content
 * @returns {ValidationResult} - Validation result
 */
function validateAndCleanHtml(htmlContent) {
  const result = {
    isValid: true,
    errors: [],
    warnings: [],
    cleanedHtml: htmlContent
  };

  try {
    logger.debug('Starting HTML validation and cleaning');

    // Check for basic HTML structure issues
    const structureIssues = checkHtmlStructure(htmlContent);
    result.errors.push(...structureIssues.errors);
    result.warnings.push(...structureIssues.warnings);

    // Load HTML with cheerio for parsing and cleaning
    const $ = cheerio.load(htmlContent, {
      decodeEntities: false,
      lowerCaseAttributeNames: false
    });

    // Fix common HTML issues
    fixCommonHtmlIssues($);

    // Validate email-specific requirements
    const emailValidation = validateEmailHtml($);
    result.errors.push(...emailValidation.errors);
    result.warnings.push(...emailValidation.warnings);

    // Remove potentially problematic elements
    sanitizeForEmail($);

    // Get cleaned HTML
    result.cleanedHtml = $.html();

    // Final validation
    if (result.errors.length > 0) {
      result.isValid = false;
    }

    logger.debug('HTML validation completed', {
      isValid: result.isValid,
      errorCount: result.errors.length,
      warningCount: result.warnings.length
    });

    return result;

  } catch (error) {
    logger.error('Error during HTML validation', error);
    result.isValid = false;
    result.errors.push(`HTML parsing error: ${error.message}`);
    return result;
  }
}

/**
 * Check basic HTML structure
 * @param {string} htmlContent - HTML content
 * @returns {Object} - Structure validation result
 */
function checkHtmlStructure(htmlContent) {
  const errors = [];
  const warnings = [];

  // Check for orphaned closing tags at the beginning
  const orphanedClosingTags = htmlContent.match(/^[^<]*<\/[^>]+>/);
  if (orphanedClosingTags) {
    errors.push(`Orphaned closing tag found at beginning: ${orphanedClosingTags[0]}`);
  }

  // Check for basic HTML document structure
  if (!htmlContent.includes('<html') && !htmlContent.includes('<HTML')) {
    warnings.push('Missing <html> tag - adding basic HTML structure');
  }

  if (!htmlContent.includes('<head') && !htmlContent.includes('<HEAD')) {
    warnings.push('Missing <head> section - adding basic head structure');
  }

  if (!htmlContent.includes('<body') && !htmlContent.includes('<BODY')) {
    warnings.push('Missing <body> tag - adding body wrapper');
  }

  // Check for unclosed tags (basic check)
  const openTags = (htmlContent.match(/<[^\/][^>]*[^\/]>/g) || []).length;
  const closeTags = (htmlContent.match(/<\/[^>]+>/g) || []).length;
  const selfClosingTags = (htmlContent.match(/<[^>]*\/>/g) || []).length;

  if (openTags - selfClosingTags !== closeTags) {
    warnings.push(`Potential unclosed tags detected (${openTags - selfClosingTags} open, ${closeTags} close)`);
  }

  return { errors, warnings };
}

/**
 * Fix common HTML issues
 * @param {object} $ - Cheerio instance
 */
function fixCommonHtmlIssues($) {
  // Ensure proper HTML document structure
  if (!$('html').length) {
    $('body').wrap('<html></html>');
  }

  if (!$('head').length) {
    $('html').prepend('<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>');
  }

  if (!$('body').length) {
    const content = $('html').html();
    $('html').html(`<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body>${content}</body>`);
  }

  // Fix common attribute issues
  $('*').each(function() {
    const element = $(this);
    
    // Remove empty attributes
    Object.keys(element.get(0).attribs || {}).forEach(attr => {
      if (element.attr(attr) === '') {
        element.removeAttr(attr);
      }
    });
  });

  // Fix image tags without alt attributes
  $('img').each(function() {
    const img = $(this);
    if (!img.attr('alt')) {
      img.attr('alt', '');
    }
  });
}

/**
 * Validate HTML for email compatibility
 * @param {object} $ - Cheerio instance
 * @returns {Object} - Email validation result
 */
function validateEmailHtml($) {
  const errors = [];
  const warnings = [];

  // Check for problematic elements
  const problematicElements = ['script', 'object', 'embed', 'form', 'iframe'];
  problematicElements.forEach(tag => {
    if ($(tag).length > 0) {
      warnings.push(`Found ${$(tag).length} <${tag}> element(s) - these may not work in email clients`);
    }
  });

  // Check for CSS that might not work in email
  $('style').each(function() {
    const css = $(this).html();
    if (css && css.includes('@media')) {
      warnings.push('Media queries found in CSS - limited support in email clients');
    }
    if (css && css.includes('position:')) {
      warnings.push('CSS positioning found - may not work consistently in email clients');
    }
  });

  // Check for external resources
  $('link[rel="stylesheet"]').each(function() {
    warnings.push('External stylesheet found - inline styles recommended for email');
  });

  $('script[src]').each(function() {
    warnings.push('External script found - JavaScript not supported in email clients');
  });

  return { errors, warnings };
}

/**
 * Sanitize HTML for email sending
 * @param {object} $ - Cheerio instance
 */
function sanitizeForEmail($) {
  // Remove script tags and their content
  $('script').remove();
  
  // Remove form elements
  $('form, input, textarea, select, button').remove();
  
  // Remove problematic elements
  $('object, embed, iframe').remove();
  
  // Remove event handlers
  $('*').each(function() {
    const element = $(this);
    const attributes = element.get(0).attribs || {};
    
    Object.keys(attributes).forEach(attr => {
      if (attr.startsWith('on')) {
        element.removeAttr(attr);
      }
    });
  });

  // Convert external stylesheets to inline styles warning
  $('link[rel="stylesheet"]').each(function() {
    $(this).replaceWith('<!-- External stylesheet removed for email compatibility -->');
  });
}

/**
 * Quick HTML validation check
 * @param {string} htmlContent - HTML content
 * @returns {boolean} - Whether HTML is basically valid
 */
function isValidHtml(htmlContent) {
  try {
    const $ = cheerio.load(htmlContent);
    return $.html().length > 0;
  } catch (error) {
    return false;
  }
}

/**
 * Fix orphaned closing tags at the beginning of HTML
 * @param {string} htmlContent - HTML content
 * @returns {string} - Fixed HTML content
 */
function fixOrphanedTags(htmlContent) {
  // Remove orphaned closing tags at the beginning
  return htmlContent.replace(/^[^<]*<\/[^>]+>\s*/, '');
}

module.exports = {
  validateAndCleanHtml,
  isValidHtml,
  fixOrphanedTags,
  checkHtmlStructure,
  fixCommonHtmlIssues,
  validateEmailHtml,
  sanitizeForEmail
};
