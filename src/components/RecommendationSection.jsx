import React from 'react';
import { Target, RotateCcw, AlertTriangle, Lightbulb, TrendingUp, X } from 'lucide-react';
import { generateRecommendations } from '../data/mockData';

const RecommendationSection = () => {
  const recommendations = generateRecommendations();

  if (recommendations.length === 0) {
    return null;
  }

  const getRecommendationIcon = (type) => {
    switch (type) {
      case 'cancel':
        return <Target className="w-5 h-5" />;
      case 'consolidate':
        return <RotateCcw className="w-5 h-5" />;
      case 'price_alert':
        return <AlertTriangle className="w-5 h-5" />;
      case 'optimize':
        return <TrendingUp className="w-5 h-5" />;
      default:
        return <Lightbulb className="w-5 h-5" />;
    }
  };

  const getRecommendationColor = (priority) => {
    switch (priority) {
      case 'high':
        return {
          border: 'border-red-200',
          bg: 'bg-red-50',
          icon: 'text-red-600',
          button: 'bg-red-600 hover:bg-red-700'
        };
      case 'medium':
        return {
          border: 'border-orange-200',
          bg: 'bg-orange-50',
          icon: 'text-orange-600',
          button: 'bg-orange-600 hover:bg-orange-700'
        };
      case 'low':
        return {
          border: 'border-blue-200',
          bg: 'bg-blue-50',
          icon: 'text-blue-600',
          button: 'bg-blue-600 hover:blue-700'
        };
      default:
        return {
          border: 'border-gray-200',
          bg: 'bg-gray-50',
          icon: 'text-gray-600',
          button: 'bg-gray-600 hover:bg-gray-700'
        };
    }
  };

  const handleAction = (recommendation) => {
    // Mock action handling
    console.log('Action clicked:', recommendation);
    // In a real app, this would trigger the appropriate action
    // For now, we'll just show an alert
    alert(`${recommendation.action} clicked for ${recommendation.title}`);
  };

  const dismissRecommendation = (id, event) => {
    event.stopPropagation();
    // Mock dismiss functionality
    console.log('Dismissed recommendation:', id);
  };

  return (
    <div className="mb-8">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
          <Lightbulb className="w-4 h-4 text-purple-600" />
        </div>
        <h2 className="text-xl font-semibold text-text-primary">💡 AI Recommendations</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommendations.map((recommendation, index) => {
          const colors = getRecommendationColor(recommendation.priority);
          const icon = getRecommendationIcon(recommendation.type);

          return (
            <div
              key={recommendation.id}
              className={`p-6 rounded-xl border transition-all duration-200 hover:shadow-lg transform hover:scale-105 animate-slide-up ${
                recommendation.priority === 'high' ? 'bg-red-50 border-red-200' :
                recommendation.priority === 'medium' ? 'bg-orange-50 border-orange-200' :
                'bg-blue-50 border-blue-200'
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Dismiss Button */}
              <button
                onClick={(e) => dismissRecommendation(recommendation.id, e)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Header */}
              <div className="flex items-start space-x-3 mb-4">
                <div className={`w-10 h-10 ${colors.bg} rounded-lg flex items-center justify-center ${colors.icon}`}>
                  {icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${colors.icon} ${colors.bg} border ${colors.border}`}>
                      {recommendation.priority.toUpperCase()}
                    </span>
                  </div>
                  <h3 className="font-semibold text-text-primary text-sm">
                    {recommendation.title}
                  </h3>
                  <p className="text-xs text-text-secondary mt-1">
                    {recommendation.subtitle}
                  </p>
                </div>
              </div>

              {/* Savings */}
              <div className="mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-bold text-success">
                    ${recommendation.savings.toFixed(0)}
                  </span>
                  <span className="text-sm text-text-secondary">/year saved</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                  <div
                    className="bg-success h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${recommendation.confidence}%` }}
                  ></div>
                </div>
                <p className="text-xs text-text-secondary mt-1">
                  {recommendation.confidence}% confidence
                </p>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleAction(recommendation)}
                className={`w-full text-white px-4 py-2 rounded-lg font-medium transition-colors ${colors.button}`}
              >
                {recommendation.action}
              </button>

              {/* Additional Details */}
              {recommendation.subscription && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center space-x-2">
                    <img
                      src={recommendation.subscription.logo}
                      alt={recommendation.subscription.name}
                      className="w-4 h-4 rounded"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                    <span className="text-xs text-text-secondary">
                      {recommendation.subscription.name} - ${recommendation.subscription.amount}/month
                    </span>
                  </div>
                </div>
              )}

              {/* Alternative Service */}
              {recommendation.alternative && (
                <div className="mt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary">Alternative:</span>
                    <span className="font-medium text-text-primary">
                      {recommendation.alternative.name} (${recommendation.alternative.price})
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecommendationSection;
