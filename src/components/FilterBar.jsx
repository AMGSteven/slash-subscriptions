import React from 'react';
import { Search, Filter, ArrowUpDown, X, Trash2, Database, Info } from 'lucide-react';

const FilterBar = ({ 
  searchTerm, 
  setSearchTerm, 
  statusFilter, 
  setStatusFilter, 
  categoryFilter, 
  setCategoryFilter, 
  sortBy, 
  setSortBy,
  selectedCount = 0,
  onClearSelection,

  hasRealData = false,
  subscriptionCounts = {}
}) => {
  const categories = ['All', 'Entertainment', 'Productivity', 'Development', 'Creative', 'Design'];
  const statusOptions = ['All', 'Active', 'Inactive'];
  const sortOptions = [
    { value: 'name', label: 'Name' },
    { value: 'amount', label: 'Price' },
    { value: 'nextCharge', label: 'Next Charge' }
  ];

  const handleBulkCancel = () => {
    if (selectedCount > 0) {
      alert(`Bulk cancel ${selectedCount} subscriptions - Feature coming soon!`);
    }
  };

  return (
    <div className="card-premium p-6 mb-8 animate-fade-in">
      {/* Data Source Indicator */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className={`flex items-center space-x-3 px-4 py-2.5 rounded-xl border shadow-sm font-semibold ${
            hasRealData 
              ? 'bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-800 border-emerald-200'
              : 'bg-gradient-to-r from-slate-50 to-slate-100 text-slate-600 border-slate-200'
          }`}>
            <div className={`p-1.5 rounded-lg ${
              hasRealData ? 'bg-emerald-100' : 'bg-slate-200'
            }`}>
              <Database className="w-4 h-4" />
            </div>
            <span className="body">
              {hasRealData ? 'Real bank data connected' : 'Demo mode'}
            </span>
          </div>
          <div className="body-small text-slate-500 font-medium bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
            {hasRealData ? (
              <span className="tabular-nums">
                {subscriptionCounts.plaidSubscriptions || 0} detected + {subscriptionCounts.manualSubscriptions || 0} manual
              </span>
            ) : (
              <span className="tabular-nums">
                {subscriptionCounts.mockSubscriptions || 0} demo + {subscriptionCounts.manualSubscriptions || 0} manual
              </span>
            )}
          </div>
        </div>
        
        {!hasRealData && (
          <div className="flex items-center space-x-3 body-small text-blue-600 bg-blue-50 px-4 py-2.5 rounded-xl border border-blue-200 font-medium">
            <div className="p-1 bg-blue-100 rounded-lg">
              <Info className="w-4 h-4" />
            </div>
            <span>Connect your bank to see real subscriptions</span>
          </div>
        )}
      </div>
      {/* Bulk Actions Bar */}
      {selectedCount > 0 && (
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-blue-100/50 border border-blue-200 rounded-xl flex items-center justify-between shadow-sm animate-slide-up">
          <div className="flex items-center space-x-4">
            <span className="body font-semibold text-blue-900">
              {selectedCount} subscription{selectedCount !== 1 ? 's' : ''} selected
            </span>
            <button
              onClick={onClearSelection}
              className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-lg transition-all duration-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center space-x-3">

            <button
              onClick={handleBulkCancel}
              className="btn-danger flex items-center space-x-2"
            >
              <Trash2 className="w-4 h-4" />
              <span>Cancel Selected</span>
            </button>
          </div>
        </div>
      )}
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Search */}
        <div className="flex-1 relative">
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 p-1 bg-slate-100 rounded-lg">
            <Search className="w-4 h-4 text-slate-500" />
          </div>
          <input
            type="text"
            placeholder="Search subscriptions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-premium w-full pl-14 pr-4 py-3.5 font-medium placeholder:text-slate-400"
          />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 p-1 bg-slate-100 rounded-lg z-10">
            <Filter className="w-4 h-4 text-slate-500" />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-premium pl-14 pr-10 py-3.5 font-medium appearance-none cursor-pointer"
          >
            {statusOptions.map(status => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input-premium px-4 py-3.5 font-medium appearance-none cursor-pointer"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="relative">
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 p-1 bg-slate-100 rounded-lg z-10">
            <ArrowUpDown className="w-4 h-4 text-slate-500" />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-premium pl-14 pr-10 py-3.5 font-medium appearance-none cursor-pointer"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                Sort by {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
