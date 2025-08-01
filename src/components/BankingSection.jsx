import React from 'react';
import { Landmark, TrendingUp, Shield, Zap, CheckCircle, ArrowRight } from 'lucide-react';
import BankConnection from './BankConnection';
import { useSubscriptions } from '../contexts/SubscriptionContext';

const BankingSection = () => {
  const { 
    connectedAccounts, 
    setConnectedAccounts, 
    handlePlaidSubscriptionsDetected,
    plaidSubscriptions,
    getTotalSpending 
  } = useSubscriptions();

  const totalDetectedSubscriptions = plaidSubscriptions.length;
  const totalSavingsOpportunity = getTotalSpending() * 0.15; // Estimate 15% potential savings

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="icon-container-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
            <Landmark size={40} />
          </div>
        </div>
        <div>
          <h1 className="heading-xl text-slate-900 mb-2">Connect Your Bank</h1>
          <p className="body text-slate-600 max-w-lg mx-auto">
            Securely link your accounts to discover subscriptions automatically
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      {(connectedAccounts.length > 0 || totalDetectedSubscriptions > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-premium p-6">
            <div className="flex items-center space-x-4">
              <div className="icon-container bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                <Landmark size={20} />
              </div>
              <div>
                <p className="body-small font-semibold text-slate-600">Connected Banks</p>
                <p className="heading-lg text-slate-900 tabular-nums">{connectedAccounts.length}</p>
              </div>
            </div>
          </div>

          <div className="card-premium p-6">
            <div className="flex items-center space-x-4">
              <div className="icon-container bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <Zap size={20} />
              </div>
              <div>
                <p className="body-small font-semibold text-slate-600">Auto-Detected</p>
                <p className="heading-lg text-slate-900 tabular-nums">{totalDetectedSubscriptions}</p>
              </div>
            </div>
          </div>

          <div className="card-premium p-6">
            <div className="flex items-center space-x-4">
              <div className="icon-container bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="body-small font-semibold text-slate-600">Savings Found</p>
                <p className="heading-lg text-slate-900 tabular-nums">${totalSavingsOpportunity.toFixed(0)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Bank Connection Component */}
        <div className="lg:col-span-3">
          <div className="card-premium p-8">
            <BankConnection
              onSubscriptionsDetected={handlePlaidSubscriptionsDetected}
              connectedAccounts={connectedAccounts}
              setConnectedAccounts={setConnectedAccounts}
            />
          </div>
        </div>

        {/* Security & Benefits */}
        <div className="lg:col-span-2 space-y-6">
          {/* Security Card */}
          <div className="card-premium p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="icon-container bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                <Shield size={20} />
              </div>
              <h3 className="heading-sm text-slate-900">Bank-Level Security</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <CheckCircle className="text-emerald-600" size={16} />
                <span className="body-small text-slate-700">256-bit encryption</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="text-emerald-600" size={16} />
                <span className="body-small text-slate-700">Read-only access</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="text-emerald-600" size={16} />
                <span className="body-small text-slate-700">No stored credentials</span>
              </div>
            </div>
          </div>

          {/* Benefits Card */}
          <div className="card-premium p-6">
            <h3 className="heading-sm text-slate-900 mb-6">Why Connect?</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="icon-container-sm bg-gradient-to-br from-blue-500 to-blue-600 text-white mt-0.5">
                  <Zap size={12} />
                </div>
                <div>
                  <p className="body-small font-bold text-slate-900">Auto Discovery</p>
                  <p className="body-xs text-slate-600">Find forgotten subscriptions</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="icon-container-sm bg-gradient-to-br from-purple-500 to-purple-600 text-white mt-0.5">
                  <TrendingUp size={12} />
                </div>
                <div>
                  <p className="body-small font-bold text-slate-900">Real Data</p>
                  <p className="body-xs text-slate-600">Accurate amounts & dates</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="icon-container-sm bg-gradient-to-br from-emerald-500 to-emerald-600 text-white mt-0.5">
                  <Shield size={12} />
                </div>
                <div>
                  <p className="body-small font-bold text-slate-900">Complete View</p>
                  <p className="body-xs text-slate-600">All expenses in one place</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recently Detected Subscriptions */}
          {plaidSubscriptions.length > 0 && (
            <div className="card-premium p-6">
              <h3 className="heading-sm text-slate-900 mb-4">Recently Found</h3>
              <div className="space-y-3">
                {plaidSubscriptions.slice(0, 3).map((subscription) => (
                  <div key={subscription.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl">
                    <div>
                      <p className="body-small font-bold text-slate-900">{subscription.name}</p>
                      <p className="body-xs text-slate-600">{subscription.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="body-small font-bold text-slate-900 tabular-nums">
                        ${subscription.amount.toFixed(2)}
                      </p>
                      <p className="body-xs text-slate-600">{subscription.frequency}</p>
                    </div>
                  </div>
                ))}
                {plaidSubscriptions.length > 3 && (
                  <div className="text-center pt-2">
                    <p className="body-xs text-slate-500">
                      +{plaidSubscriptions.length - 3} more found
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* How It Works - Simplified */}
      <div className="card-premium p-8">
        <h3 className="heading-lg text-slate-900 mb-8 text-center">How It Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="text-center group">
            <div className="relative mb-4">
              <div className="icon-container-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white mx-auto group-hover:scale-105 transition-all duration-300">
                <span className="heading-sm font-black">1</span>
              </div>
              {/* Arrow */}
              <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 text-slate-300">
                <ArrowRight size={20} />
              </div>
            </div>
            <h4 className="body font-bold text-slate-900 mb-2">Connect</h4>
            <p className="body-small text-slate-600">Link your bank securely</p>
          </div>
          
          <div className="text-center group">
            <div className="relative mb-4">
              <div className="icon-container-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-white mx-auto group-hover:scale-105 transition-all duration-300">
                <span className="heading-sm font-black">2</span>
              </div>
              <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 text-slate-300">
                <ArrowRight size={20} />
              </div>
            </div>
            <h4 className="body font-bold text-slate-900 mb-2">Analyze</h4>
            <p className="body-small text-slate-600">Scan for recurring charges</p>
          </div>
          
          <div className="text-center group">
            <div className="relative mb-4">
              <div className="icon-container-lg bg-gradient-to-br from-purple-500 to-purple-600 text-white mx-auto group-hover:scale-105 transition-all duration-300">
                <span className="heading-sm font-black">3</span>
              </div>
              <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 text-slate-300">
                <ArrowRight size={20} />
              </div>
            </div>
            <h4 className="body font-bold text-slate-900 mb-2">Detect</h4>
            <p className="body-small text-slate-600">Identify subscriptions</p>
          </div>
          
          <div className="text-center group">
            <div className="mb-4">
              <div className="icon-container-lg bg-gradient-to-br from-orange-500 to-orange-600 text-white mx-auto group-hover:scale-105 transition-all duration-300">
                <span className="heading-sm font-black">4</span>
              </div>
            </div>
            <h4 className="body font-bold text-slate-900 mb-2">Save</h4>
            <p className="body-small text-slate-600">Find savings opportunities</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankingSection;
