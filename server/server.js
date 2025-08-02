const express = require('express');
const cors = require('cors');
const path = require('path');
const { Configuration, PlaidApi, PlaidEnvironments } = require('plaid');
const User = require('./models/User');
const { generateToken, authenticateToken, optionalAuth } = require('./middleware/auth');

// Load environment variables from parent directory
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Plaid configuration
const PLAID_CLIENT_ID = process.env.VITE_PLAID_CLIENT_ID;
const PLAID_SECRET = process.env.VITE_PLAID_SECRET;
const PLAID_ENV = process.env.VITE_PLAID_ENV || 'sandbox';

// Debug environment variables
console.log('🔍 Environment Variables Check:');
console.log('PLAID_CLIENT_ID:', PLAID_CLIENT_ID ? `Present (${PLAID_CLIENT_ID.substring(0, 8)}...)` : '❌ Missing');
console.log('PLAID_SECRET:', PLAID_SECRET ? `Present (${PLAID_SECRET.substring(0, 8)}...)` : '❌ Missing');
console.log('PLAID_ENV:', PLAID_ENV);

if (!PLAID_CLIENT_ID || !PLAID_SECRET) {
  console.error('❌ Missing Plaid credentials! Please check your .env file.');
  process.exit(1);
}

// Map environment string to Plaid environment
const getPlaidEnvironment = (env) => {
  const envMap = {
    'sandbox': PlaidEnvironments.sandbox,
    'development': PlaidEnvironments.development, 
    'production': PlaidEnvironments.production
  };
  
  const mappedEnv = envMap[env?.toLowerCase()];
  if (!mappedEnv) {
    console.warn(`⚠️  Unknown environment '${env}', defaulting to sandbox`);
    return PlaidEnvironments.sandbox;
  }
  
  console.log(`🌍 Using Plaid environment: ${env} → ${mappedEnv}`);
  return mappedEnv;
};

const configuration = new Configuration({
  basePath: getPlaidEnvironment(PLAID_ENV),
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': PLAID_CLIENT_ID,
      'PLAID-SECRET': PLAID_SECRET,
    },
  },
});

const plaidClient = new PlaidApi(configuration);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    environment: PLAID_ENV,
    timestamp: new Date().toISOString() 
  });
});

// ============================================
// AUTHENTICATION ENDPOINTS
// ============================================

// User registration
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    
    // Validation
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Please provide email, password, firstName, and lastName'
      });
    }
    
    if (password.length < 6) {
      return res.status(400).json({
        error: 'Password too short',
        message: 'Password must be at least 6 characters long'
      });
    }
    
    // Create user
    const user = await User.create({ email, password, firstName, lastName });
    
    // Generate JWT token
    const token = generateToken(user.id);
    
    console.log(`✅ User registered: ${email}`);
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user,
      token
    });
    
  } catch (error) {
    console.error('❌ Registration error:', error.message);
    
    if (error.message.includes('already exists')) {
      return res.status(409).json({
        error: 'User already exists',
        message: 'An account with this email already exists'
      });
    }
    
    res.status(500).json({
      error: 'Registration failed',
      message: 'Unable to create account. Please try again.'
    });
  }
});

// User login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error: 'Missing credentials',
        message: 'Please provide both email and password'
      });
    }
    
    // Validate credentials
    const user = await User.validatePassword(email, password);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }
    
    // Generate JWT token
    const token = generateToken(user.id);
    
    console.log(`✅ User logged in: ${email}`);
    
    res.json({
      success: true,
      message: 'Login successful',
      user,
      token
    });
    
  } catch (error) {
    console.error('❌ Login error:', error.message);
    res.status(500).json({
      error: 'Login failed',
      message: 'Unable to log in. Please try again.'
    });
  }
});

// Get current user profile (requires authentication)
app.get('/api/auth/profile', authenticateToken, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

// Update user profile (requires authentication)
app.put('/api/auth/profile', authenticateToken, (req, res) => {
  try {
    const { firstName, lastName, profile } = req.body;
    
    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (profile) updateData.profile = { ...req.user.profile, ...profile };
    
    const updatedUser = User.updateProfile(req.user.id, updateData);
    
    if (!updatedUser) {
      return res.status(404).json({
        error: 'User not found',
        message: 'Unable to update profile'
      });
    }
    
    console.log(`✅ Profile updated for user: ${req.user.email}`);
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });
    
  } catch (error) {
    console.error('❌ Profile update error:', error.message);
    res.status(500).json({
      error: 'Profile update failed',
      message: 'Unable to update profile. Please try again.'
    });
  }
});

// Logout endpoint (client-side token cleanup)
app.post('/api/auth/logout', authenticateToken, (req, res) => {
  console.log(`✅ User logged out: ${req.user.email}`);
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// Create link token (requires authentication)
app.post('/api/plaid/create-link-token', authenticateToken, async (req, res) => {
  try {
    // Validate that user is properly set by auth middleware
    if (!req.user || !req.user.id) {
      console.error('❌ Plaid Link Token Error - req.user not properly set:', req.user);
      return res.status(500).json({
        error: 'Authentication error',
        message: 'User authentication failed - please try logging in again'
      });
    }

    const userId = String(req.user.id); // Convert to string as required by Plaid
    console.log('🔗 Creating Plaid link token for user:', { userId, email: req.user.email });

    const configs = {
      user: {
        client_user_id: userId,
      },
      client_name: 'Subscription Tracker',
      products: ['transactions'],
      country_codes: ['US'],
      language: 'en',
      account_filters: {
        depository: {
          account_subtypes: ['checking', 'savings'],
        },
      },
    };

    console.log('📝 Creating link token with environment:', PLAID_ENV);
    const createTokenResponse = await plaidClient.linkTokenCreate(configs);
    console.log('✅ Link token created successfully');
    res.json(createTokenResponse.data);
  } catch (error) {
    console.error('❌ Error creating link token:', error.response?.data || error.message);
    
    // Provide helpful error messages
    if (error.response?.data?.error_code === 'INVALID_API_KEYS') {
      console.log('💡 Troubleshooting suggestions:');
      console.log('1. Check if your credentials are for the correct environment:');
      console.log(`   Current environment: ${PLAID_ENV}`);
      console.log('2. Verify credentials in Plaid Dashboard:');
      console.log('   - Sandbox: https://dashboard.plaid.com/team/keys');
      console.log('   - Development: Use development keys for development env');
      console.log('3. Make sure there are no extra spaces or quotes in .env file');
      console.log('4. Try different environment values: sandbox, development');
    }
    
    res.status(500).json({ 
      error: 'Failed to create link token',
      details: error.response?.data?.error_message || error.message,
      code: error.response?.data?.error_code
    });
  }
});

// Exchange public token for access token (requires authentication)
app.post('/api/plaid/exchange-public-token', authenticateToken, async (req, res) => {
  try {
    const { public_token } = req.body;
    
    const request = {
      public_token: public_token,
    };

    const response = await plaidClient.itemPublicTokenExchange(request);
    res.json({
      access_token: response.data.access_token,
      item_id: response.data.item_id,
    });
  } catch (error) {
    console.error('Error exchanging public token:', error);
    res.status(500).json({ 
      error: 'Failed to exchange public token',
      details: error.response?.data || error.message 
    });
  }
});

// Get accounts (requires authentication)
app.post('/api/plaid/accounts', authenticateToken, async (req, res) => {
  try {
    const { access_token } = req.body;
    
    const request = {
      access_token: access_token,
    };

    const response = await plaidClient.accountsGet(request);
    const accounts = response.data.accounts.map(account => ({
      id: account.account_id,
      name: account.name,
      type: account.type,
      subtype: account.subtype,
      balance: account.balances.current,
      availableBalance: account.balances.available,
      mask: account.mask,
    }));
    
    res.json({ accounts });
  } catch (error) {
    console.error('Error getting accounts:', error);
    res.status(500).json({ 
      error: 'Failed to get accounts',
      details: error.response?.data || error.message 
    });
  }
});

// Get transactions (requires authentication)
app.post('/api/plaid/transactions', authenticateToken, async (req, res) => {
  try {
    const { access_token, start_date, end_date, account_ids } = req.body;
    
    console.log('📊 Fetching transactions:', {
      start_date,
      end_date,
      account_ids: account_ids ? account_ids.length : 'all'
    });
    
    // Fetch ALL transactions with proper pagination
    console.log('🔄 Fetching ALL transactions with DETAILED pagination...');
    
    let allTransactions = [];
    let offset = 0;
    let totalTransactions = 0;
    const count = 500; // Maximum per request
    let hasMore = true;
    let batchCount = 0;
    const maxBatches = 50; // Safety limit - 25,000 transactions max
    
    while (hasMore && batchCount < maxBatches) {
      const request = {
        access_token: access_token,
        start_date: start_date,
        end_date: end_date,
        options: {
          count: count,
          offset: offset
        }
      };

      // Note: Removing account_ids filtering for now to avoid UNKNOWN_FIELDS error
      // Plaid will return transactions from all accounts by default
      // if (account_ids && account_ids.length > 0) {
      //   request.account_ids = account_ids;
      // }
      
      batchCount++;
      console.log(`📋 BATCH ${batchCount}: Fetching transactions ${offset + 1} to ${offset + count} (offset: ${offset})`);
      
      try {
        const batchResponse = await plaidClient.transactionsGet(request);
        const batchTransactions = batchResponse.data.transactions;
        totalTransactions = batchResponse.data.total_transactions;
        
        console.log(`✅ BATCH ${batchCount} RESULT: Got ${batchTransactions.length} transactions`);
        console.log(`📊 TOTAL AVAILABLE: ${totalTransactions} transactions`);
        
        if (batchTransactions.length === 0) {
          console.log('⚠️ No more transactions returned, stopping pagination.');
          break;
        }
        
        allTransactions = allTransactions.concat(batchTransactions);
        offset += count;
        
        // Stop if we got fewer transactions than requested (no more data)
        // or if we've reached the total
        hasMore = batchTransactions.length === count && allTransactions.length < totalTransactions;
        
        console.log(`📊 CUMULATIVE PROGRESS: ${allTransactions.length}/${totalTransactions} transactions fetched`);
        
        if (allTransactions.length >= totalTransactions) {
          console.log('🎯 Reached total transaction count, stopping.');
          break;
        }
        
      } catch (error) {
        console.error(`❌ Error in batch ${batchCount}:`, error.response?.data || error.message);
        break;
      }
    }
    
    if (batchCount >= maxBatches) {
      console.log(`⚠️ Reached maximum batch limit (${maxBatches}), stopping pagination.`);
    }
    
    console.log(`🎉 PAGINATION COMPLETE: Fetched ${allTransactions.length} out of ${totalTransactions} total transactions in ${batchCount} batches!`);
    
    // Create response object with all transactions
    const response = { data: { transactions: allTransactions, total_transactions: totalTransactions } };
    
    // Log raw Plaid transaction structure first
    console.log('🔍 Raw Plaid transaction structure (first transaction):');
    if (response.data.transactions.length > 0) {
      console.log(JSON.stringify(response.data.transactions[0], null, 2));
    }
    
    const transactions = response.data.transactions.map(transaction => ({
      id: transaction.transaction_id,
      accountId: transaction.account_id,
      amount: transaction.amount, // Keep original amount (positive or negative)
      date: transaction.date,
      name: transaction.name,
      merchantName: transaction.merchant_name,
      category: transaction.category,
      subcategory: transaction.category?.[1] || null,
      logo: transaction.logo_url,
    }));
    
    console.log(`✅ Retrieved ${transactions.length} transactions`);
    
    // Log transaction amount distribution
    const positiveAmounts = transactions.filter(t => t.amount > 0);
    const negativeAmounts = transactions.filter(t => t.amount < 0);
    console.log(`💰 Transaction breakdown (PLAID LOGIC): ${positiveAmounts.length} positive (OUTGOING), ${negativeAmounts.length} negative (INCOMING)`);
    
    console.log('📋 Sample positive transactions (income):', transactions.filter(t => t.amount > 0).slice(0, 3).map(t => ({ name: t.name, amount: t.amount, date: t.date })));
    console.log('📋 Sample negative transactions (expenses):', transactions.filter(t => t.amount < 0).slice(0, 3).map(t => ({ name: t.name, amount: t.amount, date: t.date })));
    
    // Log full transaction structure to see available fields
    console.log('🔍 Full transaction object structure (first transaction):');
    if (transactions.length > 0) {
      console.log(JSON.stringify(transactions[0], null, 2));
    }
    
    res.json({ transactions });
  } catch (error) {
    console.error('Error getting transactions:', error);
    
    // Handle specific Plaid errors
    const plaidError = error.response?.data;
    if (plaidError?.error_code === 'PRODUCT_NOT_READY') {
      console.log('⏳ Bank account data is still syncing. This is normal for newly connected accounts.');
      return res.status(400).json({ 
        error: 'PRODUCT_NOT_READY',
        message: 'Your bank account data is still being processed. Please wait a few minutes and try again.',
        details: 'This typically takes 1-3 minutes for newly connected accounts.',
        retry: true
      });
    }
    
    if (plaidError?.error_code === 'ITEM_LOGIN_REQUIRED') {
      return res.status(400).json({ 
        error: 'ITEM_LOGIN_REQUIRED',
        message: 'Please reconnect your bank account. Your login credentials may have changed.',
        retry: false
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to get transactions',
      details: plaidError?.error_message || error.message,
      code: plaidError?.error_code
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Plaid backend server running on port ${PORT}`);
  console.log(`📊 Environment: ${PLAID_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
});
