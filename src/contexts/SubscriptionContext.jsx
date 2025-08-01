import React, { createContext, useContext, useState, useEffect } from 'react';
import { subscriptions as mockSubscriptions } from '../data/mockData';
import subscriptionEnhancementService from '../services/subscriptionEnhancementService.js';

const SubscriptionContext = createContext();

export const useSubscriptions = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscriptions must be used within a SubscriptionProvider');
  }
  return context;
};

export const SubscriptionProvider = ({ children }) => {
  const [manualSubscriptions, setManualSubscriptions] = useState([]);
  const [connectedAccounts, setConnectedAccounts] = useState([]);
  const [plaidSubscriptions, setPlaidSubscriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load saved data on startup
  useEffect(() => {
    // Load connected accounts
    const savedConnections = localStorage.getItem('plaidConnections');
    if (savedConnections) {
      try {
        const connections = JSON.parse(savedConnections);
        setConnectedAccounts(connections);
      } catch (error) {
        console.error('Failed to load saved connections:', error);
      }
    }

    // Load Plaid subscriptions
    const savedPlaidSubs = localStorage.getItem('plaidSubscriptions');
    if (savedPlaidSubs) {
      try {
        const plaidSubs = JSON.parse(savedPlaidSubs);
        setPlaidSubscriptions(plaidSubs);
        
        // Enhance subscriptions that don't have logos yet
        const needsEnhancement = plaidSubs.filter(sub => !sub.logo || !sub.cleanName);
        if (needsEnhancement.length > 0) {
          console.log(`🎨 Enhancing ${needsEnhancement.length} existing subscriptions...`);
          subscriptionEnhancementService.enhanceSubscriptions(needsEnhancement)
            .then(enhanced => {
              const enhancedMap = new Map(enhanced.map(sub => [sub.id, sub]));
              const updated = plaidSubs.map(sub => enhancedMap.get(sub.id) || sub);
              setPlaidSubscriptions(updated);
              localStorage.setItem('plaidSubscriptions', JSON.stringify(updated));
            })
            .catch(error => {
              console.error('Failed to enhance existing subscriptions:', error);
            });
        }
      } catch (error) {
        console.error('Failed to load saved Plaid subscriptions:', error);
      }
    }
    
    // Load manual subscriptions
    const savedManualSubs = localStorage.getItem('manualSubscriptions');
    if (savedManualSubs) {
      try {
        const manualSubs = JSON.parse(savedManualSubs);
        setManualSubscriptions(manualSubs);
      } catch (error) {
        console.error('Failed to load saved manual subscriptions:', error);
      }
    }
  }, []);

  // ONLY REAL DATA MODE - No demo mode exists
  // Always show real detected subscriptions + manual subscriptions
  // Never show mock data under any circumstances
  const hasBankConnected = connectedAccounts.length > 0;
  const hasDetectedSubscriptions = plaidSubscriptions.length > 0;
  const hasRealData = hasBankConnected;
  
  // ALWAYS show only real data: detected + manual subscriptions
  const displaySubscriptions = [...manualSubscriptions, ...plaidSubscriptions];
  
  console.log(`📊 REAL DATA ONLY: ${plaidSubscriptions.length} detected + ${manualSubscriptions.length} manual = ${displaySubscriptions.length} total`);
  console.log('🚫 Mock data permanently disabled');
    
  console.log(`📊 Subscription Context: Real Data Only Mode`, {
    hasBankConnected,
    hasDetectedSubscriptions,
    plaidSubscriptions: plaidSubscriptions.length,
    manualSubscriptions: manualSubscriptions.length,
    mockSubscriptions: (!hasDetectedSubscriptions && !hasBankConnected) ? mockSubscriptions.length : 0,
    totalDisplayed: displaySubscriptions.length
  });
  
  // Debug: Log actual subscription data
  console.log('🔍 Debug - Actual Subscription Data:', {
    plaidSubscriptions: plaidSubscriptions.map(s => ({ name: s.name, amount: s.amount, source: 'plaid' })),
    manualSubscriptions: manualSubscriptions.map(s => ({ name: s.name, amount: s.amount, source: 'manual' })),
    displaySubscriptions: displaySubscriptions.map(s => ({ name: s.name, amount: s.amount, source: s.source || 'unknown' }))
  });
  
  // Clear old cached data function
  const clearCachedSubscriptions = () => {
    console.log('🧹 Clearing cached subscription data...');
    localStorage.removeItem('plaidSubscriptions');
    localStorage.removeItem('manualSubscriptions');
    setPlaidSubscriptions([]);
    setManualSubscriptions([]);
    window.location.reload(); // Refresh to start clean
  };

  // Handle new subscriptions detected from Plaid
  const handlePlaidSubscriptionsDetected = async (newSubscriptions) => {
    setIsLoading(true);
    
    console.log(`🔍 Processing ${newSubscriptions.length} detected subscriptions...`);
    
    // Filter out duplicates based on name similarity
    const existingNames = [...manualSubscriptions, ...plaidSubscriptions]
      .map(sub => sub.name.toLowerCase());
    
    const uniqueNewSubscriptions = newSubscriptions.filter(newSub => {
      const newName = newSub.name.toLowerCase();
      return !existingNames.some(existingName => 
        newName.includes(existingName) || existingName.includes(newName)
      );
    });
    
    console.log(`✅ Adding ${uniqueNewSubscriptions.length} unique subscriptions`);

    if (uniqueNewSubscriptions.length > 0) {
      // Enhance subscriptions with logos and clean names
      const enhancedSubscriptions = await subscriptionEnhancementService.enhanceSubscriptions(uniqueNewSubscriptions);
      
      const updatedPlaidSubs = [...plaidSubscriptions, ...enhancedSubscriptions];
      setPlaidSubscriptions(updatedPlaidSubs);
      localStorage.setItem('plaidSubscriptions', JSON.stringify(updatedPlaidSubs));
    }
    
    setIsLoading(false);
  };

  // Add a new manual subscription
  const addSubscription = (subscription) => {
    const newSubscription = {
      ...subscription,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      source: 'manual',
    };
    
    const updatedSubs = [...manualSubscriptions, newSubscription];
    setManualSubscriptions(updatedSubs);
    localStorage.setItem('manualSubscriptions', JSON.stringify(updatedSubs));
  };

  // Update an existing subscription
  const updateSubscription = (id, updates) => {
    // Check if it's a Plaid subscription
    const plaidIndex = plaidSubscriptions.findIndex(sub => sub.id === id);
    if (plaidIndex !== -1) {
      const updatedPlaidSubs = [...plaidSubscriptions];
      updatedPlaidSubs[plaidIndex] = { ...updatedPlaidSubs[plaidIndex], ...updates };
      setPlaidSubscriptions(updatedPlaidSubs);
      localStorage.setItem('plaidSubscriptions', JSON.stringify(updatedPlaidSubs));
      return;
    }

    // Otherwise, it's a manual subscription
    const updatedSubs = manualSubscriptions.map(sub => 
      sub.id === id ? { ...sub, ...updates } : sub
    );
    setManualSubscriptions(updatedSubs);
    localStorage.setItem('manualSubscriptions', JSON.stringify(updatedSubs));
  };

  // Delete a subscription
  const deleteSubscription = (id) => {
    // Check if it's a Plaid subscription
    const plaidIndex = plaidSubscriptions.findIndex(sub => sub.id === id);
    if (plaidIndex !== -1) {
      const updatedPlaidSubs = plaidSubscriptions.filter(sub => sub.id !== id);
      setPlaidSubscriptions(updatedPlaidSubs);
      localStorage.setItem('plaidSubscriptions', JSON.stringify(updatedPlaidSubs));
      return;
    }

    // Otherwise, it's a manual subscription
    const updatedSubs = manualSubscriptions.filter(sub => sub.id !== id);
    setManualSubscriptions(updatedSubs);
    localStorage.setItem('manualSubscriptions', JSON.stringify(updatedSubs));
  };

  // Clear all Plaid subscriptions (when disconnecting bank account)
  const clearPlaidSubscriptions = () => {
    console.log('🗑️ Clearing all Plaid subscription data...');
    setPlaidSubscriptions([]);
    localStorage.removeItem('plaidSubscriptions');
    console.log('✅ All Plaid subscription data cleared');
  };

  // Calculate total spending
  const getTotalSpending = () => {
    return displaySubscriptions.reduce((total, sub) => {
      if (sub.status === 'inactive') return total;
      
      let monthlyAmount = sub.amount;
      
      // Convert to monthly amount based on frequency
      switch (sub.frequency?.toLowerCase()) {
        case 'yearly':
        case 'annual':
          monthlyAmount = sub.amount / 12;
          break;
        case 'quarterly':
          monthlyAmount = sub.amount / 3;
          break;
        case 'weekly':
          monthlyAmount = sub.amount * 4.33; // Average weeks per month
          break;
        default:
          monthlyAmount = sub.amount; // Assume monthly
      }
      
      return total + monthlyAmount;
    }, 0);
  };

  // Get subscriptions by category
  const getSubscriptionsByCategory = () => {
    const categories = {};
    
    displaySubscriptions.forEach(sub => {
      const category = sub.category || 'Other';
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(sub);
    });
    
    return categories;
  };

  // Get upcoming payments (next 30 days)
  const getUpcomingPayments = () => {
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    
    return displaySubscriptions
      .filter(sub => {
        if (sub.status === 'inactive') return false;
        const nextCharge = new Date(sub.nextCharge);
        return nextCharge >= today && nextCharge <= thirtyDaysFromNow;
      })
      .sort((a, b) => new Date(a.nextCharge) - new Date(b.nextCharge));
  };

  const value = {
    // Data
    subscriptions: displaySubscriptions,
    connectedAccounts,
    plaidSubscriptions,
    isLoading,
    hasRealData,
    subscriptionCounts: {
      plaidSubscriptions: plaidSubscriptions.length,
      manualSubscriptions: manualSubscriptions.length,
      mockSubscriptions: 0, // Mock data permanently disabled
      totalDisplayed: displaySubscriptions.length
    },
    
    // Setters
    setConnectedAccounts,
    
    // Actions
    handlePlaidSubscriptionsDetected,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    clearPlaidSubscriptions,
    clearCachedSubscriptions,
    
    // Computed values
    getTotalSpending,
    getSubscriptionsByCategory,
    getUpcomingPayments,
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export default SubscriptionContext;
