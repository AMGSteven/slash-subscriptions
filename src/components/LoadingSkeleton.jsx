import React from 'react';

const LoadingSkeleton = ({ type = 'card' }) => {
  const CardSkeleton = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-pulse">
      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gray-200 rounded-lg skeleton"></div>
          <div>
            <div className="h-4 bg-gray-200 rounded w-24 mb-2 skeleton"></div>
            <div className="h-3 bg-gray-200 rounded w-16 skeleton"></div>
          </div>
        </div>
        <div className="h-6 bg-gray-200 rounded-full w-16 skeleton"></div>
      </div>
      
      {/* Content rows */}
      <div className="space-y-3 mb-4">
        <div className="flex justify-between">
          <div className="h-3 bg-gray-200 rounded w-20 skeleton"></div>
          <div className="h-3 bg-gray-200 rounded w-16 skeleton"></div>
        </div>
        <div className="flex justify-between">
          <div className="h-3 bg-gray-200 rounded w-24 skeleton"></div>
          <div className="h-3 bg-gray-200 rounded w-20 skeleton"></div>
        </div>
      </div>
      
      {/* Button */}
      <div className="h-8 bg-gray-200 rounded w-full skeleton"></div>
    </div>
  );

  const ListSkeleton = () => (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map((item) => (
        <div key={item} className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-200 rounded skeleton"></div>
              <div>
                <div className="h-4 bg-gray-200 rounded w-32 mb-1 skeleton"></div>
                <div className="h-3 bg-gray-200 rounded w-20 skeleton"></div>
              </div>
            </div>
            <div className="h-4 bg-gray-200 rounded w-16 skeleton"></div>
          </div>
        </div>
      ))}
    </div>
  );

  const StatsSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-pulse">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gray-200 rounded-lg skeleton"></div>
            <div className="h-4 bg-gray-200 rounded w-12 skeleton"></div>
          </div>
          <div className="h-3 bg-gray-200 rounded w-20 mb-2 skeleton"></div>
          <div className="h-6 bg-gray-200 rounded w-16 skeleton"></div>
        </div>
      ))}
    </div>
  );

  const ChartSkeleton = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-48 mb-6 skeleton"></div>
      <div className="space-y-4">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="space-y-2">
            <div className="flex justify-between text-sm">
              <div className="h-3 bg-gray-200 rounded w-16 skeleton"></div>
              <div className="h-3 bg-gray-200 rounded w-20 skeleton"></div>
            </div>
            <div className="h-6 bg-gray-200 rounded skeleton"></div>
          </div>
        ))}
      </div>
    </div>
  );

  const CalendarSkeleton = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-32 mb-6 skeleton"></div>
      <div className="grid grid-cols-7 gap-2 mb-6">
        {Array.from({ length: 35 }, (_, i) => (
          <div key={i} className="aspect-square bg-gray-200 rounded skeleton"></div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-3 bg-gray-100 rounded-lg">
          <div className="h-3 bg-gray-200 rounded w-16 mx-auto mb-2 skeleton"></div>
          <div className="h-5 bg-gray-200 rounded w-8 mx-auto skeleton"></div>
        </div>
        <div className="text-center p-3 bg-gray-100 rounded-lg">
          <div className="h-3 bg-gray-200 rounded w-20 mx-auto mb-2 skeleton"></div>
          <div className="h-5 bg-gray-200 rounded w-12 mx-auto skeleton"></div>
        </div>
      </div>
    </div>
  );

  switch (type) {
    case 'card':
      return <CardSkeleton />;
    case 'list':
      return <ListSkeleton />;
    case 'stats':
      return <StatsSkeleton />;
    case 'chart':
      return <ChartSkeleton />;
    case 'calendar':
      return <CalendarSkeleton />;
    default:
      return <CardSkeleton />;
  }
};

export default LoadingSkeleton;
