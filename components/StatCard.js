import React from 'react';

const StatCard = ({ title, amount, icon: Icon, bgColor = 'bg-blue-600', textColor = 'text-white' }) => {
  return (
    <div className={`${bgColor} ${textColor} rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow`}>
      <div className="flex items-center justify-between mb-2">
        <div className={`${bgColor === 'bg-blue-600' ? 'bg-blue-500' : 'bg-white'} p-3 rounded-full`}>
          <Icon className={`w-6 h-6 ${bgColor === 'bg-blue-600' ? 'text-white' : 'text-blue-600'}`} />
        </div>
      </div>
      <div className="mt-4">
        <p className={`text-sm ${bgColor === 'bg-blue-600' ? 'text-blue-100' : 'text-gray-600'} mb-1`}>{title}</p>
        <p className="text-2xl font-bold">{amount}</p>
      </div>
    </div>
  );
};

export default StatCard;
