/**
 * Email-safe CSS inliner for converting style blocks to inline styles
 * Optimized for Gmail and other email client compatibility
 */
const cheerio = require('cheerio');
const logger = require('./logger');

/**
 * Inline CSS styles for email client compatibility
 * @param {string} htmlContent - HTML content with style blocks
 * @returns {string} - HTML with inlined styles
 */
function inlineStyles(htmlContent) {
  try {
    logger.debug('Starting CSS inlining for email compatibility');
    
    const $ = cheerio.load(htmlContent, {
      decodeEntities: false,
      lowerCaseAttributeNames: false
    });

    // Extract CSS rules from style blocks
    const cssRules = extractCssRules($);
    
    // Apply CSS rules as inline styles
    applyCssRulesInline($, cssRules);
    
    // Remove style blocks and external stylesheets
    removeStyleElements($);
    
    // Convert to email-safe properties
    convertToEmailSafeStyles($);
    
    // Add email-specific meta tags and structure
    addEmailMetaTags($);
    
    const result = $.html();
    logger.debug('CSS inlining completed successfully');
    
    return result;
    
  } catch (error) {
    logger.error('Error during CSS inlining', error);
    return htmlContent; // Return original on error
  }
}

/**
 * Extract CSS rules from style blocks
 * @param {object} $ - Cheerio instance
 * @returns {object} - Parsed CSS rules
 */
function extractCssRules($) {
  const cssRules = {};
  
  $('style').each((index, element) => {
    const cssText = $(element).html();
    if (cssText) {
      const rules = parseCssText(cssText);
      Object.assign(cssRules, rules);
    }
  });
  
  return cssRules;
}

/**
 * Parse CSS text into rules object
 * @param {string} cssText - CSS content
 * @returns {object} - Parsed CSS rules
 */
function parseCssText(cssText) {
  const rules = {};
  
  // Remove comments
  cssText = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  
  // Split into rules
  const ruleMatches = cssText.match(/([^{]+)\{([^}]+)\}/g);
  
  if (ruleMatches) {
    ruleMatches.forEach(rule => {
      const [, selector, declarations] = rule.match(/([^{]+)\{([^}]+)\}/);
      
      if (selector && declarations) {
        const cleanSelector = selector.trim();
        const cleanDeclarations = declarations.trim();
        
        // Only process simple selectors that work in email
        if (isEmailSafeSelector(cleanSelector)) {
          rules[cleanSelector] = parseDeclarations(cleanDeclarations);
        }
      }
    });
  }
  
  return rules;
}

/**
 * Check if selector is safe for email clients
 * @param {string} selector - CSS selector
 * @returns {boolean} - Whether selector is email-safe
 */
function isEmailSafeSelector(selector) {
  // Allow simple selectors, avoid complex ones
  const emailSafePatterns = [
    /^[a-zA-Z][a-zA-Z0-9-_]*$/, // element selectors
    /^\.[a-zA-Z][a-zA-Z0-9-_]*$/, // simple class selectors
    /^#[a-zA-Z][a-zA-Z0-9-_]*$/, // simple id selectors
    /^[a-zA-Z][a-zA-Z0-9-_]*\.[a-zA-Z][a-zA-Z0-9-_]*$/ // element.class
  ];
  
  return emailSafePatterns.some(pattern => pattern.test(selector.trim()));
}

/**
 * Parse CSS declarations into object
 * @param {string} declarations - CSS declarations
 * @returns {object} - Parsed declarations
 */
function parseDeclarations(declarations) {
  const result = {};
  
  declarations.split(';').forEach(declaration => {
    const [property, value] = declaration.split(':').map(s => s.trim());
    if (property && value) {
      // Convert to email-safe property
      const emailSafeProperty = convertToEmailSafeProperty(property, value);
      if (emailSafeProperty) {
        result[emailSafeProperty.property] = emailSafeProperty.value;
      }
    }
  });
  
  return result;
}

/**
 * Convert CSS property to email-safe equivalent
 * @param {string} property - CSS property
 * @param {string} value - CSS value
 * @returns {object|null} - Email-safe property/value or null if not supported
 */
function convertToEmailSafeProperty(property, value) {
  // Email-safe property mappings
  const emailSafeProperties = {
    'font-family': value => ({ property: 'font-family', value: getEmailSafeFontFamily(value) }),
    'font-size': value => ({ property: 'font-size', value }),
    'font-weight': value => ({ property: 'font-weight', value }),
    'color': value => ({ property: 'color', value }),
    'background-color': value => ({ property: 'background-color', value }),
    'text-align': value => ({ property: 'text-align', value }),
    'padding': value => ({ property: 'padding', value }),
    'margin': value => ({ property: 'margin', value }),
    'border': value => ({ property: 'border', value }),
    'border-radius': value => ({ property: 'border-radius', value }),
    'width': value => ({ property: 'width', value }),
    'height': value => ({ property: 'height', value }),
    'max-width': value => ({ property: 'max-width', value }),
    'line-height': value => ({ property: 'line-height', value }),
    'text-decoration': value => ({ property: 'text-decoration', value }),
    'vertical-align': value => ({ property: 'vertical-align', value })
  };
  
  // Skip properties that don't work in email
  const unsupportedProperties = [
    'display', 'position', 'float', 'flex', 'grid', 'transform', 
    'transition', 'animation', 'box-shadow', 'opacity'
  ];
  
  if (unsupportedProperties.includes(property)) {
    return null;
  }
  
  if (emailSafeProperties[property]) {
    return emailSafeProperties[property](value);
  }
  
  // Default: pass through if not explicitly unsupported
  return { property, value };
}

/**
 * Get email-safe font family
 * @param {string} fontFamily - Original font family
 * @returns {string} - Email-safe font family
 */
function getEmailSafeFontFamily(fontFamily) {
  // Replace web fonts with email-safe alternatives
  const emailSafeFonts = {
    'Inter': 'Arial, sans-serif',
    'Roboto': 'Arial, sans-serif',
    'Open Sans': 'Arial, sans-serif',
    'Lato': 'Arial, sans-serif',
    'Montserrat': 'Arial, sans-serif'
  };
  
  // Check if font family contains any web fonts
  for (const [webFont, safeFont] of Object.entries(emailSafeFonts)) {
    if (fontFamily.includes(webFont)) {
      return safeFont;
    }
  }
  
  // If already safe, return as-is
  if (fontFamily.includes('Arial') || fontFamily.includes('sans-serif') || 
      fontFamily.includes('serif') || fontFamily.includes('monospace')) {
    return fontFamily;
  }
  
  // Default fallback
  return 'Arial, sans-serif';
}

/**
 * Apply CSS rules as inline styles
 * @param {object} $ - Cheerio instance
 * @param {object} cssRules - Parsed CSS rules
 */
function applyCssRulesInline($, cssRules) {
  Object.keys(cssRules).forEach(selector => {
    const declarations = cssRules[selector];
    
    try {
      $(selector).each((index, element) => {
        const $element = $(element);
        const existingStyle = $element.attr('style') || '';
        
        // Build new style string
        const newStyles = Object.keys(declarations).map(prop => 
          `${prop}: ${declarations[prop]}`
        ).join('; ');
        
        // Combine with existing styles
        const combinedStyle = existingStyle ? 
          `${existingStyle}; ${newStyles}` : newStyles;
        
        $element.attr('style', combinedStyle);
      });
    } catch (error) {
      logger.warn(`Failed to apply selector ${selector}`, error);
    }
  });
}

/**
 * Remove style elements and external stylesheets
 * @param {object} $ - Cheerio instance
 */
function removeStyleElements($) {
  $('style').remove();
  $('link[rel="stylesheet"]').remove();
}

/**
 * Convert remaining styles to email-safe alternatives
 * @param {object} $ - Cheerio instance
 */
function convertToEmailSafeStyles($) {
  // Convert flex layouts to table layouts where possible
  $('.benefits').each((index, element) => {
    const $element = $(element);
    $element.attr('style', 'width: 100%; border-collapse: collapse;');
    $element.get(0).tagName = 'table';
  });
  
  // Fix image dimensions
  $('img').each((index, element) => {
    const $img = $(element);
    const style = $img.attr('style') || '';
    
    // Add explicit dimensions for social icons
    if ($img.closest('.social-icon').length > 0) {
      $img.attr('width', '24');
      $img.attr('height', '24');
      $img.attr('style', `${style}; width: 24px; height: 24px; display: block;`);
    }
    
    // Ensure all images have display block
    if (!style.includes('display')) {
      $img.attr('style', `${style}; display: block;`);
    }
  });
}

/**
 * Add email-specific meta tags
 * @param {object} $ - Cheerio instance
 */
function addEmailMetaTags($) {
  const head = $('head');
  
  // Add email-specific meta tags if not present
  if (!$('meta[name="format-detection"]').length) {
    head.append('<meta name="format-detection" content="telephone=no">');
  }
  
  if (!$('meta[name="x-apple-disable-message-reformatting"]').length) {
    head.append('<meta name="x-apple-disable-message-reformatting">');
  }
}

module.exports = {
  inlineStyles,
  convertToEmailSafeProperty,
  getEmailSafeFontFamily
};
