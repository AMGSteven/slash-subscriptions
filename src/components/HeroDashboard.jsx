import React from 'react';
import { DollarSign, CreditCard, TrendingUp } from 'lucide-react';
import { useSubscriptions } from '../contexts/SubscriptionContext';

const HeroDashboard = () => {
  const { subscriptions, getTotalSpending } = useSubscriptions();
  
  // Calculate real data from connected accounts
  const totalSpend = getTotalSpending();
  const activeSubscriptions = subscriptions.filter(sub => sub.status === 'active');
  const activeCount = activeSubscriptions.length;
  const plaidSubscriptions = subscriptions.filter(sub => sub.source === 'plaid');
  
  // Show comparison based on whether we have real data
  const averageSpend = 201.45; // Industry average for comparison
  const percentageDiff = totalSpend > 0 ? Math.round(((totalSpend - averageSpend) / averageSpend) * 100) : 0;
  
  // Determine data source for display
  const isUsingRealData = plaidSubscriptions.length > 0;
  const dataSource = isUsingRealData ? 'from your connected accounts' : 'add subscriptions or connect your bank';

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
      {/* Monthly Burn */}
      <div className="card-premium p-8 hover-lift animate-fade-in stagger-1">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <p className="body-small uppercase tracking-wider font-semibold text-slate-500">Monthly Burn</p>
              {isUsingRealData && (
                <div className="inline-flex items-center px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
                  Live Data
                </div>
              )}
            </div>
            <p className="heading-2 text-slate-900 mb-1 tabular-nums">
              ${totalSpend.toFixed(2)}
            </p>
            <p className="body-small text-slate-500">
              {isUsingRealData ? 'From connected accounts' : 'Connect bank for real data'}
            </p>
          </div>
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-md transition-all duration-300 ${
            isUsingRealData 
              ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700' 
              : 'bg-gradient-to-br from-slate-400 to-slate-500'
          }`}>
            <DollarSign className="w-8 h-8 text-white" />
          </div>
        </div>
        <div className={`mt-4 h-1 rounded-full overflow-hidden ${
          isUsingRealData ? 'bg-emerald-100' : 'bg-slate-100'
        }`}>
          <div className={`h-full transition-all duration-1000 ease-out ${
            isUsingRealData 
              ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 animate-gentle-pulse' 
              : 'bg-slate-300'
          }`} style={{ width: isUsingRealData ? '85%' : '25%' }}></div>
        </div>
      </div>

      {/* Active Subscriptions */}
      <div className="card-premium p-8 hover-lift animate-fade-in stagger-2">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <p className="body-small uppercase tracking-wider font-semibold text-slate-500">Active Subscriptions</p>
              {plaidSubscriptions.length > 0 && (
                <div className="inline-flex items-center px-2 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                  {plaidSubscriptions.length} Detected
                </div>
              )}
            </div>
            <p className="heading-2 text-slate-900 mb-1 tabular-nums">
              {activeCount}
            </p>
            <p className="body-small text-slate-500">
              {plaidSubscriptions.length > 0 ? `${plaidSubscriptions.length} from bank data` : 'Manual entries only'}
            </p>
          </div>
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-md transition-all duration-300 ${
            isUsingRealData 
              ? 'bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700' 
              : 'bg-gradient-to-br from-slate-400 to-slate-500'
          }`}>
            <CreditCard className="w-8 h-8 text-white" />
          </div>
        </div>
        <div className={`mt-4 h-1 rounded-full overflow-hidden ${
          isUsingRealData ? 'bg-blue-100' : 'bg-slate-100'
        }`}>
          <div className={`h-full transition-all duration-1000 ease-out ${
            isUsingRealData 
              ? 'bg-gradient-to-r from-blue-500 to-blue-400' 
              : 'bg-slate-300'
          }`} style={{ width: activeCount > 0 ? `${Math.min((activeCount / 10) * 100, 100)}%` : '0%' }}></div>
        </div>
      </div>

      {/* Comparison */}
      <div className="card-premium p-8 hover-lift animate-fade-in stagger-3">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <p className="body-small uppercase tracking-wider font-semibold text-slate-500">vs Average User</p>
              {totalSpend > 0 && (
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  percentageDiff > 0 
                    ? 'bg-orange-100 text-orange-700' 
                    : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {percentageDiff > 0 ? 'Above' : 'Below'} Average
                </div>
              )}
            </div>
            <p className={`heading-2 mb-1 tabular-nums ${
              totalSpend > 0 
                ? (percentageDiff > 0 ? 'text-orange-600' : 'text-emerald-600') 
                : 'text-slate-400'
            }`}>
              {totalSpend > 0 ? `${percentageDiff > 0 ? '+' : ''}${percentageDiff}%` : '—'}
            </p>
            <p className="body-small text-slate-500">
              {totalSpend > 0 
                ? `You're spending ${Math.abs(percentageDiff)}% ${percentageDiff > 0 ? 'more' : 'less'} than average`
                : 'Connect bank to see comparison'
              }
            </p>
          </div>
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-md transition-all duration-300 ${
            totalSpend > 0 
              ? (percentageDiff > 0 
                  ? 'bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700' 
                  : 'bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700'
                )
              : 'bg-gradient-to-br from-slate-400 to-slate-500'
          }`}>
            <TrendingUp className="w-8 h-8 text-white" />
          </div>
        </div>
        <div className={`mt-4 h-1 rounded-full overflow-hidden ${
          totalSpend > 0 
            ? (percentageDiff > 0 ? 'bg-orange-100' : 'bg-emerald-100') 
            : 'bg-slate-100'
        }`}>
          <div className={`h-full transition-all duration-1000 ease-out ${
            totalSpend > 0 
              ? (percentageDiff > 0 
                  ? 'bg-gradient-to-r from-orange-500 to-orange-400' 
                  : 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                )
              : 'bg-slate-300'
          }`} style={{ 
            width: totalSpend > 0 
              ? `${Math.min(Math.abs(percentageDiff) + 20, 100)}%` 
              : '10%' 
          }}></div>
        </div>
      </div>
    </div>
  );
};

export default HeroDashboard;
