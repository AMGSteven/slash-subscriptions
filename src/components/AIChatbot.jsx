import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, MessageSquare, X, Minimize2, Maximize2, RefreshCw, Brain, Sparkles } from 'lucide-react';
import { ChatbotService, extractPageContent } from '../services/chatbotService';
import { useSubscriptions } from '../contexts/SubscriptionContext';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: 'Hi! I\'m your AI financial assistant. I can analyze your subscription data and help you optimize your spending. What would you like to know about your subscriptions?',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const chatbotService = useRef(new ChatbotService());
  
  // Get subscription data from context
  const {
    subscriptions,
    getTotalSpending,
    getSubscriptionsByCategory,
    getUpcomingPayments,
    connectedAccounts,
    hasRealData
  } = useSubscriptions();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Prepare subscription data for AI analysis
      const subscriptionData = {
        subscriptions,
        totalSpending: getTotalSpending(),
        subscriptionsByCategory: getSubscriptionsByCategory(),
        upcomingPayments: getUpcomingPayments(),
        connectedAccounts,
        hasRealData
      };
      
      // Get AI response based on subscription data
      const aiResponse = await chatbotService.current.analyzeSubscriptionData(
        subscriptionData,
        inputValue
      );

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: aiResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'Sorry, I encountered an error while analyzing your subscription data. Please make sure your OpenAI API key is configured correctly.',
        timestamp: new Date(),
        isError: true
      };

      setMessages(prev => [...prev, errorMessage]);
      console.error('Chatbot error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 1,
        type: 'bot',
        content: 'Chat cleared! I\'m ready to help you analyze your subscription data and optimize your spending.',
        timestamp: new Date()
      }
    ]);
    chatbotService.current.clearHistory();
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(true)}
          className="relative bg-gradient-to-br from-red-900 via-red-800 to-red-900 text-white p-4 rounded-2xl shadow-2xl hover:shadow-red-900/30 transition-all duration-300 group hover-lift border border-red-700/30"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-red-800/20 to-transparent rounded-2xl"></div>
          <div className="relative flex items-center justify-center">
            <Brain size={28} className="group-hover:scale-110 transition-transform duration-300" />
          </div>
          <div className="absolute -top-2 -right-2 bg-gradient-to-br from-yellow-400 to-orange-500 text-white text-xs rounded-full w-7 h-7 flex items-center justify-center shadow-lg animate-gentle-pulse border-2 border-white">
            <Sparkles size={12} />
          </div>
          <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 bg-red-700 text-white text-xs px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
            AI Assistant
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ${
      isMinimized ? 'w-96 h-20' : 'w-[420px] h-[600px]'
    }`}>
      <div className="bg-gradient-to-br from-red-900 via-red-800 to-red-900 rounded-2xl shadow-2xl border border-red-700/30 hover:shadow-red-900/20 transition-all duration-500 h-full overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-r from-red-800/10 to-transparent opacity-50"></div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-radial from-red-600/20 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
        
        {/* Header */}
        <div className="relative flex items-center justify-between p-5 border-b border-red-700/30 backdrop-blur-sm">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center shadow-lg">
                <Brain size={20} className="text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <Sparkles size={8} className="text-white" />
              </div>
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">AI Page Assistant</h3>
              <p className="text-red-200 text-xs font-medium">Powered by Advanced AI</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="w-8 h-8 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/20 transition-all duration-300 group"
              title={isMinimized ? 'Maximize' : 'Minimize'}
            >
              {isMinimized ? 
                <Maximize2 size={14} className="text-white group-hover:scale-110 transition-transform duration-300" /> : 
                <Minimize2 size={14} className="text-white group-hover:scale-110 transition-transform duration-300" />
              }
            </button>
            <button
              onClick={clearChat}
              className="w-8 h-8 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/20 transition-all duration-300 group"
              title="Clear chat"
            >
              <RefreshCw size={14} className="text-white group-hover:scale-110 transition-transform duration-300" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white/20 transition-all duration-300 group"
              title="Close"
            >
              <X size={14} className="text-white group-hover:scale-110 transition-transform duration-300" />
            </button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* Messages */}
            <div className="relative h-96 overflow-y-auto p-5 space-y-4 scrollbar-thin scrollbar-thumb-red-700/50 scrollbar-track-transparent">
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  className={`flex animate-slide-in-up ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div
                    className={`max-w-[85%] p-4 rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] ${
                      message.type === 'user'
                        ? 'bg-gradient-to-br from-red-600 to-red-700 text-white shadow-lg border border-red-500/30'
                        : message.isError
                        ? 'bg-gradient-to-br from-orange-500/20 to-red-500/20 text-red-100 border border-orange-400/30'
                        : 'bg-white/15 text-white border border-white/20 shadow-lg'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      {message.type === 'bot' && (
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          message.isError ? 'bg-orange-500' : 'bg-white/20'
                        }`}>
                          <Brain size={14} className="text-white" />
                        </div>
                      )}
                      {message.type === 'user' && (
                        <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                          <User size={14} className="text-white" />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                          {message.content}
                        </p>
                        <span className="text-xs opacity-70 mt-2 block font-medium">
                          {message.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start animate-fade-in">
                  <div className="bg-white/15 backdrop-blur-sm p-4 rounded-2xl border border-white/20">
                    <div className="flex items-center space-x-3">
                      <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
                        <Brain size={14} className="text-white" />
                      </div>
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-red-300 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-red-300 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-red-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="relative p-5 border-t border-red-700/30 backdrop-blur-sm">
              <div className="flex space-x-3">
                <div className="flex-1 relative">
                  <textarea
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask me about your subscriptions, spending patterns, or optimization opportunities..."
                    className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-white placeholder-red-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all duration-300"
                    rows="2"
                    disabled={isLoading}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent rounded-xl pointer-events-none"></div>
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isLoading}
                  className="bg-gradient-to-br from-red-600 to-red-700 text-white p-3 rounded-xl hover:from-red-500 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-red-600/30 group"
                >
                  <Send size={18} className="group-hover:scale-110 transition-transform duration-300" />
                </button>
              </div>
              <p className="text-xs text-red-200 mt-3 flex items-center space-x-2">
                <Sparkles size={12} className="text-yellow-400" />
                <span>I can analyze your {hasRealData ? 'real subscription data' : 'subscription data'} and provide personalized financial insights.</span>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AIChatbot;
