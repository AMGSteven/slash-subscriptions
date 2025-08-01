/**
 * Service to enhance subscription data with logos and clean names
 */

import merchantCleanerService from './merchantCleanerService.js';
import logoService from './logoService.js';

class SubscriptionEnhancementService {
  constructor() {
    this.enhancementCache = new Map();
  }

  /**
   * Enhance a subscription with clean name and logo
   * @param {Object} subscription - Original subscription object
   * @returns {Promise<Object>} - Enhanced subscription object
   */
  async enhanceSubscription(subscription) {
    if (!subscription) return subscription;

    const cacheKey = subscription.id || subscription.merchantName;
    
    // Check cache first
    if (this.enhancementCache.has(cacheKey)) {
      const cached = this.enhancementCache.get(cacheKey);
      return { ...subscription, ...cached };
    }

    try {
      // Clean up merchant name
      const cleanName = merchantCleanerService.cleanMerchantName(subscription.merchantName || subscription.name);
      const domainName = merchantCleanerService.getDomainName(cleanName);
      
      // Try to get logo with timeout
      let logoUrl;
      try {
        logoUrl = await Promise.race([
          logoService.getLogoUrl(cleanName, domainName),
          new Promise(resolve => setTimeout(() => resolve(null), 3000)) // 3 second timeout
        ]);
      } catch (error) {
        console.log(`Logo fetch failed for ${cleanName}:`, error.message);
        logoUrl = null;
      }
      
      // Use letter avatar as fallback
      if (!logoUrl) {
        logoUrl = logoService.getLetterAvatar(cleanName);
      }

      const enhancement = {
        name: cleanName, // Use cleaned name for display
        cleanName: cleanName,
        domainName: domainName,
        logo: logoUrl
      };

      // Cache the enhancement
      this.enhancementCache.set(cacheKey, enhancement);

      return {
        ...subscription,
        ...enhancement
      };
    } catch (error) {
      console.error(`Failed to enhance subscription ${subscription.name}:`, error);
      
      // Return original subscription with minimal enhancement
      return {
        ...subscription,
        cleanName: subscription.name,
        logo: logoService.getLetterAvatar(subscription.name)
      };
    }
  }

  /**
   * Enhance multiple subscriptions
   * @param {Array} subscriptions - Array of subscription objects
   * @returns {Promise<Array>} - Array of enhanced subscription objects
   */
  async enhanceSubscriptions(subscriptions) {
    if (!Array.isArray(subscriptions)) return subscriptions;

    console.log(`🎨 Enhancing ${subscriptions.length} subscriptions with logos...`);

    // Process subscriptions in batches to avoid overwhelming the API
    const batchSize = 5;
    const enhancedSubscriptions = [];

    for (let i = 0; i < subscriptions.length; i += batchSize) {
      const batch = subscriptions.slice(i, i + batchSize);
      
      const enhancedBatch = await Promise.allSettled(
        batch.map(subscription => this.enhanceSubscription(subscription))
      );

      enhancedBatch.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          enhancedSubscriptions.push(result.value);
        } else {
          console.error(`Failed to enhance subscription:`, result.reason);
          // Add original subscription with basic enhancement
          const original = batch[index];
          enhancedSubscriptions.push({
            ...original,
            cleanName: original.name,
            logo: logoService.getLetterAvatar(original.name)
          });
        }
      });

      // Small delay between batches to be respectful to the API
      if (i + batchSize < subscriptions.length) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    console.log(`✅ Enhanced ${enhancedSubscriptions.length} subscriptions`);
    return enhancedSubscriptions;
  }

  /**
   * Clear the enhancement cache
   */
  clearCache() {
    this.enhancementCache.clear();
    logoService.clearCache();
  }

  /**
   * Preload enhancements for common services
   */
  async preloadCommonEnhancements() {
    console.log('🚀 Preloading common subscription enhancements...');
    
    const commonServices = [
      'Netflix', 'Spotify', 'Apple', 'Google', 'Microsoft', 'Adobe',
      'Amazon', 'Dropbox', 'Zoom', 'Slack', 'GitHub', 'Figma', 'Notion'
    ];

    await logoService.preloadCommonLogos();

    for (const service of commonServices) {
      const mockSubscription = { 
        id: `preload-${service.toLowerCase()}`,
        name: service,
        merchantName: service
      };
      
      await this.enhanceSubscription(mockSubscription);
    }

    console.log('✅ Common enhancements preloaded');
  }
}

export default new SubscriptionEnhancementService();
