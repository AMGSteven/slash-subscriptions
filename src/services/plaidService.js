// Import statements removed - will be handled in frontend components

// Backend API configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

// Helper function to make API calls to our backend
const apiCall = async (endpoint, data = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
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
  async analyzeSubscriptions(accessToken, monthsBack = 6) {
    const startTime = Date.now();
    try {
      console.log(`📊 Starting subscription analysis for ${monthsBack} months of data...`);
      
      // Get all accounts first to ensure we're fetching from ALL accounts
      console.log('🏦 First, let\'s get all available accounts...');
      const accountsResponse = await this.getAccounts(accessToken);
      const allAccountIds = accountsResponse.map(account => account.account_id);
      console.log(`🏦 Found ${allAccountIds.length} accounts: ${allAccountIds.join(', ')}`);
      
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - monthsBack);
      
      console.log(`📅 Date range: ${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`);
      console.log(`🎯 Will fetch from ALL ${allAccountIds.length} accounts to maximize transaction count`);

      console.log(`📅 Fetching transactions from ${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`);
      const fetchStart = Date.now();
      
      const transactions = await this.getTransactions(
        accessToken,
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0],
        allAccountIds  // Pass ALL account IDs to maximize transaction fetch
      );
      
      const fetchTime = ((Date.now() - fetchStart) / 1000).toFixed(1);
      console.log(`✅ Fetched ${transactions.length} transactions in ${fetchTime}s`);
      
      const filterStart = Date.now();
      console.log(`🔍 Filtering outgoing transactions...`);

      // Debug: Show breakdown of transaction amounts
      const positiveTransactions = transactions.filter(t => t.amount > 0);
      const negativeTransactions = transactions.filter(t => t.amount < 0);
      const zeroTransactions = transactions.filter(t => t.amount === 0);
      
      console.log('📊 Transaction amount breakdown (PLAID LOGIC):');
      console.log(`  💸 Positive amounts (OUTGOING payments): ${positiveTransactions.length}`);
      console.log(`  💰 Negative amounts (INCOMING money): ${negativeTransactions.length}`);
      console.log(`  ⚪ Zero amounts: ${zeroTransactions.length}`);
      
      // Show sample of each type
      if (positiveTransactions.length > 0) {
        console.log(`  Sample positive transaction:`, { 
          name: positiveTransactions[0].name, 
          amount: positiveTransactions[0].amount, 
          merchantName: positiveTransactions[0].merchantName 
        });
      }
      if (negativeTransactions.length > 0) {
        console.log(`  Sample negative transaction:`, { 
          name: negativeTransactions[0].name, 
          amount: negativeTransactions[0].amount, 
          merchantName: negativeTransactions[0].merchantName 
        });
      }
      
      // Filter to only outgoing payments (debits) with enhanced rejection logic
      // CRITICAL FIX: In Plaid, POSITIVE amounts = money leaving account (outgoing payments)
      const outgoingTransactions = transactions.filter(transaction => {
        const isOutgoing = transaction.amount > 0;
        if (!isOutgoing) return false;
        
        // Apply enhanced rejection filters
        const rejectionResult = this.shouldRejectTransaction(transaction);
        if (rejectionResult.reject) {
          console.log(`🚫 Rejected transaction: ${transaction.name} - ${rejectionResult.reason}`);
          return false;
        }
        
        // Additional legacy filters for incoming payments
        const name = (transaction.merchantName || transaction.name || '').toLowerCase();
        const incomingKeywords = [
          'deposit', 'payroll', 'salary', 'wage', 'refund', 'return',
          'cashback', 'reward', 'rebate', 'credit', 'adjustment',
          'transfer from', 'zelle received', 'venmo payment from'
        ];
        
        const isIncomingPayment = incomingKeywords.some(keyword => name.includes(keyword));
        return !isIncomingPayment;
      });
      
      const filterTime = ((Date.now() - filterStart) / 1000).toFixed(1);
      console.log(`💰 Filtered to ${outgoingTransactions.length} outgoing transactions from ${transactions.length} total in ${filterTime}s`);
      
      const groupStart = Date.now();
      console.log(`🔍 Grouping transactions by merchant to detect patterns...`);
      
      // Group outgoing transactions by merchant/name using enhanced normalization
      const merchantGroups = {};
      
      outgoingTransactions.forEach(transaction => {
        const key = transaction.merchantName || transaction.name;
        const normalizedKey = this.normalizeMerchant(key);
        
        if (!merchantGroups[normalizedKey]) {
          merchantGroups[normalizedKey] = {
            originalName: key,
            normalizedName: normalizedKey,
            transactions: []
          };
        }
        merchantGroups[normalizedKey].transactions.push(transaction);
      });

      console.log(`🔍 Analyzing ${Object.keys(merchantGroups).length} merchant groups for subscription patterns...`);

      // Analyze each merchant group for subscription-like patterns
      const potentialSubscriptions = [];
      
      Object.entries(merchantGroups).forEach(([normalizedKey, group]) => {
        const { originalName, normalizedName, transactions } = group;
        
        // Skip if less than 2 transactions (can't determine pattern)
        if (transactions.length < 2) {
          console.log(`⚠️  Skipping ${originalName}: Only ${transactions.length} transaction(s)`);
          return;
        }

        // Analyze transaction patterns - use absolute values since amounts are negative
        const amounts = transactions.map(t => Math.abs(t.amount));
        const dates = transactions.map(t => new Date(t.date)).sort((a, b) => a - b); // Sort chronologically
        
        // Check amount consistency (subscription amounts should be relatively consistent)
        const avgAmount = amounts.reduce((sum, amt) => sum + amt, 0) / amounts.length;
        const amountVariance = amounts.reduce((sum, amt) => sum + Math.pow(amt - avgAmount, 2), 0) / amounts.length;
        const amountStdDev = Math.sqrt(amountVariance);
        const amountConsistency = 1 - (amountStdDev / avgAmount); // Higher = more consistent
        
        // Check timing consistency (subscriptions should have regular intervals)
        const intervals = [];
        for (let i = 1; i < dates.length; i++) {
          const daysDiff = (dates[i] - dates[i-1]) / (1000 * 60 * 60 * 24);
          intervals.push(daysDiff);
        }
        
        const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
        const intervalVariance = intervals.reduce((sum, interval) => sum + Math.pow(interval - avgInterval, 2), 0) / intervals.length;
        const intervalStdDev = Math.sqrt(intervalVariance);
        const timingConsistency = Math.max(0, 1 - (intervalStdDev / avgInterval)); // Higher = more consistent
        
        // Enhanced subscription likelihood scoring
        let subscriptionScore = 0;
        const scoreBreakdown = {};
        
        // 1. Merchant Intelligence (0-12 points)
        const merchantIntelligence = this.isKnownSubscriptionService(originalName);
        subscriptionScore += merchantIntelligence.score;
        scoreBreakdown.merchantScore = merchantIntelligence.score;
        scoreBreakdown.merchantReason = merchantIntelligence.reason;
        
        // 2. Enhanced interval detection with multi-pattern support (0-16 points)
        let intervalScore = 0;
        let detectedInterval = 'unknown';
        
        const INTERVAL_PATTERNS = [
          { name: 'weekly', days: 7, tolerance: 2, score: 8, minOccurrences: 3 },
          { name: 'bi-weekly', days: 14, tolerance: 2, score: 4, minOccurrences: 3 },
          { name: 'monthly', days: 30, tolerance: 5, score: 8, minOccurrences: 2 },
          { name: 'bi-monthly', days: 60, tolerance: 7, score: 4, minOccurrences: 2 },
          { name: 'quarterly', days: 90, tolerance: 5, score: 6, minOccurrences: 2 },
          { name: 'semi-annual', days: 180, tolerance: 10, score: 6, minOccurrences: 2 },
          { name: 'annual', days: 365, tolerance: 15, score: 6, minOccurrences: 2 }
        ];
        
        for (const pattern of INTERVAL_PATTERNS) {
          if (transactions.length >= pattern.minOccurrences &&
              avgInterval >= (pattern.days - pattern.tolerance) &&
              avgInterval <= (pattern.days + pattern.tolerance)) {
            intervalScore = pattern.score;
            detectedInterval = pattern.name;
            // Bonus points for multiple occurrences beyond minimum
            intervalScore += Math.min(8, (transactions.length - pattern.minOccurrences) * 2);
            break;
          }
        }
        
        subscriptionScore += intervalScore;
        scoreBreakdown.intervalScore = intervalScore;
        scoreBreakdown.detectedInterval = detectedInterval;
        
        // 3. Amount stability (0-8 points)
        let amountScore = 0;
        const coefficientOfVariation = amountStdDev / avgAmount;
        if (coefficientOfVariation < 0.05) amountScore = 8; // Perfect stability
        else if (coefficientOfVariation < 0.15) amountScore = 5; // Good stability
        else if (coefficientOfVariation < 0.30) amountScore = 2; // Moderate stability
        
        subscriptionScore += amountScore;
        scoreBreakdown.amountScore = amountScore;
        
        // 4. Timing consistency (0-10 points)
        const timingScore = Math.min(10, timingConsistency * 10);
        subscriptionScore += timingScore;
        scoreBreakdown.timingScore = timingScore;
        
        // Enhanced confidence levels based on new scoring system
        const CONFIDENCE_LEVELS = {
          HIGH: 25,      // Very confident subscription
          MEDIUM: 18,    // Likely subscription
          LOW: 12,       // Possible subscription
          NONE: 0        // Not a subscription
        };
        
        let confidence = 'NONE';
        if (subscriptionScore >= CONFIDENCE_LEVELS.HIGH) confidence = 'HIGH';
        else if (subscriptionScore >= CONFIDENCE_LEVELS.MEDIUM) confidence = 'MEDIUM';
        else if (subscriptionScore >= CONFIDENCE_LEVELS.LOW) confidence = 'LOW';
        
        console.log(`📊 ${originalName}: Score=${subscriptionScore.toFixed(1)} (${confidence}), Merchant=${scoreBreakdown.merchantScore}, Interval=${scoreBreakdown.intervalScore} (${detectedInterval}), Amount=${scoreBreakdown.amountScore}, Timing=${scoreBreakdown.timingScore}`);
        
        if (subscriptionScore >= CONFIDENCE_LEVELS.LOW) {
          // Use detected interval instead of calculating from average
          const frequency = detectedInterval !== 'unknown' ? detectedInterval : 'monthly';

          // Calculate next charge date
          const lastDate = dates[dates.length - 1]; // Most recent transaction
          const nextCharge = new Date(lastDate.getTime() + (avgInterval * 24 * 60 * 60 * 1000));

          potentialSubscriptions.push({
            id: `plaid-${normalizedKey}`,
            name: originalName,
            merchantName: originalName,
            amount: avgAmount,
            frequency: frequency,
            nextCharge: nextCharge.toISOString(),
            category: this.categorizeSubscription(originalName),
            status: 'active',
            source: 'plaid',
            transactionCount: transactions.length,
            confidence: Math.min(0.95, subscriptionScore / 100), // Convert score to confidence percentage
            subscriptionScore: subscriptionScore,
            avgInterval: avgInterval,
            amountConsistency: amountConsistency,
            timingConsistency: timingConsistency,
            logo: null, // Will be populated in frontend
            cleanName: null, // Will be populated in frontend
            domainName: null // Will be populated in frontend
          });
          
          console.log(`✅ SUBSCRIPTION DETECTED: ${originalName} (${frequency}, $${avgAmount.toFixed(2)})`);
        } else {
          console.log(`❌ Not a subscription: ${originalName} (score: ${subscriptionScore.toFixed(1)})`);
        }
      });
      
      console.log(`🎯 Identified ${potentialSubscriptions.length} potential subscriptions from ${outgoingTransactions.length} transactions`);
      
      const subscriptions = potentialSubscriptions;
      
      // Final timing summary
      const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`✅ Subscription analysis complete! Found ${subscriptions.length} subscriptions in ${totalTime}s total`);
      
      if (subscriptions.length > 0) {
        console.log(`📈 Top subscriptions found:`, subscriptions.slice(0, 3).map(s => ({ name: s.name, amount: s.amount, frequency: s.frequency })));
      }

      return subscriptions.sort((a, b) => b.amount - a.amount);
    } catch (error) {
      console.error('Error analyzing subscriptions:', error);
      throw new Error('Failed to analyze subscriptions');
    }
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
