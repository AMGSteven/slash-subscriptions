import React, { useState } from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, Calculator, Calendar, DollarSign } from 'lucide-react';
import { subscriptions } from '../data/mockData';

const SpendingForecast = () => {
  const [forecastPeriod, setForecastPeriod] = useState(12); // months

  // Calculate current monthly spending
  const currentMonthlySpending = subscriptions.reduce((total, sub) => total + sub.amount, 0);
  
  // Calculate projected spending based on price changes and trends
  const calculateForecast = () => {
    let projectedSpending = currentMonthlySpending;
    let priceIncreases = 0;
    let potentialSavings = 0;
    
    // Factor in known price changes and trends
    subscriptions.forEach(sub => {
      if (sub.priceChange && sub.priceChange.type === 'increase') {
        priceIncreases += sub.priceChange.amount;
      }
      
      // Estimate potential savings from recommendations
      if (sub.lastUsed && 
          new Date() - new Date(sub.lastUsed) > 30 * 24 * 60 * 60 * 1000) {
        potentialSavings += sub.amount;
      }
    });
    
    // Apply industry trend (average 3-5% annual increase)
    const annualInflationRate = 0.04;
    const monthlyInflationRate = annualInflationRate / 12;
    
    const forecast = [];
    for (let month = 1; month <= forecastPeriod; month++) {
      const baseAmount = projectedSpending + (priceIncreases * (month / 6)); // Gradual price increases
      const inflatedAmount = baseAmount * Math.pow(1 + monthlyInflationRate, month);
      const netAmount = Math.max(inflatedAmount - (potentialSavings * Math.min(month / 3, 1)), 0);
      
      forecast.push({
        month,
        projected: inflatedAmount,
        optimized: netAmount,
        savings: inflatedAmount - netAmount
      });
    }
    
    return { forecast, priceIncreases, potentialSavings };
  };

  const { forecast, priceIncreases, potentialSavings } = calculateForecast();
  const finalProjected = forecast[forecast.length - 1]?.projected || 0;
  const finalOptimized = forecast[forecast.length - 1]?.optimized || 0;
  const totalSavings = (finalProjected - finalOptimized) * forecastPeriod;

  // Calculate key metrics
  const projectedAnnualSpending = finalProjected * 12;
  const currentAnnualSpending = currentMonthlySpending * 12;
  const yearOverYearIncrease = ((projectedAnnualSpending - currentAnnualSpending) / currentAnnualSpending) * 100;

  const ForecastCard = ({ title, value, change, icon: Icon, type = 'neutral' }) => {
    const colorClasses = {
      positive: 'text-green-600 bg-green-50 border-green-200',
      negative: 'text-red-600 bg-red-50 border-red-200',
      warning: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      neutral: 'text-blue-600 bg-blue-50 border-blue-200'
    };

    return (
      <div className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[type]}`}>
            <Icon className="w-6 h-6" />
          </div>
          {change && (
            <div className={`flex items-center space-x-1 text-sm font-medium ${
              change > 0 ? 'text-red-600' : 'text-green-600'
            }`}>
              {change > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span>{Math.abs(change).toFixed(1)}%</span>
            </div>
          )}
        </div>
        <h3 className="text-sm font-medium text-text-secondary mb-1">{title}</h3>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">Spending Forecast</h2>
          <p className="text-text-secondary">Projected subscription costs and optimization opportunities</p>
        </div>
        <div className="flex items-center space-x-2">
          <select 
            value={forecastPeriod}
            onChange={(e) => setForecastPeriod(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value={6}>6 months</option>
            <option value={12}>12 months</option>
            <option value={24}>24 months</option>
            <option value={36}>36 months</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ForecastCard
          title="Current Monthly"
          value={`$${currentMonthlySpending.toFixed(2)}`}
          icon={DollarSign}
          type="neutral"
        />
        <ForecastCard
          title={`Projected (${forecastPeriod}mo)`}
          value={`$${finalProjected.toFixed(2)}`}
          change={yearOverYearIncrease}
          icon={TrendingUp}
          type="warning"
        />
        <ForecastCard
          title="Optimized Monthly"
          value={`$${finalOptimized.toFixed(2)}`}
          change={-((finalProjected - finalOptimized) / finalProjected) * 100}
          icon={Calculator}
          type="positive"
        />
        <ForecastCard
          title="Potential Savings"
          value={`$${totalSavings.toFixed(0)}`}
          icon={TrendingDown}
          type="positive"
        />
      </div>

      {/* Forecast Chart Visualization */}
      <div className="bg-white p-6 rounded-xl border border-gray-200">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Monthly Spending Projection</h3>
        
        {/* Simple bar chart */}
        <div className="space-y-4">
          {forecast.filter((_, index) => index % Math.max(1, Math.floor(forecastPeriod / 12)) === 0).map((data, index) => {
            const maxValue = Math.max(...forecast.map(f => f.projected));
            const projectedWidth = (data.projected / maxValue) * 100;
            const optimizedWidth = (data.optimized / maxValue) * 100;
            
            return (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Month {data.month}</span>
                  <div className="flex space-x-4">
                    <span className="text-red-600">${data.projected.toFixed(2)}</span>
                    <span className="text-green-600">${data.optimized.toFixed(2)}</span>
                  </div>
                </div>
                <div className="relative h-8 bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    className="absolute top-0 left-0 h-full bg-red-200 rounded-lg transition-all duration-500"
                    style={{ width: `${projectedWidth}%` }}
                  />
                  <div 
                    className="absolute top-0 left-0 h-full bg-green-400 rounded-lg transition-all duration-500"
                    style={{ width: `${optimizedWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center space-x-6 mt-6 pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-200 rounded"></div>
            <span className="text-sm text-text-secondary">Projected Spending</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-400 rounded"></div>
            <span className="text-sm text-text-secondary">Optimized Spending</span>
          </div>
        </div>
      </div>

      {/* Insights and Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cost Drivers */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Cost Drivers</h3>
          <div className="space-y-3">
            {priceIncreases > 0 && (
              <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <div>
                  <p className="font-medium text-red-700">Known Price Increases</p>
                  <p className="text-sm text-red-600">+${priceIncreases.toFixed(2)}/month expected</p>
                </div>
              </div>
            )}
            <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="font-medium text-yellow-700">Industry Inflation</p>
                <p className="text-sm text-yellow-600">~4% annual increase typical</p>
              </div>
            </div>
          </div>
        </div>

        {/* Optimization Opportunities */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Optimization Opportunities</h3>
          <div className="space-y-3">
            {potentialSavings > 0 && (
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <TrendingDown className="w-5 h-5 text-green-500" />
                <div>
                  <p className="font-medium text-green-700">Unused Subscriptions</p>
                  <p className="text-sm text-green-600">Save up to ${potentialSavings.toFixed(2)}/month</p>
                </div>
              </div>
            )}
            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
              <Calculator className="w-5 h-5 text-blue-500" />
              <div>
                <p className="font-medium text-blue-700">Bundle Opportunities</p>
                <p className="text-sm text-blue-600">Family plans could save 20-30%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Items */}
      <div className="bg-gradient-to-r from-primary to-primary-dark p-6 rounded-xl text-white">
        <h3 className="text-lg font-semibold mb-4">Recommended Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <Calendar className="w-8 h-8 mx-auto mb-2 opacity-90" />
            <p className="font-medium">Review Monthly</p>
            <p className="text-sm opacity-90">Check usage patterns</p>
          </div>
          <div className="text-center">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-90" />
            <p className="font-medium">Cancel Unused</p>
            <p className="text-sm opacity-90">Remove inactive services</p>
          </div>
          <div className="text-center">
            <Calculator className="w-8 h-8 mx-auto mb-2 opacity-90" />
            <p className="font-medium">Optimize Plans</p>
            <p className="text-sm opacity-90">Switch to family bundles</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpendingForecast;
