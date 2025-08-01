import React, { useState, useEffect, useCallback, useContext } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { 
  CreditCard, 
  Plus, 
  Loader2, 
  CheckCircle, 
  AlertCircle, 
  Trash2,
  RefreshCw,
  Building,
  DollarSign
} from 'lucide-react';
import plaidService from '../services/plaidService';
import { debugPlaidConfig } from '../debug/plaidDebug';
import SubscriptionContext from '../contexts/SubscriptionContext';

const BankConnection = ({ onSubscriptionsDetected, connectedAccounts, setConnectedAccounts }) => {
  const [linkToken, setLinkToken] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [detectedSubscriptions, setDetectedSubscriptions] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  
  // Access subscription context for clearing Plaid data
  const { clearPlaidSubscriptions } = useContext(SubscriptionContext);

  // Initialize Plaid Link
  useEffect(() => {
    initializePlaidLink();
  }, []);

  const initializePlaidLink = async () => {
    try {
      setIsLoading(true);
      
      // Debug configuration
      const config = debugPlaidConfig();
      console.log('Plaid Configuration Debug:', config);
      
      if (!config.isConfigured) {
        throw new Error('Plaid credentials are not properly configured. Please check your .env file.');
      }
      
      const linkTokenData = await plaidService.createLinkToken();
      setLinkToken(linkTokenData.link_token);
      setError(null); // Clear any previous errors
    } catch (error) {
      console.error('Link token creation failed:', error);
      
      // More specific error messages
      if (error.message.includes('credentials')) {
        setError('Plaid credentials missing or invalid. Please check your .env file contains VITE_PLAID_CLIENT_ID, VITE_PLAID_SECRET, and VITE_PLAID_ENV.');
      } else if (error.response?.data?.error_code) {
        const plaidError = error.response.data;
        setError(`Plaid API Error: ${plaidError.error_message} (${plaidError.error_code})`);
      } else {
        setError(`Failed to initialize bank connection: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle successful Plaid Link connection
  const onSuccess = useCallback(async (public_token, metadata) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Exchange public token for access token
      const { accessToken, itemId } = await plaidService.exchangePublicToken(public_token);
      
      // Get account information
      const accounts = await plaidService.getAccounts(accessToken);
      
      // Store the connection
      const newConnection = {
        id: itemId,
        accessToken,
        institutionId: metadata.institution.institution_id,
        institutionName: metadata.institution.name,
        accounts: accounts,
        connectedAt: new Date().toISOString(),
      };

      const updatedConnections = [...connectedAccounts, newConnection];
      setConnectedAccounts(updatedConnections);
      
      // Save to localStorage for persistence
      localStorage.setItem('plaidConnections', JSON.stringify(updatedConnections));
      
      // Automatically analyze subscriptions for the new connection
      await analyzeSubscriptions(accessToken, newConnection.institutionName);
      
    } catch (error) {
      setError('Failed to connect your bank account. Please try again.');
      console.error('Connection failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [connectedAccounts, setConnectedAccounts]);

  // Handle Plaid Link events
  const onEvent = useCallback((eventName, metadata) => {
    console.log('Plaid Link Event:', eventName, metadata);
  }, []);

  // Handle Plaid Link exit
  const onExit = useCallback((err, metadata) => {
    if (err) {
      console.error('Plaid Link Exit Error:', err);
      setError('Bank connection was cancelled or failed.');
    }
  }, []);

  // Configure Plaid Link
  const config = {
    token: linkToken,
    onSuccess,
    onEvent,
    onExit,
  };

  const { open, ready } = usePlaidLink(config);

  // Analyze subscriptions for a connected account
  const analyzeSubscriptions = async (accessToken, institutionName) => {
    const startTime = Date.now();
    try {
      setIsAnalyzing(true);
      setError(null);
      
      // Show analysis start notification
      console.log(`🔍 Starting subscription analysis for ${institutionName}...`);
      
      const subscriptions = await plaidService.analyzeSubscriptions(accessToken, 24);
      
      // Calculate analysis time
      const analysisTime = ((Date.now() - startTime) / 1000).toFixed(1);
      
      if (subscriptions.length > 0) {
        setDetectedSubscriptions(subscriptions);
        onSubscriptionsDetected(subscriptions);
        
        // Show success notification with timing
        console.log(`✅ Analysis complete! Found ${subscriptions.length} subscriptions in ${analysisTime}s`);
        
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-green-500 text-white p-4 rounded-lg shadow-lg z-50';
        notification.innerHTML = `
          <div class="flex items-center space-x-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
            <div>
              <div>Found ${subscriptions.length} subscriptions from ${institutionName}!</div>
              <div class="text-sm opacity-90">Analysis completed in ${analysisTime}s</div>
            </div>
          </div>
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => {
          document.body.removeChild(notification);
        }, 5000);
      }
    } catch (error) {
      console.error('Subscription analysis failed:', error);
      
      // Handle specific Plaid errors
      if (error.code === 'PRODUCT_NOT_READY') {
        setError(error.message || 'Your bank account data is still being processed. Please wait 2-3 minutes and try again. This is normal for newly connected accounts.');
      } else if (error.code === 'ITEM_LOGIN_REQUIRED') {
        setError(error.message || 'Please reconnect your bank account. Your login credentials may have changed.');
      } else if (error.message && error.message.includes('PRODUCT_NOT_READY')) {
        // Fallback for string matching if code isn't set
        setError('Your bank account data is still being processed. Please wait 2-3 minutes and try again. This is normal for newly connected accounts.');
      } else {
        setError(error.message || 'Failed to analyze subscriptions. Please try again.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Remove a connected account
  const removeConnection = (connectionId) => {
    const updatedConnections = connectedAccounts.filter(conn => conn.id !== connectionId);
    setConnectedAccounts(updatedConnections);
    localStorage.setItem('plaidConnections', JSON.stringify(updatedConnections));
    
    // Clear all Plaid subscription data when disconnecting bank account
    clearPlaidSubscriptions();
    
    console.log(`🗑️ Removed bank connection ${connectionId} and cleared all Plaid subscription data`);
  };

  // Re-analyze subscriptions for existing connection
  const reAnalyzeConnection = async (connection) => {
    await analyzeSubscriptions(connection.accessToken, connection.institutionName);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Connect Your Bank</h2>
        <p className="text-gray-600 mt-2">
          Securely connect your bank account to automatically detect and track your subscriptions
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="text-red-500" size={20} />
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Connect New Bank Button */}
      <div className="flex justify-center">
        <button
          onClick={() => open()}
          disabled={!ready || isLoading}
          className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <Plus size={20} />
          )}
          <span>
            {isLoading ? 'Connecting...' : 'Connect Bank Account'}
          </span>
        </button>
      </div>

      {/* Connected Accounts */}
      {connectedAccounts.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Connected Accounts</h3>
          
          {connectedAccounts.map((connection) => (
            <div key={connection.id} className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 p-2 rounded-full">
                    <Building className="text-green-600" size={20} />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {connection.institutionName}
                    </h4>
                    <p className="text-sm text-gray-500">
                      {connection.accounts.length} account{connection.accounts.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => reAnalyzeConnection(connection)}
                    disabled={isAnalyzing}
                    className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 p-2 rounded"
                    title="Re-analyze subscriptions"
                  >
                    {isAnalyzing ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : (
                      <RefreshCw size={16} />
                    )}
                  </button>
                  
                  <button
                    onClick={() => removeConnection(connection.id)}
                    className="text-red-600 hover:text-red-700 p-2 rounded"
                    title="Remove connection"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              {/* Account Details */}
              <div className="mt-4 space-y-2">
                {connection.accounts.map((account) => (
                  <div key={account.id} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                    <div className="flex items-center space-x-2">
                      <CreditCard size={16} className="text-gray-500" />
                      <span className="text-sm font-medium">{account.name}</span>
                      <span className="text-xs text-gray-500">••••{account.mask}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      <DollarSign size={14} />
                      <span>${account.balance?.toFixed(2) || '0.00'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Analysis Status */}
      {isAnalyzing && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Loader2 className="animate-spin text-blue-500" size={20} />
            <p className="text-blue-700">Analyzing your transactions to detect subscriptions...</p>
          </div>
        </div>
      )}

      {/* Recently Detected Subscriptions */}
      {detectedSubscriptions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Recently Detected Subscriptions</h3>
          <div className="grid gap-4">
            {detectedSubscriptions.slice(0, 3).map((subscription) => (
              <div key={subscription.id} className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="text-green-500" size={20} />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{subscription.name}</h4>
                    <p className="text-sm text-gray-600">
                      ${subscription.amount.toFixed(2)} • {subscription.frequency}
                    </p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {subscription.transactions} transactions found
                  </div>
                </div>
              </div>
            ))}
          </div>
          {detectedSubscriptions.length > 3 && (
            <p className="text-sm text-gray-500 text-center">
              And {detectedSubscriptions.length - 3} more subscriptions detected!
            </p>
          )}
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">How it works:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Securely connect your bank account through Plaid</li>
          <li>• We analyze your transaction history to identify recurring charges</li>
          <li>• Subscriptions are automatically detected and added to your dashboard</li>
          <li>• Your banking credentials are never stored on our servers</li>
        </ul>
      </div>
    </div>
  );
};

export default BankConnection;
