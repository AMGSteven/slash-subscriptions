// Import statements removed - will be handled in frontend components
import authService from './authService';

// Backend API configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

// Helper function to make API calls to our backend
const apiCall = async (endpoint, data = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authService.getAuthHeader(),
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();

      // Handle authentication errors
      if (response.status === 401) {
        console.error('Authentication failed - redirecting to login');
        authService.logout();
        throw new Error('Session expired. Please log in again.');
      }

      // Create error with structured data for better handling
      const errorMessage = errorData.message || errorData.error || `HTTP error! status: ${response.status}`;
      const error = new Error(errorMessage);
      error.code = errorData.error;
      error.details = errorData.details;
      error.retry = errorData.retry;
      throw error;
    }

    return await response.json();
  } catch (error) {
    console.error(`API call to ${endpoint} failed:`, error);
    throw error;
  }
};

// Test backend connection
const testBackendConnection = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Backend server connected:', data);
      return true;
    }
  } catch (error) {
    console.error('❌ Backend server not available:', error.message);
    return false;
  }
};

// Test connection on service initialization
testBackendConnection();

export class PlaidService {
  // Create a link token for Plaid Link
  async createLinkToken(userId = 'user-id') {
    try {
      const data = await apiCall('/plaid/create-link-token', { userId });
      return data;
    } catch (error) {
      console.error('Error creating link token:', error);
      throw new Error('Failed to create link token');
    }
  }

  // Exchange public token for access token
  async exchangePublicToken(publicToken) {
    try {
      const data = await apiCall('/plaid/exchange-public-token', { public_token: publicToken });
      return {
        accessToken: data.access_token,
        itemId: data.item_id,
      };
    } catch (error) {
      console.error('Error exchanging public token:', error);
      throw new Error('Failed to exchange public token');
    }
  }

  // Get account information
  async getAccounts(accessToken) {
    try {
      const data = await apiCall('/plaid/accounts', { access_token: accessToken });
      return data.accounts;
    } catch (error) {
      console.error('Error getting accounts:', error);
      throw new Error('Failed to get accounts');
    }
  }

  // Get transactions for subscription detection
  async getTransactions(accessToken, startDate, endDate, accountIds = null) {
    try {
      const requestData = {
        access_token: accessToken,
        start_date: startDate,
        end_date: endDate,
      };

      // Remove account_ids to avoid UNKNOWN_FIELDS error - Plaid fetches all accounts by default
      // if (accountIds) {
      //   requestData.account_ids = accountIds;
      // }

      const data = await apiCall('/plaid/transactions', requestData);
      return data.transactions.map(transaction => ({
        ...transaction,
        isRecurring: this.detectRecurringPattern(transaction),
      }));
    } catch (error) {
      console.error('Error getting transactions:', error);
      throw new Error('Failed to get transactions');
    }
  }

  // Detect recurring subscription patterns
  detectRecurringPattern(transaction) {
    const subscriptionKeywords = [
      'netflix', 'spotify', 'apple', 'amazon', 'hulu', 'disney', 'hbo',
      'subscription', 'monthly', 'premium', 'pro', 'plus', 'unlimited',
      'adobe', 'microsoft', 'google', 'dropbox', 'zoom', 'slack',
      'github', 'figma', 'notion', 'canva', 'mailchimp'
    ];

    const name = transaction.name.toLowerCase();
    const merchantName = (transaction.merchant_name || '').toLowerCase();

    return subscriptionKeywords.some(keyword =>
      name.includes(keyword) || merchantName.includes(keyword)
    );
  }

  // Enhanced merchant normalization for better grouping
  normalizeMerchant(name) {
    if (!name) return 'unknown';
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '') // Remove special chars
      .replace(/\b(inc|llc|corp|ltd|co)\b/g, '') // Remove corp suffixes
      .replace(/\b\d{4,}\b/g, '') // Remove reference numbers
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 20); // Limit length for fuzzy matching
  }

  // Known subscription services for enhanced detection
  isKnownSubscriptionService(merchantName) {
    const TIER_1_SUBSCRIPTIONS = [
      'netflix', 'spotify', 'apple', 'google', 'amazon prime', 'hulu',
      'disney', 'adobe', 'microsoft', 'dropbox', 'slack', 'zoom',
      'github', 'linkedin', 'youtube', 'twitch', 'notion', 'figma'
    ];

    const TIER_2_PATTERNS = [
      /.*gym.*/, /.*fitness.*/, /.*health.*/, /.*insurance.*/,
      /.*cloud.*/, /.*hosting.*/, /.*vpn.*/, /.*antivirus.*/,
      /.*meal.*kit.*/, /.*box.*/, /.*delivery.*/
    ];

    const SUBSCRIPTION_KEYWORDS = [
      'monthly', 'subscription', 'recurring', 'auto', 'plan',
      'premium', 'pro', 'plus', 'membership', 'renewal'
    ];

    const normalized = this.normalizeMerchant(merchantName);

    // Tier 1: Known services (+12 points)
    if (TIER_1_SUBSCRIPTIONS.some(service => normalized.includes(service))) {
      return { tier: 1, score: 12, reason: 'Known subscription service' };
    }

    // Tier 2: Likely subscription categories (+8 points)
    if (TIER_2_PATTERNS.some(pattern => pattern.test(normalized))) {
      return { tier: 2, score: 8, reason: 'Subscription category match' };
    }

    // Tier 3: Subscription keywords (+5 points)
    if (SUBSCRIPTION_KEYWORDS.some(keyword => normalized.includes(keyword))) {
      return { tier: 3, score: 5, reason: 'Subscription keyword match' };
    }

    return { tier: 0, score: 0, reason: 'No subscription indicators' };
  }

  // Enhanced rejection filters
  shouldRejectTransaction(transaction) {
    const HARD_REJECTIONS = {
      categories: ['transfer', 'atm', 'cash_advance', 'check', 'deposit'],
      merchant_patterns: [
        /^(irs|tax|dmv|court|government)/,
        /^(zelle|venmo|paypal|cashapp|cash app)/,
        /(mortgage|rent|loan payment)/,
        /(medical|hospital|urgent care|pharmacy)/,
        /(gas|gasoline|fuel|chevron|shell|exxon|bp)/,
        /(grocery|supermarket|walmart|target|costco)/
      ],
      amount_thresholds: {
        min: 0.50, // Avoid tiny transactions
        max_non_annual: 500, // Anything over $500 must be annual
        max_annual: 5000 // Hard cap even for annual
      }
    };

    const merchantName = (transaction.merchantName || transaction.name || '').toLowerCase();
    const amount = Math.abs(transaction.amount);
    const category = (transaction.category && transaction.category[0]) ? transaction.category[0].toLowerCase() : '';

    // Hard rejections
    if (HARD_REJECTIONS.categories.includes(category)) {
      return { reject: true, reason: `Category rejection: ${category}` };
    }

    if (HARD_REJECTIONS.merchant_patterns.some(pattern => pattern.test(merchantName))) {
      return { reject: true, reason: `Merchant pattern rejection` };
    }

    if (amount < HARD_REJECTIONS.amount_thresholds.min) {
      return { reject: true, reason: `Amount too small: $${amount}` };
    }

    if (amount > HARD_REJECTIONS.amount_thresholds.max_annual) {
      return { reject: true, reason: `Amount too large: $${amount}` };
    }

    return { reject: false, reason: 'Passed rejection filters' };
  }

  // Analyze transactions to identify subscriptions
  async analyzeSubscriptions(accessToken, monthsBack = 3) {
    const startTime = Date.now();
    try {
      console.log(`📊 Starting bucket-based subscription analysis...`);

      // Get all accounts and transactions
      const accountsResponse = await this.getAccounts(accessToken);
      const allAccountIds = accountsResponse.map(account => account.account_id);
      console.log(`🏦 Found ${allAccountIds.length} accounts`);

      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - monthsBack);

      const transactions = await this.getTransactions(
        accessToken,
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0],
        allAccountIds
      );

      console.log(`✅ Fetched ${transactions.length} transactions`);

      // Filter for recurring payments using bucket-based algorithm
      const subscriptions = this.filterForRecurringPayments(transactions, endDate);

      const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`✅ Bucket-based analysis complete! Found ${subscriptions.length} subscriptions in ${totalTime}s`);

      return subscriptions.sort((a, b) => b.amount - a.amount);
    } catch (error) {
      console.error('Error analyzing subscriptions:', error);
      throw new Error('Failed to analyze subscriptions');
    }
  }

  // NEW: Bucket-based subscription detection algorithm
  filterForRecurringPayments(transactions, today) {
    const CUTOFF_DATE = 65;
    const DATE_GRACE_PERIOD = [28, 29, 30, 31, 32, 33];
    const PRICE_CUTOFF_THRESHOLD = 0.1;

    console.log(`🔍 Starting bucket-based filtering with ${transactions.length} transactions`);

    // Helper functions
    const condenseTransaction = (transaction) => ({
      _id: this.generateId(),
      transaction_id: transaction.transaction_id,
      amount: Math.abs(transaction.amount) * 100, // Convert to cents
      name: transaction.name || '',
      date: transaction.date,
      merchantName: transaction.merchantName || transaction.merchant_name || transaction.name || ''
    });

    const calculateOffset = (transaction) => {
      const paymentDate = new Date(transaction.date);
      const todayDate = new Date(today);
      return Math.floor((todayDate - paymentDate) / (1000 * 60 * 60 * 24));
    };

    // Filter outgoing transactions and condense
    const outgoingTransactions = transactions
      .filter(t => t.amount > 0 && !t.pending) // Positive = outgoing in Plaid
      .map(condenseTransaction);

    console.log(`💰 Filtered to ${outgoingTransactions.length} outgoing transactions`);

    // Create buckets for 65 days
    const buckets = Array.from({ length: CUTOFF_DATE }, () => ({
      transactions: [],
      potentialRelatedTransactions: []
    }));

    // Remove duplicates by transaction_id - this was breaking the algorithm
    // const uniqueTransactions = this.findUniqueTransactions(outgoingTransactions);
    const uniqueTransactions = outgoingTransactions;
    console.log(`📋 Found ${uniqueTransactions.length} unique transactions`);

    // Populate buckets
    uniqueTransactions.forEach(transaction => {
      const offset = calculateOffset(transaction);

      if (offset >= CUTOFF_DATE) return; // Too old

      buckets[offset].transactions.push(transaction.transaction_id);

      // Add to potential related buckets (28-33 days ago)
      DATE_GRACE_PERIOD.forEach(graceDays => {
        const index = offset - graceDays;
        if (index >= 0) {
          buckets[index].potentialRelatedTransactions.push(transaction.transaction_id);
        }
      });
    });

    // Create transaction map for fast lookup
    const transactionsMap = {};
    uniqueTransactions.forEach(t => {
      transactionsMap[t.transaction_id] = t;
    });

    // Find matches
    const allMatches = [];
    buckets.forEach(bucket => {
      const currentTransactions = bucket.transactions.map(id => transactionsMap[id]);
      const potentialTransactions = bucket.potentialRelatedTransactions.map(id => transactionsMap[id]);

      const matches = this.comparePotentialRelatedTransactions(currentTransactions, potentialTransactions);
      allMatches.push(...matches.filter(match => match));
    });

    console.log(`🔗 Found ${allMatches.length} transaction matches`);

    // Link matches into subscription chains
    const linkedMatches = this.linkMatches(allMatches);
    console.log(`⛓️  Created ${linkedMatches.length} subscription chains`);

    // Convert to subscription format
    const subscriptions = linkedMatches.map(match => this.createSubscription(match));

    return subscriptions;
  }

  // Helper method to generate IDs
  generateId() {
    return Math.random().toString(36).substring(2, 11);
  }

  // Remove duplicate transactions
  findUniqueTransactions(transactions) {
    const seen = new Set();
    return transactions.filter(transaction => {
      if (seen.has(transaction.transaction_id)) return false;

      // Basic filtering
      if (transaction.amount <= 0) return false;

      seen.add(transaction.transaction_id);
      return true;
    });
  }

  // Geometric price comparison (10% tolerance)
  comparePriceDifferenceThreshold(a, b) {
    const geometricAvg = Math.sqrt(a * b);
    const min = Math.min(a, b);
    return 1 - min / geometricAvg <= 0.1; // 10% tolerance
  }

  // Character-based name similarity
  compareNameSimilarity(nameA, nameB) {
    const aNormalized = nameA.toLowerCase().trim();
    const bNormalized = nameB.toLowerCase().trim();

    const minLength = Math.min(aNormalized.length, bNormalized.length);
    if (minLength <= 3) return aNormalized === bNormalized;

    // Find divergence point
    let stoppingIndex = 0;
    for (let i = 0; i < minLength; i++) {
      if (aNormalized[i] !== bNormalized[i]) break;
      stoppingIndex = i;
    }

    // Need at least 3 matching characters for longer names
    return stoppingIndex >= 3;
  }

  // Compare current transactions with potential matches
  comparePotentialRelatedTransactions(currentTransactions, potentialTransactions) {
    return currentTransactions.map(current => {
      const matches = potentialTransactions.filter(potential => {
        // Price similarity check
        if (!this.comparePriceDifferenceThreshold(current.amount, potential.amount)) {
          return false;
        }

        // Name similarity check
        if (!this.compareNameSimilarity(current.name, potential.name)) {
          return false;
        }

        return true;
      });

      if (matches.length === 0) return null;

      // If multiple matches, pick the best one (for now, just the first)
      return {
        current: current,
        related: matches[0]
      };
    });
  }

  // Link matches into chains
  linkMatches(matches) {
    const chains = [];
    const processed = new Set();

    matches.forEach(match => {
      if (processed.has(match.current.transaction_id)) return;

      const chain = {
        current: match.current,
        related: [match.related]
      };

      processed.add(match.current.transaction_id);
      processed.add(match.related.transaction_id);

      chains.push(chain);
    });

    return chains;
  }

  // Convert match chain to subscription object
  createSubscription(matchChain) {
    const current = matchChain.current;
    const related = matchChain.related;

    // Calculate average amount
    const allAmounts = [current.amount, ...related.map(r => r.amount)];
    const avgAmount = allAmounts.reduce((sum, amt) => sum + amt, 0) / allAmounts.length;

    // Determine frequency based on time gap
    const currentDate = new Date(current.date);
    const relatedDate = new Date(related[0].date);
    const daysDiff = Math.abs((currentDate - relatedDate) / (1000 * 60 * 60 * 24));

    let frequency = 'monthly';
    if (daysDiff >= 25 && daysDiff <= 35) frequency = 'monthly';
    else if (daysDiff >= 85 && daysDiff <= 95) frequency = 'quarterly';
    else if (daysDiff >= 360 && daysDiff <= 370) frequency = 'annual';

    // Use merchant name if available, otherwise clean up the transaction name
    const displayName = current.merchantName || this.cleanMerchantName(current.name);

    console.log('🏷️  Debug merchant name:', {
      merchantName: current.merchantName,
      transactionName: current.name,
      displayName: displayName
    });

    return {
      id: `bucket-${this.generateId()}`,
      name: displayName,
      merchantName: displayName,
      amount: avgAmount / 100, // Convert back to dollars
      frequency: frequency,
      nextCharge: this.calculateNextCharge([relatedDate, currentDate], daysDiff),
      category: this.categorizeSubscription(displayName),
      status: 'active',
      source: 'plaid-bucket',
      transactionCount: related.length + 1,
      confidence: 0.8, // Default confidence for bucket matches
      logo: null,
      cleanName: null,
      domainName: null
    };
  }

  // Clean up merchant names for better display
  cleanMerchantName(rawName) {
    if (!rawName) return 'Unknown Merchant';

    // Extract merchant name from common transaction patterns
    let cleaned = rawName;

    // Remove common ACH/transaction prefixes and IDs
    cleaned = cleaned.replace(/^(ACH|CHECKCARD|DEBIT|CREDIT)\s+/i, '');
    cleaned = cleaned.replace(/\s+DES:[^:]+/gi, ''); // Remove "DES:Premium" type stuff
    cleaned = cleaned.replace(/\s+ID:[A-Z0-9-]+/gi, ''); // Remove "ID:ST-P6G0B6S4R6F0"
    cleaned = cleaned.replace(/\s+INDN:[^:]+/gi, ''); // Remove "INDN:ROCKET MONEY INC"
    cleaned = cleaned.replace(/\s+CO\s+ID:[^:]+/gi, ''); // Remove "CO ID:XXXXX48598"
    cleaned = cleaned.replace(/\s+(CCD|PPD|WEB)$/gi, ''); // Remove transaction codes
    cleaned = cleaned.replace(/\s+ON\s+\d{2}\/\d{2}$/gi, ''); // Remove "ON 08/01"

    // Extract the main merchant part (usually at the beginning)
    const parts = cleaned.split(/\s+/);
    if (parts.length >= 2) {
      // For names like "ROCKET MONEY", keep first two words
      if (parts[0].length > 2 && parts[1].length > 2) {
        cleaned = `${parts[0]} ${parts[1]}`;
      }
    }

    // Capitalize properly
    cleaned = cleaned.toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    return cleaned.trim() || 'Unknown Merchant';
  }

  // Determine subscription frequency based on interval
  determineFrequency(avgInterval) {
    if (avgInterval <= 7) return 'Weekly';
    if (avgInterval <= 35) return 'Monthly';
    if (avgInterval <= 100) return 'Quarterly';
    return 'Yearly';
  }

  // Calculate next charge date
  calculateNextCharge(dates, avgInterval) {
    const lastDate = dates[dates.length - 1];
    const nextDate = new Date(lastDate);
    nextDate.setDate(nextDate.getDate() + avgInterval);
    return nextDate.toISOString().split('T')[0];
  }

  // Check if merchant name looks like a subscription service
  isSubscriptionLikeMerchant(name) {
    if (!name) return false;

    const subscriptionKeywords = [
      'netflix', 'spotify', 'apple', 'google', 'amazon', 'microsoft',
      'adobe', 'dropbox', 'slack', 'zoom', 'github', 'figma',
      'subscription', 'monthly', 'premium', 'pro', 'plus',
      'streaming', 'cloud', 'software', 'app', 'service'
    ];

    const lowerName = name.toLowerCase();
    return subscriptionKeywords.some(keyword => lowerName.includes(keyword));
  }

  // Map Plaid categories to our subscription categories
  mapCategory(plaidCategories) {
    if (!plaidCategories || plaidCategories.length === 0) return 'Other';

    const categoryMap = {
      'Recreation': 'Entertainment',
      'Food and Drink': 'Food & Drink',
      'Shops': 'Shopping',
      'Service': 'Utilities',
      'Transportation': 'Transportation',
      'Healthcare': 'Health & Fitness',
      'Payment': 'Financial',
    };

    const primaryCategory = plaidCategories[0];
    return categoryMap[primaryCategory] || 'Other';
  }

  // Get institution information
  async getInstitution(institutionId) {
    try {
      const request = {
        institution_id: institutionId,
        country_codes: ['US'],
      };

      const response = await plaidClient.institutionsGetById(request);
      return {
        id: response.data.institution.institution_id,
        name: response.data.institution.name,
        logo: response.data.institution.logo,
        colors: response.data.institution.primary_color,
      };
    } catch (error) {
      console.error('Error getting institution:', error);
      return null;
    }
  }

  // Categorize subscription based on merchant name
  categorizeSubscription(merchantName) {
    if (!merchantName) return 'Other';

    const name = merchantName.toLowerCase();

    // Entertainment & Media
    if (name.includes('netflix') || name.includes('spotify') || name.includes('disney') ||
        name.includes('hulu') || name.includes('youtube') || name.includes('apple music') ||
        name.includes('amazon prime') || name.includes('hbo') || name.includes('paramount')) {
      return 'Entertainment';
    }

    // Software & Tools
    if (name.includes('adobe') || name.includes('microsoft') || name.includes('google') ||
        name.includes('dropbox') || name.includes('slack') || name.includes('zoom') ||
        name.includes('github') || name.includes('figma') || name.includes('notion')) {
      return 'Software & Tools';
    }

    // Utilities & Services
    if (name.includes('phone') || name.includes('mobile') || name.includes('internet') ||
        name.includes('electric') || name.includes('gas') || name.includes('water') ||
        name.includes('utility') || name.includes('verizon') || name.includes('att') ||
        name.includes('comcast') || name.includes('xfinity')) {
      return 'Utilities';
    }

    // Health & Fitness
    if (name.includes('gym') || name.includes('fitness') || name.includes('health') ||
        name.includes('medical') || name.includes('insurance') || name.includes('wellness')) {
      return 'Health & Fitness';
    }

    // Food & Drink
    if (name.includes('coffee') || name.includes('meal') || name.includes('food') ||
        name.includes('restaurant') || name.includes('delivery') || name.includes('uber eats') ||
        name.includes('doordash') || name.includes('grubhub')) {
      return 'Food & Drink';
    }

    // Transportation
    if (name.includes('uber') || name.includes('lyft') || name.includes('transit') ||
        name.includes('parking') || name.includes('transport')) {
      return 'Transportation';
    }

    return 'Other';
  }
}

export default new PlaidService();
