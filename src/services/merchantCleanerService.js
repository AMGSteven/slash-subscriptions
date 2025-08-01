/**
 * Service to clean up merchant names and extract clean company names
 */

class MerchantCleanerService {
  constructor() {
    // Common prefixes/suffixes that payment processors add
    this.paymentPrefixes = [
      'SQ *', 'SQU*', 'SQUARE*', 'PP*', 'PAYPAL*', 'STRIPE*', 'AMZN*', 'AMAZON*',
      'GOOGLE*', 'GOOG*', 'APPLE*', 'APL*', 'MSFT*', 'MICROSOFT*', 'TST*',
      'SP*', 'SHOPIFY*', 'WIX*', 'SQUARESPACE*', 'HIS*', 'POS*', 'RECURRING*'
    ];
    
    this.suffixesToRemove = [
      'LLC', 'INC', 'CORP', 'CORPORATION', 'LTD', 'LIMITED', 'CO', 'COMPANY',
      'SERVICES', 'SERVICE', 'SOLUTIONS', 'SYSTEMS', 'TECHNOLOGIES', 'TECH',
      'INTERNATIONAL', 'INTL', 'WORLDWIDE', 'GLOBAL', 'USA', 'US', 'AMERICA'
    ];
    
    this.descriptorsToRemove = [
      'SUBSCRIPTION', 'MONTHLY', 'ANNUAL', 'RECURRING', 'PAYMENT', 'CHARGE',
      'BILLING', 'AUTOPAY', 'AUTO PAY', 'PLAN', 'PREMIUM', 'PRO', 'PLUS',
      'BASIC', 'STANDARD', 'ENTERPRISE', 'BUSINESS', 'PERSONAL', 'INDIVIDUAL'
    ];
    
    // Known company mappings for tricky cases
    this.companyMappings = {
      'HISCOX': 'Hiscox',
      'INCFILE': 'Incfile',
      'NETFLIX': 'Netflix',
      'SPOTIFY': 'Spotify',
      'APPLE MUSIC': 'Apple Music',
      'YOUTUBE': 'YouTube',
      'AMAZON PRIME': 'Amazon Prime',
      'MICROSOFT': 'Microsoft',
      'ADOBE': 'Adobe',
      'DROPBOX': 'Dropbox',
      'GOOGLE': 'Google',
      'ZOOM': 'Zoom',
      'SLACK': 'Slack',
      'GITHUB': 'GitHub',
      'FIGMA': 'Figma',
      'NOTION': 'Notion',
      'AWS': 'Amazon Web Services',
      'CANVA': 'Canva',
      'MAILCHIMP': 'Mailchimp',
      'HUBSPOT': 'HubSpot',
      'SALESFORCE': 'Salesforce',
      'QUICKBOOKS': 'QuickBooks',
      'XERO': 'Xero'
    };
  }

  /**
   * Clean a merchant name to extract the actual company name
   * @param {string} merchantName - Raw merchant name from transaction
   * @returns {string} - Cleaned company name
   */
  cleanMerchantName(merchantName) {
    if (!merchantName) return 'Unknown';
    
    let cleaned = merchantName.toUpperCase().trim();
    
    // Remove payment processor prefixes
    for (const prefix of this.paymentPrefixes) {
      if (cleaned.startsWith(prefix)) {
        cleaned = cleaned.substring(prefix.length).trim();
        break;
      }
    }
    
    // Remove common separators and extra info
    cleaned = cleaned.split(' - ')[0]; // Remove everything after " - "
    cleaned = cleaned.split(' / ')[0]; // Remove everything after " / "
    cleaned = cleaned.split(' | ')[0]; // Remove everything after " | "
    cleaned = cleaned.split(' (')[0];  // Remove everything after " ("
    cleaned = cleaned.split('\t')[0];  // Remove everything after tab
    
    // Remove numbers at the end (like "Insurance 1", "Plan 2", etc.)
    cleaned = cleaned.replace(/\s+\d+$/, '');
    
    // Split into words for processing
    const words = cleaned.split(/\s+/).filter(word => word.length > 0);
    
    // Remove descriptors and suffixes
    const filteredWords = words.filter(word => {
      return !this.suffixesToRemove.includes(word) && 
             !this.descriptorsToRemove.includes(word);
    });
    
    // Join back together
    let result = filteredWords.join(' ').trim();
    
    // Check for known mappings
    const mappingKey = Object.keys(this.companyMappings).find(key => 
      result.includes(key) || key.includes(result)
    );
    
    if (mappingKey) {
      result = this.companyMappings[mappingKey];
    } else {
      // Capitalize properly
      result = this.capitalizeCompanyName(result);
    }
    
    return result || 'Unknown';
  }

  /**
   * Capitalize company name properly
   * @param {string} name - Company name to capitalize
   * @returns {string} - Properly capitalized name
   */
  capitalizeCompanyName(name) {
    if (!name) return '';
    
    // Special cases that should stay uppercase
    const uppercaseWords = ['AWS', 'API', 'AI', 'IT', 'HR', 'CRM', 'ERP', 'SaaS', 'PaaS', 'IaaS'];
    
    return name
      .toLowerCase()
      .split(' ')
      .map(word => {
        const upperWord = word.toUpperCase();
        if (uppercaseWords.includes(upperWord)) {
          return upperWord;
        }
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ');
  }

  /**
   * Extract domain-friendly name for logo fetching
   * @param {string} companyName - Clean company name
   * @returns {string} - Domain-friendly version
   */
  getDomainName(companyName) {
    if (!companyName) return '';
    
    // Handle special cases
    const domainMappings = {
      'Amazon Prime': 'amazon',
      'Amazon Web Services': 'aws.amazon',
      'Apple Music': 'apple',
      'Google Drive': 'google',
      'Google Workspace': 'google',
      'Microsoft 365': 'microsoft',
      'Adobe Creative Cloud': 'adobe',
      'YouTube Premium': 'youtube',
      'YouTube Music': 'youtube'
    };
    
    if (domainMappings[companyName]) {
      return domainMappings[companyName];
    }
    
    // Convert to domain-like format
    return companyName
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '') // Remove special characters
      .replace(/\s+/g, '') // Remove spaces
      .trim();
  }
}

export default new MerchantCleanerService();
