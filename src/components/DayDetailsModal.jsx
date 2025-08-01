import React from 'react';
import { X, Calendar, DollarSign, CreditCard, Building2, Repeat, AlertCircle } from 'lucide-react';
import { useSubscriptions } from '../contexts/SubscriptionContext';

const DayDetailsModal = ({ selectedDay, onClose }) => {
  const { subscriptions } = useSubscriptions();
  
  if (!selectedDay) return null;

  // Get current date info
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Get charges for the selected day
  const getChargesForDay = (day) => {
    if (!day) return [];
    
    return subscriptions.filter(sub => {
      if (!sub.nextCharge) return false;
      const chargeDate = new Date(sub.nextCharge);
      return chargeDate.getDate() === day && 
             chargeDate.getMonth() === currentMonth &&
             chargeDate.getFullYear() === currentYear;
    });
  };

  const charges = getChargesForDay(selectedDay);
  const totalAmount = charges.reduce((total, sub) => total + sub.amount, 0);
  
  // Analyze charges
  const plaidCharges = charges.filter(sub => sub.source === 'plaid');
  const manualCharges = charges.filter(sub => sub.source !== 'plaid');
  const hasRealData = plaidCharges.length > 0;

  // Get day name
  const dayName = new Date(currentYear, currentMonth, selectedDay).toLocaleDateString('en-US', { 
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  
  // Get frequency display
  const getFrequencyInfo = (subscription) => {
    if (subscription.frequency) {
      return subscription.frequency;
    }
    // Fallback for subscriptions without explicit frequency
    return 'monthly';
  };
  
  // Get source badge info
  const getSourceInfo = (subscription) => {
    if (subscription.source === 'plaid') {
      return { text: 'Bank Data', color: 'bg-green-100 text-green-700', icon: Building2 };
    } else if (subscription.source === 'manual') {
      return { text: 'Manual Entry', color: 'bg-blue-100 text-blue-700', icon: AlertCircle };
    }
    return { text: 'Demo Data', color: 'bg-gray-100 text-gray-700', icon: AlertCircle };
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-text-primary">{dayName}</h2>
              <div className="text-sm text-text-secondary">
                <p>{charges.length} subscription{charges.length !== 1 ? 's' : ''}</p>
                {hasRealData && (
                  <p className="text-xs text-green-600">{plaidCharges.length} from bank data</p>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4 text-text-secondary" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {charges.length > 0 ? (
            <>
              {/* Total Summary */}
              <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl border border-red-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-red-600 font-medium">Total Charges</p>
                      <p className="text-2xl font-bold text-red-700">${totalAmount.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-red-600">
                      {charges.length} subscription{charges.length !== 1 ? 's' : ''}
                    </p>
                    <p className="text-xs text-red-500">
                      ${charges.length > 0 ? (totalAmount / charges.length).toFixed(2) : '0.00'} avg
                    </p>
                    {hasRealData && (
                      <p className="text-xs text-green-600 mt-1">
                        {plaidCharges.length} real • {manualCharges.length} manual
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Charges List */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {charges.map((subscription, index) => {
                  const sourceInfo = getSourceInfo(subscription);
                  const frequency = getFrequencyInfo(subscription);
                  const SourceIcon = sourceInfo.icon;
                  
                  return (
                    <div 
                      key={subscription.id || index}
                      className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all duration-200 group"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-white rounded-lg overflow-hidden shadow-sm group-hover:shadow-md transition-shadow flex items-center justify-center">
                            {subscription.logo ? (
                              <img 
                                src={subscription.logo} 
                                alt={subscription.name}
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div className={`${subscription.logo ? 'hidden' : 'flex'} w-full h-full bg-primary items-center justify-center`}>
                              <span className="text-white text-sm font-bold">
                                {subscription.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h3 className="font-medium text-text-primary group-hover:text-primary transition-colors">
                                {subscription.name}
                              </h3>
                              <span className={`px-2 py-1 text-xs rounded-full ${sourceInfo.color} flex items-center space-x-1`}>
                                <SourceIcon className="w-3 h-3" />
                                <span>{sourceInfo.text}</span>
                              </span>
                            </div>
                            <div className="flex items-center space-x-2 mt-1">
                              <p className="text-sm text-text-secondary">{subscription.category || 'Other'}</p>
                              <span className="text-text-secondary">•</span>
                              <div className="flex items-center space-x-1 text-xs text-text-secondary">
                                <Repeat className="w-3 h-3" />
                                <span>{frequency}</span>
                              </div>
                            </div>
                            {subscription.merchantName && subscription.merchantName !== subscription.name && (
                              <p className="text-xs text-text-secondary mt-1">Merchant: {subscription.merchantName}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-text-primary">${subscription.amount.toFixed(2)}</p>
                          <p className="text-xs text-text-secondary">{frequency}</p>
                          {subscription.nextCharge && (
                            <p className="text-xs text-text-secondary mt-1">
                              {new Date(subscription.nextCharge).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      {/* Additional Details for Plaid subscriptions */}
                      {subscription.source === 'plaid' && subscription.transactionCount && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <div className="flex items-center justify-between text-xs text-text-secondary">
                            <span>Based on {subscription.transactionCount} similar charges</span>
                            {subscription.confidence && (
                              <span>Confidence: {Math.round(subscription.confidence * 100)}%</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* Empty State */
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="font-medium text-text-primary mb-2">No Charges Today</h3>
              <p className="text-text-secondary text-sm mb-3">
                No subscriptions are scheduled to charge on this day.
              </p>
              {!hasRealData && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-blue-600">
                    💡 Connect your bank account to see real subscription charges and get accurate calendar data
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {charges.length > 0 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <div className="text-text-secondary">
                <p>Annual impact: <span className="font-medium">${(totalAmount * 12).toFixed(0)}</span></p>
                {hasRealData && (
                  <p className="text-xs text-green-600 mt-1">
                    {plaidCharges.length} charges detected from bank data
                  </p>
                )}
              </div>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DayDetailsModal;
