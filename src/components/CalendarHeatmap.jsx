import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { useSubscriptions } from '../contexts/SubscriptionContext';
import DayDetailsModal from './DayDetailsModal';

const CalendarHeatmap = () => {
  const { subscriptions } = useSubscriptions();
  const [selectedDay, setSelectedDay] = useState(null);
  const [hoveredDay, setHoveredDay] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  // State for calendar navigation
  const [currentDate, setCurrentDate] = useState(new Date());
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  // Navigation functions
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };
  
  const goToNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };
  
  const goToCurrentMonth = () => {
    setCurrentDate(new Date());
  };
  
  // Check if we're viewing the current month
  const isCurrentMonth = () => {
    const today = new Date();
    return currentYear === today.getFullYear() && currentMonth === today.getMonth();
  };
  
  // Get charges for a specific day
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

  // Get spending amount for a day
  const getDayAmount = (day) => {
    return getChargesForDay(day).reduce((total, sub) => total + sub.amount, 0);
  };

  // Get color intensity based on spending
  const getDayColor = (day) => {
    const amount = getDayAmount(day);
    if (amount === 0) return 'bg-gray-100 hover:bg-gray-200';
    if (amount < 20) return 'bg-red-200 hover:bg-red-300';
    if (amount < 50) return 'bg-red-300 hover:bg-red-400';
    if (amount < 100) return 'bg-red-400 hover:bg-red-500';
    return 'bg-red-500 hover:bg-red-600';
  };

  // Handle day click
  const handleDayClick = (day) => {
    if (day) {
      setSelectedDay(day);
      setShowModal(true);
    }
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedDay(null);
  };

  // Generate calendar days for current month
  const generateCalendarDays = () => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const days = [];
    
    // Add empty cells for days before the 1st
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    
    // Add actual days
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  };

  const calendarDays = generateCalendarDays();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  // Calculate month spending from actual scheduled charges
  const totalMonthSpending = calendarDays
    .filter(day => day !== null)
    .reduce((total, day) => total + getDayAmount(day), 0);
    
  // Show data source info
  const plaidSubscriptions = subscriptions.filter(sub => sub.source === 'plaid');
  const hasRealData = plaidSubscriptions.length > 0;

  return (
    <div className="card-premium p-6 animate-fade-in">
      {/* Calendar Header with Navigation */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={goToPreviousMonth}
              className="p-2 hover:bg-slate-100 rounded-xl transition-all duration-200 hover:scale-105"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            
            <div className="text-center">
              <h2 className="heading-md text-slate-900">{monthNames[currentMonth]} {currentYear}</h2>
              {!isCurrentMonth() && (
                <button
                  onClick={goToCurrentMonth}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200 flex items-center space-x-1 mx-auto mt-1"
                >
                  <CalendarIcon className="w-3 h-3" />
                  <span>Go to current month</span>
                </button>
              )}
            </div>
            
            <button
              onClick={goToNextMonth}
              className="p-2 hover:bg-slate-100 rounded-xl transition-all duration-200 hover:scale-105"
            >
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-4 py-2.5 rounded-xl border border-slate-200">
            <p className="body-small text-slate-600">
              Monthly total: <span className="font-bold text-slate-900 tabular-nums">${totalMonthSpending.toFixed(2)}</span>
            </p>
          </div>
          <div className={`px-3 py-2 rounded-xl border font-medium body-small ${
            hasRealData 
              ? 'bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-800 border-emerald-200'
              : 'bg-gradient-to-r from-slate-50 to-slate-100 text-slate-600 border-slate-200'
          }`}>
            {hasRealData ? `${plaidSubscriptions.length} from bank data` : 'Connect bank for real data'}
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="mb-8">
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-3 mb-4">
          {dayNames.map(day => (
            <div key={day} className="text-center body-small font-bold text-slate-700 py-3 bg-slate-50 rounded-lg">
              {day}
            </div>
          ))}
        </div>
        
        {/* Calendar days */}
        <div 
          className="grid grid-cols-7 gap-3"
          onMouseLeave={() => setHoveredDay(null)}
        >
          {calendarDays.map((day, index) => {
            const amount = day ? getDayAmount(day) : 0;
            const hasCharges = amount > 0;
            const isToday = day && isCurrentMonth() && day === new Date().getDate();
            
            return (
              <div
                key={index}
                className={`
                  aspect-square flex items-center justify-center body font-semibold relative
                  rounded-xl transition-all duration-300 border-2
                  ${day ? 'cursor-pointer hover:scale-110 hover:shadow-lg' : ''}
                  ${day && !hasCharges ? 'bg-white border-slate-200 text-slate-400 hover:border-slate-300 hover:bg-slate-50' : ''}
                  ${day && hasCharges && amount < 20 ? 'bg-gradient-to-br from-red-100 to-red-200 border-red-300 text-red-800 hover:from-red-200 hover:to-red-300' : ''}
                  ${day && hasCharges && amount >= 20 && amount < 50 ? 'bg-gradient-to-br from-red-200 to-red-300 border-red-400 text-red-900 hover:from-red-300 hover:to-red-400' : ''}
                  ${day && hasCharges && amount >= 50 && amount < 100 ? 'bg-gradient-to-br from-red-400 to-red-500 border-red-600 text-white hover:from-red-500 hover:to-red-600' : ''}
                  ${day && hasCharges && amount >= 100 ? 'bg-gradient-to-br from-red-600 to-red-700 border-red-800 text-white hover:from-red-700 hover:to-red-800' : ''}
                  ${isToday ? 'ring-4 ring-blue-500/30 ring-offset-2' : ''}
                  ${hoveredDay === day ? 'scale-110 shadow-xl z-10' : ''}
                `}
                onClick={() => handleDayClick(day)}
                onMouseEnter={() => day && setHoveredDay(day)}
                onMouseLeave={() => setHoveredDay(null)}
              >
                {day}
                {isToday && (
                  <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-blue-500 rounded-full"></div>
                )}
                {/* Hover tooltip */}
                {hoveredDay === day && hasCharges && (
                  <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white text-xs px-3 py-2 rounded-lg whitespace-nowrap z-20 animate-fade-in shadow-xl">
                    <div className="font-bold tabular-nums">${amount.toFixed(2)}</div>
                    <div className="text-slate-300">{getChargesForDay(day).length} charge{getChargesForDay(day).length !== 1 ? 's' : ''}</div>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-6 border-transparent border-t-slate-900"></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between mb-6">
        <span className="body-small font-medium text-slate-600">Less spending</span>
        <div className="flex space-x-2">
          <div className="w-4 h-4 bg-white border-2 border-slate-200 rounded-lg"></div>
          <div className="w-4 h-4 bg-gradient-to-br from-red-100 to-red-200 border-2 border-red-300 rounded-lg"></div>
          <div className="w-4 h-4 bg-gradient-to-br from-red-200 to-red-300 border-2 border-red-400 rounded-lg"></div>
          <div className="w-4 h-4 bg-gradient-to-br from-red-400 to-red-500 border-2 border-red-600 rounded-lg"></div>
          <div className="w-4 h-4 bg-gradient-to-br from-red-600 to-red-700 border-2 border-red-800 rounded-lg"></div>
        </div>
        <span className="body-small font-medium text-slate-600">More spending</span>
      </div>

      {/* Calendar Stats */}
      <div className="grid grid-cols-2 gap-6">
        <div className="text-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border border-slate-200">
          <p className="body-small font-semibold text-slate-600 mb-1">Active Days</p>
          <p className="heading-sm text-slate-900 tabular-nums">
            {calendarDays.filter(day => day && getDayAmount(day) > 0).length}
          </p>
        </div>
        <div className="text-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border border-slate-200">
          <p className="body-small font-semibold text-slate-600 mb-1">Avg Per Day</p>
          <p className="heading-sm text-slate-900 tabular-nums">
            ${(totalMonthSpending / calendarDays.filter(day => day && getDayAmount(day) > 0).length || 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Day Details Modal */}
      <DayDetailsModal 
        selectedDay={showModal ? selectedDay : null}
        onClose={closeModal}
      />
    </div>
  );
};

export default CalendarHeatmap;
