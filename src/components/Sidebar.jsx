import React from 'react';
import { 
  BarChart3, 
  CreditCard, 
  Calendar, 
  Settings, 
  Home,
  PieChart,
  Landmark
} from 'lucide-react';

const Sidebar = ({ activeSection, setActiveSection }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    { id: 'banking', label: 'Banking', icon: Landmark },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-gradient-to-b from-white to-slate-50/50 border-r border-slate-200/60 h-screen flex-shrink-0 shadow-sm">
      <div className="p-8">
        <div className="flex justify-center items-center">
          <div className="relative group">
            <img 
              src="https://fintechlabs.com/wp-content/uploads/2023/09/Slash-logo.png" 
              alt="Slash Logo" 
              className="w-24 h-16 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute -inset-2 bg-gradient-to-r from-primary-200/20 to-primary-300/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
          </div>
        </div>
      </div>
      
      <nav className="px-6 space-y-2">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center space-x-4 px-4 py-3.5 rounded-xl text-left transition-all duration-300 group hover-lift animate-slide-in-right ${
                isActive 
                  ? 'bg-gradient-to-r from-red-800 to-red-900 text-white shadow-lg shadow-red-800/25' 
                  : 'text-slate-600 hover:bg-gradient-to-r hover:from-slate-100 hover:to-slate-200/70 hover:text-slate-900'
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`p-2 rounded-lg transition-all duration-300 ${
                isActive 
                  ? 'bg-white/20 shadow-sm' 
                  : 'bg-slate-100 group-hover:bg-white group-hover:shadow-sm'
              }`}>
                <Icon size={18} className="transition-transform duration-300 group-hover:scale-110" />
              </div>
              <span className="font-semibold">{item.label}</span>
              {isActive && (
                <div className="absolute right-0 w-1 h-8 bg-white rounded-l-full shadow-sm"></div>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
