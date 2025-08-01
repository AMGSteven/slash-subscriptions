import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import HeroDashboard from './components/HeroDashboard';
import SubscriptionCard from './components/SubscriptionCard';
import CalendarHeatmap from './components/CalendarHeatmap';
import FilterBar from './components/FilterBar';
import Settings from './components/Settings';

import AIChatbot from './components/AIChatbot';
import BankingSection from './components/BankingSection';
import InsightsPanel from './components/InsightsPanel';
import { SubscriptionProvider, useSubscriptions } from './contexts/SubscriptionContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthWrapper from './components/auth/AuthWrapper';

// Protected App Component - requires authentication
function ProtectedApp() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthWrapper />;
  }

  return (
    <SubscriptionProvider>
      <AppContent />
    </SubscriptionProvider>
  );
}

function AppContent() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [selectedSubscriptions, setSelectedSubscriptions] = useState(new Set());
  const { user } = useAuth(); // Get current user

  
  const { subscriptions, hasRealData, subscriptionCounts } = useSubscriptions();
  
  // DEBUG: Log what subscriptions are actually being rendered
  console.log('🎨 App.jsx - Subscriptions being rendered:', {
    count: subscriptions.length,
    hasRealData,
    subscriptionNames: subscriptions.map(s => s.name),
    subscriptionSources: subscriptions.map(s => s.source || 'unknown')
  });
  
  // Clear selections when data mode changes
  useEffect(() => {
    setSelectedSubscriptions(new Set());
  }, [hasRealData, subscriptions.length]);

  // Handle bulk selection
  const handleSelectionChange = (subscriptionId, isSelected) => {
    const newSelected = new Set(selectedSubscriptions);
    if (isSelected) {
      newSelected.add(subscriptionId);
    } else {
      newSelected.delete(subscriptionId);
    }
    setSelectedSubscriptions(newSelected);
  };

  // Filter and sort subscriptions
  const filteredAndSortedSubscriptions = useMemo(() => {
    console.log('🔍 Filtering subscriptions:', {
      totalSubscriptions: subscriptions.length,
      searchTerm,
      statusFilter,
      categoryFilter,
      subscriptionData: subscriptions.map(s => ({ name: s.name, status: s.status, category: s.category }))
    });
    
    let filtered = subscriptions.filter(sub => {
      const matchesSearch = sub.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || 
        (statusFilter === 'Active' && sub.status === 'active') ||
        (statusFilter === 'Inactive' && sub.status === 'inactive');
      const matchesCategory = categoryFilter === 'All' || sub.category === categoryFilter;
      
      const passes = matchesSearch && matchesStatus && matchesCategory;
      if (!passes) {
        console.log(`❌ Filtered out ${sub.name}:`, { matchesSearch, matchesStatus, matchesCategory });
      }
      
      return passes;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'amount':
          return b.amount - a.amount;
        case 'nextCharge':
          return new Date(a.nextCharge) - new Date(b.nextCharge);
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    console.log(`🎯 Final filtered subscriptions: ${filtered.length}`);
    return filtered;
  }, [subscriptions, searchTerm, statusFilter, categoryFilter, sortBy]);

  // Clear selection
  const clearSelection = () => {
    setSelectedSubscriptions(new Set());
  };



  const renderContent = () => {
    switch (activeSection) {
      case 'subscriptions':
        return (
          <div>
            <HeroDashboard />
            <FilterBar
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              sortBy={sortBy}
              setSortBy={setSortBy}
              selectedCount={selectedSubscriptions.size}
              onClearSelection={clearSelection}

              hasRealData={hasRealData}
              subscriptionCounts={subscriptionCounts}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" key={`subscriptions-${hasRealData ? 'real' : 'demo'}-${subscriptions.length}`}>
              {filteredAndSortedSubscriptions.map(subscription => (
                <SubscriptionCard 
                  key={`${hasRealData ? 'real' : 'demo'}-${subscription.id}`} 
                  subscription={subscription}
                  isSelected={selectedSubscriptions.has(subscription.id)}
                  onSelectionChange={handleSelectionChange}
                />
              ))}
            </div>
            {filteredAndSortedSubscriptions.length === 0 && (
              <div className="text-center py-12">
                {subscriptions.length === 0 ? (
                  <div className="space-y-3">
                    <p className="text-text-secondary text-lg">No subscriptions found</p>
                    {hasRealData ? (
                      <div className="space-y-2">
                        <p className="text-sm text-gray-500">Your connected bank accounts don't show any recurring subscription patterns yet.</p>
                        <p className="text-sm text-blue-600">Try using the "Re-analyze subscriptions" button in the Banking section to scan for subscription patterns.</p>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">Connect your bank account to automatically detect subscriptions or add them manually.</p>
                    )}
                  </div>
                ) : (
                  <p className="text-text-secondary">No subscriptions match your filters.</p>
                )}
              </div>
            )}
          </div>
        );
      
      case 'calendar':
        return <CalendarHeatmap />;
      
      case 'dashboard':
        return (
          <div className="space-y-8">
            <HeroDashboard />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <CalendarHeatmap />
              <InsightsPanel />
            </div>
          </div>
        );
      
      case 'banking':
        return <BankingSection />;
      
      case 'settings':
        return <Settings />;
      
      default:
        return (
          <div className="card p-12 text-center">
            <h2 className="text-2xl font-semibold text-text-primary mb-4">Coming Soon</h2>
            <p className="text-text-secondary">This section is under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
      

      
      {/* AI Chatbot */}
      <AIChatbot />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ProtectedApp />
    </AuthProvider>
  );
}

export default App;
