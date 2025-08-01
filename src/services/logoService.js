/**
 * Service to fetch company logos using Logo.dev API
 */

class LogoService {
  constructor() {
    this.logoCache = new Map();
    this.failedLogos = new Set();
    
    // Logo.dev API configuration
    this.logoDevPublishableKey = import.meta.env.VITE_LOGODEV_PUBLISHABLE_KEY || 'pk_bpojTGDjQIOo1MUyqkDupQ';
    this.logoDevSecretKey = import.meta.env.VITE_LOGODEV_SECRET_KEY || 'sk_RMw5EZbKQxqmV7LJ303Wlg';
    
    // Logo.dev API endpoints
    this.logoDevEndpoints = {
      search: 'https://img.logo.dev/search',
      logo: (domain, size = '200') => `https://img.logo.dev/${domain}?token=${this.logoDevPublishableKey}&size=${size}`,
      api: 'https://api.logo.dev/v1'
    };
    
    // Fallback logos for common services
    this.fallbackLogos = {
      'hiscox': 'https://assets.hiscox.com/content/dam/hiscox/logos/hiscox-logo.svg',
      'incfile': 'https://www.incfile.com/images/incfile-logo.svg',
      'netflix': 'https://assets.nflxext.com/us/ffe/siteui/common/icons/nficon2016.png',
      'spotify': 'https://storage.googleapis.com/pr-newsroom-wp/1/2018/11/Spotify_Logo_CMYK_Green.png',
      'apple': 'https://developer.apple.com/assets/elements/icons/apple-logo/apple-logo.svg',
      'google': 'https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png',
      'microsoft': 'https://img-prod-cms-rt-microsoft-com.akamaized.net/cms/api/am/imageFileData/RE1Mu3b',
      'adobe': 'https://www.adobe.com/content/dam/cc/icons/Adobe_Corporate_Horizontal_Red_HEX.svg',
      'amazon': 'https://d1yjjnpx0p53s8.cloudfront.net/styles/logo-thumbnail/s3/052018/untitled-1_282.png',
      'dropbox': 'https://cfl.dropboxstatic.com/static/images/logo_catalog/dropbox_vertical_blue-vflJ32wgp.svg',
      'zoom': 'https://d24cgw3uvb9a9h.cloudfront.net/static/93516/image/new-zoom-logo.png',
      'slack': 'https://a.slack-edge.com/80588/marketing/img/icons/icon_slack_hash_colored.png',
      'github': 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png',
      'figma': 'https://cdn.sanity.io/images/599r6htc/localized/46a76c802176eb17b04e12108de7e7e0f3736dc6-1024x1024.png',
      'notion': 'https://www.notion.so/images/logo-ios.png',
      'canva': 'https://static.canva.com/static/images/canva_logo_opengraph.png',
      'mailchimp': 'https://eep.io/images/yzco4xsimv0y/c1ZN1gOPTGAoWXs2HnhOKX/3a2a23e2cfcf1d7ccb8a6b37e4e7eb5d/MC_MonkeyRewards_Logo_V1.png'
    };
  }

  /**
   * Get domain variations to try for logo fetching
   * @param {string} domainName - Base domain name
   * @returns {string[]} - Array of domain variations to try
   */
  getDomainVariations(domainName) {
    const variations = [domainName];
    
    // Add .com if not present
    if (!domainName.includes('.')) {
      variations.push(`${domainName}.com`);
    }
    
    // Remove .com if present to try the base domain
    if (domainName.endsWith('.com')) {
      variations.push(domainName.replace('.com', ''));
    }
    
    return [...new Set(variations)]; // Remove duplicates
  }

  /**
   * Search for a company logo using Logo.dev search API
   * @param {string} companyName - Clean company name
   * @returns {Promise<Object|null>} - Company data or null
   */
  async searchCompanyLogo(companyName) {
    try {
      const response = await fetch(`${this.logoDevEndpoints.api}/search`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.logoDevSecretKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query: companyName,
          limit: 5
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.results && data.results.length > 0 ? data.results[0] : null;
      } else if (response.status === 404) {
        return null;
      } else {
        throw new Error(`Logo.dev API error: ${response.status}`);
      }
    } catch (error) {
      console.log(`Logo.dev search API error for ${companyName}:`, error.message);
      return null;
    }
  }

  /**
   * Get logo URL for a company using Logo.dev
   * @param {string} companyName - Clean company name
   * @param {string} domainName - Domain-friendly name
   * @returns {Promise<string|null>} - Logo URL or null if not found
   */
  async getLogoUrl(companyName, domainName) {
    if (!companyName || !domainName) return null;
    
    const cacheKey = domainName.toLowerCase();
    
    // Check cache first
    if (this.logoCache.has(cacheKey)) {
      return this.logoCache.get(cacheKey);
    }
    
    // Check if we've already failed to fetch this logo
    if (this.failedLogos.has(cacheKey)) {
      return null;
    }
    
    // Check fallback logos first for known companies
    if (this.fallbackLogos[cacheKey]) {
      const logoUrl = this.fallbackLogos[cacheKey];
      this.logoCache.set(cacheKey, logoUrl);
      return logoUrl;
    }
    
    // Try Logo.dev with domain variations
    const domainVariations = this.getDomainVariations(domainName);
    
    for (const domain of domainVariations) {
      try {
        // Try direct Logo.dev URL first
        const logoDevUrl = this.logoDevEndpoints.logo(domain);
        const isValid = await this.validateLogoUrl(logoDevUrl);
        
        if (isValid) {
          console.log(`✅ Found logo via Logo.dev for ${companyName}: ${logoDevUrl}`);
          this.logoCache.set(cacheKey, logoDevUrl);
          return logoDevUrl;
        }
        
      } catch (error) {
        console.log(`Failed to fetch Logo.dev logo for ${domain}:`, error.message);
        continue;
      }
    }
    
    // Try searching by company name if domain lookup failed
    try {
      const searchResult = await this.searchCompanyLogo(companyName);
      if (searchResult && searchResult.logo_url) {
        console.log(`✅ Found logo via Logo.dev search for ${companyName}: ${searchResult.logo_url}`);
        this.logoCache.set(cacheKey, searchResult.logo_url);
        return searchResult.logo_url;
      }
    } catch (error) {
      console.log(`Logo.dev search failed for ${companyName}:`, error.message);
    }
    
    // Mark as failed to avoid repeated attempts
    this.failedLogos.add(cacheKey);
    return null;
  }

  /**
   * Get company information from Logo.dev API
   * @param {string} domain - Company domain
   * @returns {Promise<Object|null>} - Company data or null
   */
  async getCompanyInfo(domain) {
    try {
      const response = await fetch(`${this.logoDevEndpoints.api}/company/${domain}`, {
        headers: {
          'Authorization': `Bearer ${this.logoDevSecretKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        return data;
      } else if (response.status === 404) {
        // Company not found, which is normal
        return null;
      } else {
        throw new Error(`Logo.dev API error: ${response.status}`);
      }
    } catch (error) {
      console.log(`Logo.dev Company API error for ${domain}:`, error.message);
      return null;
    }
  }

  /**
   * Validate if a logo URL is accessible
   * @param {string} url - Logo URL to validate
   * @returns {Promise<boolean>} - Whether the URL is valid
   */
  async validateLogoUrl(url) {
    return new Promise((resolve) => {
      const img = new Image();
      
      // Set up event handlers
      img.onload = () => {
        // Check if image actually loaded (not a 1x1 transparent pixel)
        if (img.width > 1 && img.height > 1) {
          resolve(true);
        } else {
          resolve(false);
        }
      };
      
      img.onerror = () => resolve(false);
      
      // Add CORS attributes for better loading
      img.crossOrigin = 'anonymous';
      img.src = url;
      
      // Timeout after 5 seconds for logo validation
      setTimeout(() => resolve(false), 5000);
    });
  }

  /**
   * Preload logos for common services using Logo.dev
   */
  async preloadCommonLogos() {
    const commonServices = [
      'netflix.com', 'spotify.com', 'apple.com', 'google.com', 'microsoft.com', 'adobe.com',
      'amazon.com', 'dropbox.com', 'zoom.us', 'slack.com', 'github.com', 'figma.com', 'notion.so'
    ];
    
    console.log('🚀 Preloading common service logos...');
    
    for (const domain of commonServices) {
      try {
        const logoUrl = this.logoDevEndpoints.logo(domain);
        const isValid = await this.validateLogoUrl(logoUrl);
        
        if (isValid) {
          const cacheKey = domain.split('.')[0]; // Use just the company name as key
          this.logoCache.set(cacheKey, logoUrl);
          console.log(`✅ Preloaded logo for ${cacheKey}`);
        }
      } catch (error) {
        console.log(`Failed to preload logo for ${domain}:`, error.message);
      }
    }
  }

  /**
   * Get a letter-based avatar as fallback
   * @param {string} companyName - Company name
   * @returns {string} - Data URL for letter avatar
   */
  getLetterAvatar(companyName) {
    if (!companyName) return null;
    
    const letter = companyName.charAt(0).toUpperCase();
    const colors = [
      '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444',
      '#8B5A2B', '#6366F1', '#EC4899', '#14B8A6', '#F97316'
    ];
    
    // Use company name to determine color consistently
    const colorIndex = companyName.length % colors.length;
    const color = colors[colorIndex];
    
    // Create SVG avatar
    const svg = `
      <svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
        <rect width="48" height="48" rx="8" fill="${color}"/>
        <text x="24" y="32" text-anchor="middle" fill="white" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="600">
          ${letter}
        </text>
      </svg>
    `;
    
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }

  /**
   * Clear the logo cache
   */
  clearCache() {
    this.logoCache.clear();
    this.failedLogos.clear();
  }
}

export default new LogoService();
