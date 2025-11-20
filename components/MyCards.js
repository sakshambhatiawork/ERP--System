import React from 'react';
import { CreditCard } from 'lucide-react';

const MyCards = () => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">My Cards</h3>
        <button className="text-gray-400 text-sm">•••</button>
      </div>

      {/* Credit Card Design */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white mb-6 shadow-lg">
        <div className="flex justify-between items-start mb-8">
          <div>
            <p className="text-xs text-blue-200 mb-1">Balance</p>
            <p className="text-2xl font-bold">₹2190.19</p>
          </div>
          <CreditCard className="w-8 h-8 text-blue-300" />
        </div>

        <div className="flex justify-between items-end">
          <div>
            <p className="text-xs text-blue-200 mb-1">Card Number</p>
            <p className="text-sm font-medium tracking-wider">•••• 7852 0793 2614</p>
            <p className="text-xs text-blue-200 mt-2">03/25</p>
          </div>
          <div className="text-right">
            <div className="text-xl font-bold">VISA</div>
          </div>
        </div>
      </div>

      {/* Balance Stats */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Your Balance</span>
          <span className="text-lg font-semibold text-gray-800">₹2190.19</span>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">USD / US Dollar</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-green-600 text-sm font-medium">+0.83%</span>
            <span className="text-sm text-gray-500">Active</span>
          </div>
        </div>
      </div>

      <button className="w-full mt-4 py-2 text-blue-600 text-sm font-medium hover:bg-blue-50 rounded-lg transition-colors flex items-center justify-center gap-2">
        <span>+</span> Add New Card
      </button>
    </div>
  );
};

export default MyCards;
