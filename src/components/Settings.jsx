import React, { useState, useEffect } from 'react';
import { 
  User, 
  Bell, 
  DollarSign, 
  Shield, 
  Palette, 
  Download,
  Trash2,
  RefreshCw,
  Moon,
  Sun,
  Monitor,
  Check,
  X,
  AlertTriangle,
  Info
} from 'lucide-react';
import { useSubscriptions } from '../contexts/SubscriptionContext';

const Settings = () => {
  const { subscriptions, clearAllSubscriptions } = useSubscriptions();
  
  // Settings state
  const [settings, setSettings] = useState({
    // Profile
    fullName: localStorage.getItem('userFullName') || '',
    email: localStorage.getItem('userEmail') || '',
    
    // Notifications
    emailNotifications: JSON.parse(localStorage.getItem('emailNotifications') || 'true'),
    upcomingCharges: JSON.parse(localStorage.getItem('upcomingCharges') || 'true'),
    priceChanges: JSON.parse(localStorage.getItem('priceChanges') || 'true'),
    unusedSubscriptions: JSON.parse(localStorage.getItem('unusedSubscriptions') || 'true'),
    weeklyReports: JSON.parse(localStorage.getItem('weeklyReports') || 'false'),
    monthlyReports: JSON.parse(localStorage.getItem('monthlyReports') || 'true'),
    
    // Budget & Alerts
    monthlyBudget: parseFloat(localStorage.getItem('monthlyBudget') || '0'),
    budgetAlerts: JSON.parse(localStorage.getItem('budgetAlerts') || 'true'),
    spendingThreshold: parseInt(localStorage.getItem('spendingThreshold') || '80'),
    
    // Theme
    theme: localStorage.getItem('theme') || 'system',
    
    // Data & Privacy
    autoEnhance: JSON.parse(localStorage.getItem('autoEnhance') || 'true'),
    dataRetention: parseInt(localStorage.getItem('dataRetention') || '12'),
  });

  const [activeTab, setActiveTab] = useState('profile');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  // Save settings to localStorage
  const saveSettings = () => {
    Object.keys(settings).forEach(key => {
      localStorage.setItem(key, JSON.stringify(settings[key]));
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  // Update setting
  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  // Clear all data
  const handleClearAllData = () => {
    clearAllSubscriptions();
    localStorage.clear();
    setShowDeleteConfirm(false);
    window.location.reload();
  };

  // Export data
  const exportData = () => {
    const data = {
      subscriptions,
      settings,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slash-subscriptions-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'budget', label: 'Budget & Alerts', icon: DollarSign },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'data', label: 'Data & Privacy', icon: Shield },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div>
              <label className="block body-small font-semibold text-slate-700 mb-2">Full Name</label>
              <input
                type="text"
                value={settings.fullName}
                onChange={(e) => updateSetting('fullName', e.target.value)}
                className="input-premium w-full"
                placeholder="Enter your full name"
              />
            </div>
            
            <div>
              <label className="block body-small font-semibold text-slate-700 mb-2">Email Address</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => updateSetting('email', e.target.value)}
                className="input-premium w-full"
                placeholder="Enter your email address"
              />
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="body-small font-medium text-blue-900">Profile Information</p>
                  <p className="body-small text-blue-700 mt-1">
                    Your profile information is stored locally and never shared with third parties.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
        
      case 'notifications':
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="heading-sm text-slate-900">Email Notifications</h3>
              
              <div className="space-y-4">
                <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <p className="body font-semibold text-slate-900">Email Notifications</p>
                    <p className="body-small text-slate-600">Receive notifications via email</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={(e) => updateSetting('emailNotifications', e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
                
                <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <p className="body font-semibold text-slate-900">Upcoming Charges</p>
                    <p className="body-small text-slate-600">Get notified 3 days before subscription charges</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.upcomingCharges}
                    onChange={(e) => updateSetting('upcomingCharges', e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
                
                <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <p className="body font-semibold text-slate-900">Price Changes</p>
                    <p className="body-small text-slate-600">Alert when subscription prices increase</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.priceChanges}
                    onChange={(e) => updateSetting('priceChanges', e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
                
                <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <p className="body font-semibold text-slate-900">Unused Subscriptions</p>
                    <p className="body-small text-slate-600">Identify subscriptions you haven't used lately</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.unusedSubscriptions}
                    onChange={(e) => updateSetting('unusedSubscriptions', e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="heading-sm text-slate-900">Reports</h3>
              
              <div className="space-y-4">
                <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <p className="body font-semibold text-slate-900">Weekly Reports</p>
                    <p className="body-small text-slate-600">Weekly spending summary and insights</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.weeklyReports}
                    onChange={(e) => updateSetting('weeklyReports', e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
                
                <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <p className="body font-semibold text-slate-900">Monthly Reports</p>
                    <p className="body-small text-slate-600">Comprehensive monthly analysis and recommendations</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.monthlyReports}
                    onChange={(e) => updateSetting('monthlyReports', e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
              </div>
            </div>
          </div>
        );
        
      case 'budget':
        return (
          <div className="space-y-6">
            <div>
              <label className="block body-small font-semibold text-slate-700 mb-2">Monthly Budget ($)</label>
              <input
                type="number"
                value={settings.monthlyBudget}
                onChange={(e) => updateSetting('monthlyBudget', parseFloat(e.target.value) || 0)}
                className="input-premium w-full"
                placeholder="0.00"
                step="0.01"
                min="0"
              />
              <p className="body-small text-slate-600 mt-1">Set your target monthly subscription budget</p>
            </div>
            
            <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <p className="body font-semibold text-slate-900">Budget Alerts</p>
                <p className="body-small text-slate-600">Get notified when approaching your budget limit</p>
              </div>
              <input
                type="checkbox"
                checked={settings.budgetAlerts}
                onChange={(e) => updateSetting('budgetAlerts', e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </label>
            
            <div>
              <label className="block body-small font-semibold text-slate-700 mb-2">
                Alert Threshold ({settings.spendingThreshold}% of budget)
              </label>
              <input
                type="range"
                min="50"
                max="95"
                step="5"
                value={settings.spendingThreshold}
                onChange={(e) => updateSetting('spendingThreshold', parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-sm text-slate-500 mt-1">
                <span>50%</span>
                <span>95%</span>
              </div>
            </div>
            
            {settings.monthlyBudget > 0 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <div className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-emerald-600 mt-0.5" />
                  <div>
                    <p className="body-small font-medium text-emerald-900">Budget Summary</p>
                    <p className="body-small text-emerald-700 mt-1">
                      You'll be alerted when spending reaches ${(settings.monthlyBudget * settings.spendingThreshold / 100).toFixed(2)} of your ${settings.monthlyBudget.toFixed(2)} monthly budget.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
        
      case 'appearance':
        return (
          <div className="space-y-6">
            <div>
              <label className="block body-small font-semibold text-slate-700 mb-4">Theme</label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'system', label: 'System', icon: Monitor }
                ].map(theme => (
                  <button
                    key={theme.id}
                    onClick={() => updateSetting('theme', theme.id)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      settings.theme === theme.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <theme.icon className={`w-6 h-6 mx-auto mb-2 ${
                      settings.theme === theme.id ? 'text-blue-600' : 'text-slate-600'
                    }`} />
                    <p className={`body-small font-medium ${
                      settings.theme === theme.id ? 'text-blue-900' : 'text-slate-700'
                    }`}>
                      {theme.label}
                    </p>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="body-small font-medium text-blue-900">Theme Settings</p>
                  <p className="body-small text-blue-700 mt-1">
                    Dark mode is coming soon! For now, enjoy our premium light theme design.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
        
      case 'data':
        return (
          <div className="space-y-6">
            <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <p className="body font-semibold text-slate-900">Auto-enhance Subscriptions</p>
                <p className="body-small text-slate-600">Automatically fetch logos and clean up subscription names</p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoEnhance}
                onChange={(e) => updateSetting('autoEnhance', e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </label>
            
            <div>
              <label className="block body-small font-semibold text-slate-700 mb-2">Data Retention (months)</label>
              <select
                value={settings.dataRetention}
                onChange={(e) => updateSetting('dataRetention', parseInt(e.target.value))}
                className="input-premium w-full"
              >
                <option value={3}>3 months</option>
                <option value={6}>6 months</option>
                <option value={12}>12 months</option>
                <option value={24}>24 months</option>
                <option value={-1}>Keep forever</option>
              </select>
              <p className="body-small text-slate-600 mt-1">How long to keep historical subscription data</p>
            </div>
            
            <div className="space-y-4">
              <h3 className="heading-sm text-slate-900">Data Management</h3>
              
              <div className="space-y-3">
                <button
                  onClick={exportData}
                  className="btn-secondary w-full justify-center"
                >
                  <Download className="w-4 h-4" />
                  Export All Data
                </button>
                
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="btn-danger w-full justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All Data
                </button>
              </div>
            </div>
            
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <Shield className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="body-small font-medium text-amber-900">Privacy Notice</p>
                  <p className="body-small text-amber-700 mt-1">
                    All your data is stored locally in your browser. We never send your subscription data to external servers except for logo fetching.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="heading-lg text-slate-900 mb-2">Settings</h1>
        <p className="body text-slate-600">Customize your subscription management experience</p>
      </div>
      
      <div className="card-premium p-0 overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          {/* Sidebar */}
          <div className="lg:w-64 bg-slate-50 border-r border-slate-200">
            <div className="p-6">
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span className="body font-medium">{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
          
          {/* Content */}
          <div className="flex-1 p-8">
            {renderTabContent()}
            
            {/* Save Button */}
            <div className="mt-8 pt-6 border-t border-slate-200">
              <button
                onClick={saveSettings}
                className={`btn-primary ${saved ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
              >
                {saved ? (
                  <>
                    <Check className="w-4 h-4" />
                    Saved!
                  </>
                ) : (
                  'Save Settings'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card-premium max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="heading-sm text-slate-900">Clear All Data</h3>
            </div>
            
            <p className="body text-slate-600 mb-6">
              This will permanently delete all your subscriptions, settings, and data. This action cannot be undone.
            </p>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="btn-secondary flex-1"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                onClick={handleClearAllData}
                className="btn-danger flex-1"
              >
                <Trash2 className="w-4 h-4" />
                Delete Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
