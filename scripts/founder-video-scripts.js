/**
 * HeyZack Founder Video Scripts for Email Campaigns
 * 30-second personalized videos using HeyGen API
 */

const founderVideoScripts = {
  
  // Script 1: Customer Reminder Email (82 words, ~30 seconds)
  customerReminder: {
    title: "Customer Reminder - Smart Home Setup",
    script: `Hi {{customerName}}, this is Gary from HeyZack. I wanted to personally reach out because I noticed you haven't completed your smart home integration setup yet. I know how busy things can get, but I don't want you to miss out on the incredible automation possibilities we discussed. Our team is standing by to help make your home truly intelligent. Just reply to this email or give us a call - we're here to make this seamless for you. Let's get your smart home working perfectly!`,
    wordCount: 82,
    estimatedDuration: "30 seconds",
    placeholders: ["customerName"],
    useCase: "Follow-up emails for incomplete setups, abandoned consultations, pending installations"
  },

  // Script 2: Customer Estimate/Offer Email (79 words, ~30 seconds)
  customerEstimate: {
    title: "Customer Estimate - Personalized Offer",
    script: `Hello {{customerName}}, Gary here from HeyZack. I'm excited to share a personalized estimate for your {{companyName}} smart home project. We've carefully analyzed your requirements and created a solution that will transform how you live and work. This exclusive offer includes our premium integration services with special partner pricing - but it's only available for the next 7 days. I believe this system will exceed your expectations. Ready to revolutionize your space? Let's make it happen together!`,
    wordCount: 79,
    estimatedDuration: "30 seconds",
    placeholders: ["customerName", "companyName"],
    useCase: "Estimate delivery emails, special offers, time-sensitive proposals"
  },

  // Script 3: Smart Home Partners Offer (82 words, ~30 seconds)
  smartHomePartners: {
    title: "Smart Home Partners - Exclusive Integration Offer",
    script: `Hi {{partnerName}}, this is Gary from HeyZack. I'm thrilled to present an exclusive smart home integration opportunity that will revolutionize your automation offerings. We've developed a seamless partnership program with premium margins, comprehensive training, and dedicated support. This isn't just another integration - it's your gateway to becoming the go-to smart home specialist in your market. With our proven system, you'll deliver exceptional results while maximizing profitability. Ready to transform your business? Let's make this partnership extraordinary!`,
    wordCount: 82,
    estimatedDuration: "30 seconds",
    placeholders: ["partnerName"],
    useCase: "Smart home partner recruitment, integration offers, partnership proposals"
  }
};

// HeyGen Configuration
const heygenConfig = {
  avatarId: "285aa8e6796f4d1aabbdf7aa99ff06db", // Gary Abitbol avatar
  voiceId: "99e0905aebd047e8911ecd325b928555", // English voice (updated)
  dimensions: {
    width: 1280,
    height: 720
  },
  videoSettings: {
    speed: 1.0,
    pitch: 1.0
  }
};

/**
 * Generate personalized script with customer data
 * @param {string} scriptType - 'customerReminder' or 'customerEstimate'
 * @param {object} customerData - Object with customer information
 * @returns {string} Personalized script ready for HeyGen
 */
function generatePersonalizedScript(scriptType, customerData) {
  const scriptTemplate = founderVideoScripts[scriptType];
  if (!scriptTemplate) {
    throw new Error(`Script type '${scriptType}' not found`);
  }
  
  let personalizedScript = scriptTemplate.script;
  
  // Replace placeholders with actual customer data
  scriptTemplate.placeholders.forEach(placeholder => {
    const value = customerData[placeholder] || `[${placeholder}]`;
    const regex = new RegExp(`{{${placeholder}}}`, 'g');
    personalizedScript = personalizedScript.replace(regex, value);
  });
  
  return personalizedScript;
}

/**
 * Generate video parameters for HeyGen API
 * @param {string} scriptType - Script type to use
 * @param {object} customerData - Customer information
 * @returns {object} HeyGen API parameters
 */
function generateVideoParameters(scriptType, customerData) {
  const personalizedScript = generatePersonalizedScript(scriptType, customerData);
  
  return {
    avatar_id: heygenConfig.avatarId,
    input_text: personalizedScript,
    voice_id: heygenConfig.voiceId,
    title: `${founderVideoScripts[scriptType].title} - ${customerData.customerName || 'Customer'}`,
    dimension: heygenConfig.dimensions,
    voice_settings: heygenConfig.videoSettings
  };
}

module.exports = {
  founderVideoScripts,
  heygenConfig,
  generatePersonalizedScript,
  generateVideoParameters
};
