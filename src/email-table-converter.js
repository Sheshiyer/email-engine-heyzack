/**
 * Convert HTML layouts to table-based structures for email client compatibility
 */
const cheerio = require('cheerio');
const logger = require('./logger');

/**
 * Convert div-based layouts to table-based layouts for email clients
 * @param {string} htmlContent - HTML content
 * @returns {string} - HTML with table-based layouts
 */
function convertToTableLayout(htmlContent) {
  try {
    logger.debug('Converting to table-based layout for email compatibility');
    
    const $ = cheerio.load(htmlContent, {
      decodeEntities: false,
      lowerCaseAttributeNames: false
    });

    // Convert main container
    convertMainContainer($);
    
    // Convert benefits section
    convertBenefitsSection($);
    
    // Convert social icons (already handled in image optimizer, but ensure consistency)
    convertSocialIconsSection($);
    
    // Convert footer layout
    convertFooterLayout($);
    
    // Ensure all tables have proper email attributes
    addEmailTableAttributes($);
    
    const result = $.html();
    logger.debug('Table layout conversion completed successfully');
    
    return result;
    
  } catch (error) {
    logger.error('Error converting to table layout', error);
    return htmlContent; // Return original on error
  }
}

/**
 * Convert main container to table-based layout
 * @param {object} $ - Cheerio instance
 */
function convertMainContainer($) {
  $('.container').each((index, element) => {
    const $container = $(element);
    const containerStyle = $container.attr('style') || '';
    
    // Create table wrapper for the container
    const tableHtml = `
      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; background-color: #f5f5f5;">
        <tr>
          <td align="center" style="padding: 20px;">
            <table cellpadding="0" cellspacing="0" border="0" width="600" style="border-collapse: collapse; background-color: #ffffff; border-radius: 12px; ${containerStyle}">
              <tr>
                <td style="padding: 40px;">
                  ${$container.html()}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `;
    
    $container.replaceWith(tableHtml);
  });
}

/**
 * Convert benefits section to table layout
 * @param {object} $ - Cheerio instance
 */
function convertBenefitsSection($) {
  $('.benefits').each((index, element) => {
    const $benefits = $(element);
    const $benefitItems = $benefits.find('.benefit');
    
    if ($benefitItems.length > 0) {
      const tableHtml = createBenefitsTable($, $benefitItems);
      $benefits.replaceWith(tableHtml);
    }
  });
}

/**
 * Create table-based benefits layout
 * @param {object} $ - Cheerio instance
 * @param {object} $benefitItems - Benefit item elements
 * @returns {string} - Table HTML
 */
function createBenefitsTable($, $benefitItems) {
  const rows = [];
  const itemsPerRow = 2;
  
  for (let i = 0; i < $benefitItems.length; i += itemsPerRow) {
    const rowItems = [];
    
    for (let j = 0; j < itemsPerRow; j++) {
      const itemIndex = i + j;
      if (itemIndex < $benefitItems.length) {
        const $item = $($benefitItems[itemIndex]);
        const itemText = $item.text().trim();
        
        const cellHtml = `
          <td style="width: 50%; padding: 15px; vertical-align: top;">
            <table cellpadding="0" cellspacing="0" border="0" width="100%">
              <tr>
                <td style="width: 24px; vertical-align: top; padding-right: 12px;">
                  <div style="width: 24px; height: 24px; background-color: rgba(218, 57, 135, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #DA3987; font-weight: bold; font-size: 12px;">✓</div>
                </td>
                <td style="vertical-align: top; font-weight: 500; line-height: 1.4; color: #253C78;">
                  ${itemText}
                </td>
              </tr>
            </table>
          </td>
        `;
        
        rowItems.push(cellHtml);
      } else {
        // Empty cell for alignment
        rowItems.push('<td style="width: 50%;"></td>');
      }
    }
    
    rows.push(`<tr>${rowItems.join('')}</tr>`);
  }
  
  return `
    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; background-color: #fcfcfc; border-radius: 8px; margin: 35px 0; padding: 30px 25px 15px;">
      ${rows.join('')}
    </table>
  `;
}

/**
 * Convert social icons section to table layout
 * @param {object} $ - Cheerio instance
 */
function convertSocialIconsSection($) {
  $('.social-icons').each((index, element) => {
    const $container = $(element);
    const $icons = $container.find('a');
    
    if ($icons.length > 0) {
      const tableHtml = createSocialIconsTable($, $icons);
      $container.replaceWith(tableHtml);
    }
  });
}

/**
 * Create table-based social icons layout
 * @param {object} $ - Cheerio instance
 * @param {object} $icons - Social icon link elements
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
        <a href="${href}" target="_blank" rel="noopener" style="text-decoration: none;">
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
    <table cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; margin: 0 auto 20px auto;">
      <tr>
        ${iconCells.join('')}
      </tr>
    </table>
  `;
}

/**
 * Convert footer layout to table structure
 * @param {object} $ - Cheerio instance
 */
function convertFooterLayout($) {
  $('.footer').each((index, element) => {
    const $footer = $(element);
    const footerContent = $footer.html();
    
    const tableHtml = `
      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin-top: 50px; padding-top: 30px; border-top: 1px solid #eaeaea;">
        <tr>
          <td style="text-align: center; font-size: 14px; color: #666;">
            ${footerContent}
          </td>
        </tr>
      </table>
    `;
    
    $footer.replaceWith(tableHtml);
  });
}

/**
 * Add email-specific attributes to all tables
 * @param {object} $ - Cheerio instance
 */
function addEmailTableAttributes($) {
  $('table').each((index, element) => {
    const $table = $(element);
    
    // Ensure required email table attributes
    if (!$table.attr('cellpadding')) $table.attr('cellpadding', '0');
    if (!$table.attr('cellspacing')) $table.attr('cellspacing', '0');
    if (!$table.attr('border')) $table.attr('border', '0');
    
    // Add border-collapse to style
    const style = $table.attr('style') || '';
    if (!style.includes('border-collapse')) {
      $table.attr('style', `${style}; border-collapse: collapse;`.trim());
    }
    
    // Add role for accessibility
    $table.attr('role', 'presentation');
  });
}

/**
 * Convert specific layout patterns to tables
 * @param {string} htmlContent - HTML content
 * @param {object} options - Conversion options
 * @returns {string} - Converted HTML
 */
function convertLayoutPatterns(htmlContent, options = {}) {
  const defaults = {
    convertContainer: true,
    convertBenefits: true,
    convertSocialIcons: true,
    convertFooter: true
  };
  
  const config = { ...defaults, ...options };
  
  try {
    const $ = cheerio.load(htmlContent, {
      decodeEntities: false,
      lowerCaseAttributeNames: false
    });

    if (config.convertContainer) convertMainContainer($);
    if (config.convertBenefits) convertBenefitsSection($);
    if (config.convertSocialIcons) convertSocialIconsSection($);
    if (config.convertFooter) convertFooterLayout($);
    
    addEmailTableAttributes($);
    
    return $.html();
    
  } catch (error) {
    logger.error('Error converting layout patterns', error);
    return htmlContent;
  }
}

/**
 * Wrap content in email-safe table structure
 * @param {string} htmlContent - HTML content
 * @returns {string} - Table-wrapped HTML
 */
function wrapInEmailTable(htmlContent) {
  return `
    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
      <tr>
        <td>
          ${htmlContent}
        </td>
      </tr>
    </table>
  `;
}

module.exports = {
  convertToTableLayout,
  convertLayoutPatterns,
  wrapInEmailTable,
  createBenefitsTable,
  createSocialIconsTable
};
