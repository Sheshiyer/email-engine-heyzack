# Email Templates

This directory contains HTML email templates for the Brevo integration.

## Available Templates

- customer-abandoned-estimate-fr.html
- customer-abandoned-estimate.html
- customer-estimate-offer-fr.html
- customer-estimate-offer.html
- customer-initial-urgency-fr.html
- customer-initial-urgency.html
- customer-post-estimate-followup-fr.html
- customer-post-estimate-followup.html
- customer-reminder-email-fr.html
- customer-reminder-email.html
- customer-simple-fr.html
- customer-simple.html
- loxone-partners-offer-fr.html
- loxone-partners-offer.html

## Template Features

These templates support advanced server-side preprocessing:

### 1. Template Variables
Use `{{variableName}}` syntax for dynamic content:
```html
<h1>Hello {{customerName}}!</h1>
<p>Your discount: {{discountAmount}}</p>
```

### 2. Countdown Timers
Add countdown functionality that renders server-side:
```html
<span data-countdown="{{countdownTarget}}">48 hours remaining</span>
```

### 3. Dynamic Content
Use data attributes for dynamic content generation:
```html
<span data-dynamic="current-date">Today's date</span>
<span data-dynamic="current-year">2024</span>
<span data-dynamic="random-discount">20%</span>
```

### 4. Conditional Content
Show/hide content based on parameters:
```html
<div data-if="discountAmount">
  <p>Special offer: Save {{discountAmount}}!</p>
</div>
```

### 5. JavaScript Preprocessing
JavaScript elements are processed server-side and removed for email compatibility:
- Script tags are automatically removed
- Event handlers (onclick, onload, etc.) are stripped
- Dynamic content is rendered as static HTML

## Usage Examples

### Basic Email Sending
```javascript
const { emailSender } = require('../index');

await emailSender.sendEmailWithHtmlFile({
  to: [{ email: 'customer@example.com', name: 'John Smith' }],
  subject: 'Your Smart Home Estimate',
  htmlFilePath: './templates/customer-estimate-offer.html',
  params: {
    customerName: 'John Smith',
    discountAmount: '25%',
    estimateAmount: '$2,500',
    validUntil: '2024-01-15',
    countdownTarget: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
  },
  preprocessJs: true
});
```

### SMTP Direct Sending
```javascript
const { smtpSender } = require('../index');

await smtpSender.sendEmail({
  to: 'customer@example.com',
  subject: 'Urgent: Offer Expires Soon',
  htmlFilePath: './templates/customer-reminder-email.html',
  params: {
    customerName: 'Jane Doe',
    discountAmount: '30%',
    expiryHours: '24'
  },
  preprocessJs: true
});
```

## Template Development Tips

1. **Test with Parameters**: Always test templates with various parameter combinations
2. **Mobile Responsive**: Use responsive CSS for mobile compatibility
3. **Email Client Compatibility**: Avoid modern CSS features not supported in email clients
4. **Fallback Content**: Provide fallback content for dynamic elements
5. **Image Optimization**: Use optimized images with proper alt text

## Localization

Templates are available in multiple languages:
- English: `template-name.html`
- French: `template-name-fr.html`

Use the appropriate template based on your customer's language preference.
