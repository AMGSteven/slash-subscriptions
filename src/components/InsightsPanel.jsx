import React, { useState } from 'react';
import { ChevronDown, ChevronRight, AlertTriangle, CheckCircle, DollarSign, Activity, TrendingUp, Users, Brain, Sparkles } from 'lucide-react';
import { useSubscriptions } from '../contexts/SubscriptionContext';

const InsightsPanel = () => {
  const { subscriptions, getTotalSpending, hasRealData } = useSubscriptions();
  const [isExpanded, setIsExpanded] = useState(true);
  
  // DEBUG: Log what data InsightsPanel is receiving
  console.log('📊 InsightsPanel - Data received:', {
    subscriptionCount: subscriptions.length,
    hasRealData,
    subscriptionNames: subscriptions.map(s => s.name),
    subscriptionSources: subscriptions.map(s => s.source || 'unknown')
  });
  
  // Data analysis - Real data only mode
  const activeSubscriptions = subscriptions.filter(sub => sub.status === 'active');
  // All subscriptions are now real (detected + manual), no filtering needed
  const realSubscriptions = subscriptions;
  const totalSpend = getTotalSpending();
  const dailyBurn = totalSpend / 30;

  // AI Insights Logic - Real data only mode
  const generateInsights = () => {
    const insights = [];
    
    // No bank connection required - we only work with real data now
    if (realSubscriptions.length === 0) {
      insights.push({
        type: 'info',
        title: 'No Subscriptions Detected',
        message: 'Connect your bank account and run subscription analysis to see personalized insights about your recurring charges.'
      });
      return insights;
    }
    
    // Analyze recurring charges from real subscription data
    const monthlyCharges = realSubscriptions.filter(sub => sub.frequency === 'monthly');
    const quarterlyCharges = realSubscriptions.filter(sub => sub.frequency === 'quarterly');
    const yearlyCharges = realSubscriptions.filter(sub => sub.frequency === 'yearly');
    
    // Check for high-frequency subscriptions
    if (monthlyCharges.length > 5) {
      insights.push({
        type: 'warning',
        title: 'High Number of Monthly Subscriptions',
        message: `You have ${monthlyCharges.length} monthly recurring charges. Consider consolidating services or switching some to yearly plans for savings.`
      });
    }
    
    // Check for expensive subscriptions
    const expensiveSubs = realSubscriptions.filter(sub => sub.amount > 50);
    if (expensiveSubs.length > 0) {
      insights.push({
        type: 'info',
        title: 'High-Value Subscriptions',
        message: `Your largest charges are ${expensiveSubs.map(s => `${s.name} ($${s.amount})`).join(', ')}. Make sure you're getting full value from these services.`
      });
    }

    // Check for potential duplicate categories
    const categories = {};
    realSubscriptions.forEach(sub => {
      const category = sub.category || 'Other';
      if (!categories[category]) categories[category] = [];
      categories[category].push(sub);
    });
    
    Object.entries(categories).forEach(([category, subs]) => {
      if (subs.length > 2 && category !== 'Other') {
        const totalCost = subs.reduce((sum, sub) => sum + sub.amount, 0);
        insights.push({
          type: 'warning',
          title: `Multiple ${category} Services`,
          message: `You have ${subs.length} ${category.toLowerCase()} subscriptions costing $${totalCost.toFixed(2)}/month total. Consider consolidating.`
        });
      }
    });
    
    // Check for common duplicate services
    const serviceNames = realSubscriptions.map(sub => sub.name.toLowerCase());
    const potentialDuplicates = [
      ['netflix', 'hulu', 'disney', 'prime video'],
      ['spotify', 'apple music', 'youtube music'],
      ['dropbox', 'google drive', 'icloud']
    ];
    
    potentialDuplicates.forEach(duplicateGroup => {
      const found = serviceNames.filter(name => 
        duplicateGroup.some(service => name.includes(service))
      );
      if (found.length > 1) {
        insights.push({
          type: 'warning',
          title: 'Potential Duplicate Services',
          message: `You have multiple similar services (${found.join(', ')}). Consider keeping only the one you use most.`
        });
      }
    });
    
    // Check for unused subscriptions (placeholder logic - would need usage data)
    const monthlyTotalCost = monthlyCharges.reduce((sum, sub) => sum + sub.amount, 0);
    if (monthlyTotalCost > 200) {
      insights.push({
        type: 'info',
        title: 'High Monthly Recurring Spend',
        message: `Your monthly subscriptions total $${monthlyTotalCost.toFixed(2)}. Review each service to ensure you're getting value for your money.`
      });
    }
    
    // Provide recommendations for savings
    if (yearlyCharges.length === 0 && monthlyCharges.length > 3) {
      insights.push({
        type: 'success',
        title: 'Annual Billing Opportunity',
        message: 'Consider switching to annual billing for your monthly subscriptions. Most services offer 10-20% discounts for yearly plans.'
      });
    }
    
    // If no insights generated, provide a positive message
    if (insights.length === 0) {
      insights.push({
        type: 'success',
        title: 'Great Subscription Management!',
        message: 'Your subscription portfolio looks well-organized with no obvious optimization opportunities detected.'
      });
    }
    
    return insights;
  };
  
  const insights = generateInsights();
  
  // Icon mapping for different insight types
  const getInsightIcon = (type) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="w-4 h-4 text-amber-300" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-emerald-300" />;
      case 'info': return <Activity className="w-4 h-4 text-blue-300" />;
      default: return <Activity className="w-4 h-4 text-blue-300" />;
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Premium Card with Maroon Theme */}
      <div className="bg-gradient-to-br from-red-900 via-red-800 to-red-900 rounded-2xl shadow-2xl border border-red-700/20 transition-all duration-300">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-r from-red-800/10 to-transparent opacity-50"></div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-radial from-red-600/20 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-radial from-red-700/15 to-transparent rounded-full translate-y-12 -translate-x-12"></div>
        
        {/* Content */}
        <div className="relative p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 cursor-pointer group" onClick={() => setIsExpanded(!isExpanded)}>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-red-700 to-red-800 rounded-xl flex items-center justify-center shadow-lg backdrop-blur-sm border border-red-600/30">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                  <Sparkles className="w-2.5 h-2.5 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white mb-1">AI Insights</h2>
                <p className="text-red-200 text-sm font-medium">Powered by Advanced Analytics</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/20 transition-all duration-300">
                {isExpanded ? 
                  <ChevronDown className="w-4 h-4 text-white hover:scale-110 transition-transform duration-300" /> : 
                  <ChevronRight className="w-4 h-4 text-white hover:scale-110 transition-transform duration-300" />
                }
              </div>
            </div>
          </div>

          {isExpanded && (
            <div className="space-y-6 animate-fade-in">
              {/* Insights */}
              <div className="space-y-4">
                {insights.map((insight, index) => (
                  <div key={index} className="animate-slide-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                    <div className="flex space-x-4 p-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 hover:bg-white/15 hover:border-white/30 transition-all duration-300">
                      <div className="flex-shrink-0 mt-0.5">
                        <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center transition-all duration-300">
                          {getInsightIcon(insight.type)}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-white mb-2">{insight.title}</h3>
                        <p className="text-red-100/90 text-sm leading-relaxed">{insight.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Stats */}
              <div className="border-t border-white/20 pt-6 mt-6">
                <h3 className="font-bold text-white mb-4 flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-red-300" />
                  <span>Quick Stats</span>
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-lg">
                        <DollarSign className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-red-200 text-sm font-medium">Daily Burn</p>
                        <p className="font-bold text-white text-lg tabular-nums">${dailyBurn.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
                        <Activity className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-red-200 text-sm font-medium">Subscriptions</p>
                        <p className="font-bold text-white text-lg tabular-nums">{realSubscriptions.length}</p>
                      </div>
                    </div>
                  </div>
                </div>
                {realSubscriptions.length > 0 && (
                  <div className="mt-4 p-4 bg-gradient-to-r from-emerald-500/20 to-green-500/20 backdrop-blur-sm rounded-xl border border-emerald-400/30">
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-emerald-100 font-medium">Real subscription data - insights are personalized for you!</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InsightsPanel;
