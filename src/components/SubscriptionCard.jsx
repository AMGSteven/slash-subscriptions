import React from 'react';
import { Calendar, TrendingUp, TrendingDown, Minus, X, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { calculateHealthScore, getHealthScoreColor, getUsageInfo } from '../data/mockData';

const SubscriptionCard = ({ subscription, isSelected, onSelectionChange, showSelection = true }) => {
  const {
    name,
    amount,
    nextCharge,
    logo,
    category = 'Other',
    status = 'active',
    lastUsed,
    priceHistory = [],
    priceChange,
    usageScore = 75, // Default reasonable usage for real data
    healthScore: providedHealthScore,
    costPerUse,
    daysUnused = 0,
    cancelUrl
  } = subscription;

  // Calculate or use provided health score
  const healthScore = providedHealthScore || calculateHealthScore(subscription);
  const healthColor = getHealthScoreColor(healthScore);
  const usageInfo = getUsageInfo(usageScore || 50);

  // Calculate days until next charge
  const daysUntilCharge = Math.ceil((new Date(nextCharge) - new Date()) / (1000 * 60 * 60 * 24));
  
  // Calculate price trend from priceChange or priceHistory
  const getPriceTrend = () => {
    if (priceChange) {
      if (priceChange.includes('+')) return 'up';
      if (priceChange.includes('-')) return 'down';
    }
    if (!priceHistory || priceHistory.length < 2) return 'same';
    const current = priceHistory[0];
    const previous = priceHistory[1];
    if (current > previous) return 'up';
    if (current < previous) return 'down';
    return 'same';
  };

  const trend = getPriceTrend();
  
  // Use provided daysUnused or calculate days since last used
  const daysSinceUsed = daysUnused || Math.ceil((new Date() - new Date(lastUsed)) / (1000 * 60 * 60 * 24));
  
  // Determine card state
  const isChargingSoon = daysUntilCharge <= 3;
  const isUnused = daysSinceUsed > 30;
  const isPriceChanged = trend !== 'same';

  const getCardClasses = () => {
    let classes = 'card-premium p-8 relative hover-lift animate-fade-in ';
    if (status === 'inactive') {
      classes += 'opacity-70 saturate-50';
    } else if (isChargingSoon) {
      classes += 'ring-2 ring-amber-400/60 bg-gradient-to-br from-amber-50 to-amber-100/30';
    } else if (isPriceChanged) {
      classes += 'ring-2 ring-orange-400/40 bg-gradient-to-br from-orange-50 to-orange-100/20';
    }
    if (healthScore >= 80) {
      classes += ' ring-1 ring-emerald-200/60';
    } else if (healthScore < 40) {
      classes += ' ring-1 ring-red-200/60';
    }
    return classes;
  };

  const getTrendIcon = () => {
    if (trend === 'up') return <TrendingUp className="w-4 h-4 text-danger" />;
    if (trend === 'down') return <TrendingDown className="w-4 h-4 text-success" />;
    return <Minus className="w-4 h-4 text-text-secondary" />;
  };

  return (
    <div className={`${getCardClasses()} group`}>
      {/* Bulk Selection Checkbox */}
      {showSelection && (
        <div className="absolute top-4 left-4 z-10 transform transition-all duration-300 group-hover:scale-110">
          <div className="relative">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => onSelectionChange(subscription.id, e.target.checked)}
              className="w-5 h-5 text-primary-600 border-slate-300 rounded-lg focus:ring-primary-500 focus:ring-2 focus:ring-offset-2 transition-all duration-200 shadow-sm"
            />
            {isSelected && (
              <div className="absolute inset-0 bg-primary-600 rounded-lg opacity-10 animate-gentle-pulse"></div>
            )}
          </div>
        </div>
      )}
      
      {/* Health Score Badge */}
      <div className="absolute top-4 right-4 flex items-center space-x-3">
        <div className="relative">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-lg transform transition-all duration-300 group-hover:scale-110"
            style={{ backgroundColor: healthColor }}
            title={`Health Score: ${healthScore}/100`}
          >
            {healthScore}
          </div>
          <div className="absolute -inset-1 rounded-xl opacity-30 blur-sm" style={{ backgroundColor: healthColor }}></div>
        </div>
        {isUnused && (
          <div className="relative">
            <AlertCircle className="w-6 h-6 text-amber-500 animate-gentle-pulse" />
            <div className="absolute inset-0 bg-amber-400 rounded-full opacity-20 animate-gentle-pulse"></div>
          </div>
        )}
      </div>
      
      {/* Logo and Name */}
      <div className="flex items-start space-x-5 mb-6 mt-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shadow-lg">
            <img 
              src={logo} 
              alt={`${name} logo`}
              className="w-10 h-10 object-contain transition-transform duration-300 group-hover:scale-110"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-600 text-white font-bold text-lg shadow-md"
              style={{ display: 'none' }}
            >
              {name.charAt(0)}
            </div>
          </div>
          <div className="absolute -inset-1 bg-gradient-to-br from-slate-200 to-slate-300 rounded-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-300 blur-sm"></div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <h3 className="heading-4 text-slate-900 truncate pr-2">{name}</h3>
            <div className="flex items-center space-x-2 flex-shrink-0">
              <div 
                className="w-3 h-3 rounded-full shadow-sm"
                style={{ backgroundColor: usageInfo.color }}
                title={usageInfo.label}
              ></div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="body-small text-slate-500 font-medium">{category}</p>
            <span 
              className="body-small font-semibold px-3 py-1 rounded-full border"
              style={{ 
                color: usageInfo.color, 
                backgroundColor: `${usageInfo.color}15`,
                borderColor: `${usageInfo.color}30`
              }}
            >
              {usageInfo.label}
            </span>
          </div>
        </div>
      </div>

      {/* Amount and Trend */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <span className="heading-2 text-slate-900 font-display tabular-nums">
            ${amount.toFixed(2)}
          </span>
          <span className="body text-slate-500 font-medium">/month</span>
          <div className="p-1.5 rounded-lg bg-slate-100/70">
            {getTrendIcon()}
          </div>
          {priceChange && (
            <span className={`body-small font-semibold px-3 py-1.5 rounded-full border shadow-sm ${
              trend === 'up' 
                ? 'bg-gradient-to-r from-red-50 to-red-100 text-red-700 border-red-200' 
                : 'bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-700 border-emerald-200'
            }`}>
              {priceChange}
            </span>
          )}
        </div>
      </div>

      {/* Cost Per Use */}
      {costPerUse && (
        <div className="mb-4 p-3 bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="body-small text-slate-600 font-medium">Cost per use</span>
            <span className="body font-semibold text-slate-900 tabular-nums">${costPerUse.toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* Next Charge */}
      <div className="flex items-center space-x-3 mb-6 p-3 bg-gradient-to-r from-blue-50 to-blue-100/50 rounded-xl border border-blue-200">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Calendar className="w-4 h-4 text-blue-600" />
        </div>
        <div>
          <p className="body-small font-semibold text-blue-900">
            {daysUntilCharge === 0 ? 'Charging today' : 
             daysUntilCharge === 1 ? 'Charging tomorrow' :
             `Charging in ${daysUntilCharge} days`}
          </p>
          <p className="body-small text-blue-600 mt-0.5">Next billing cycle</p>
        </div>
      </div>

      {/* Usage Warning */}
      {isUnused && (
        <div className="mb-6 p-4 bg-gradient-to-r from-amber-50 to-amber-100/50 rounded-xl border border-amber-200 shadow-sm">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-1.5 bg-amber-100 rounded-lg">
              <AlertCircle className="w-4 h-4 text-amber-600" />
            </div>
            <p className="body font-semibold text-amber-900">
              Unused for {daysSinceUsed} days
            </p>
          </div>
          <p className="body-small text-amber-700 ml-8">
            Consider canceling to save <span className="font-semibold tabular-nums">${(amount * 12).toFixed(0)}/year</span>
          </p>
        </div>
      )}

      {/* Health Insights */}
      {healthScore < 60 && (
        <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-red-100/50 rounded-xl border border-red-200 shadow-sm">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-1.5 bg-red-100 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-600" />
            </div>
            <p className="body font-semibold text-red-900">
              Low health score ({healthScore}/100)
            </p>
          </div>
          <p className="body-small text-red-700 ml-8">
            {healthScore < 30 ? 'Consider canceling this subscription' : 'Review usage and value proposition'}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-between items-center pt-2 border-t border-slate-100">
        <div className="flex items-center space-x-3">
          <span className={`body-small font-semibold px-3 py-2 rounded-xl border shadow-sm ${
            status === 'active' 
              ? 'bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-700 border-emerald-200' 
              : 'bg-gradient-to-r from-slate-50 to-slate-100 text-slate-600 border-slate-200'
          }`}>
            {status === 'active' ? 'Active' : 'Paused'}
          </span>
          {healthScore >= 80 && (
            <span className="body-small font-semibold px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-700 border border-emerald-200 shadow-sm">
              Healthy
            </span>
          )}
        </div>
        <button 
          className="btn-ghost-danger group/button"
          onClick={() => window.open(cancelUrl, '_blank')}
        >
          <X className="w-4 h-4 mr-2 transition-transform duration-300 group-hover/button:rotate-90" />
          Cancel
        </button>
      </div>
    </div>
  );
};

export default SubscriptionCard;
