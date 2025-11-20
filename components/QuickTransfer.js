import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';

const users = [
  { id: 1, name: 'User 1', avatar: 'https://i.pravatar.cc/150?img=11', color: 'bg-orange-500' },
  { id: 2, name: 'User 2', avatar: 'https://i.pravatar.cc/150?img=12', color: 'bg-yellow-500' },
  { id: 3, name: 'User 3', avatar: 'https://i.pravatar.cc/150?img=13', color: 'bg-green-500' },
  { id: 4, name: 'User 4', avatar: 'https://i.pravatar.cc/150?img=14', color: 'bg-red-500' },
  { id: 5, name: 'User 5', avatar: 'https://i.pravatar.cc/150?img=15', color: 'bg-purple-500' },
  { id: 6, name: 'User 6', avatar: 'https://i.pravatar.cc/150?img=16', color: 'bg-pink-500' },
];

const QuickTransfer = () => {
  const [cardNumber, setCardNumber] = useState('0019 7852 1914 2514');

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-6">Quick Transfer</h3>

      {/* User Avatars Carousel */}
      <div className="flex items-center gap-3 mb-6 overflow-x-auto pb-2">
        {users.map((user) => (
          <div key={user.id} className="flex-shrink-0">
            <div className={`w-12 h-12 ${user.color} rounded-full flex items-center justify-center text-white font-medium text-sm shadow-md hover:scale-110 transition-transform cursor-pointer`}>
              {user.name.charAt(user.name.length - 1)}
            </div>
          </div>
        ))}
        <button className="flex-shrink-0 w-12 h-12 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-400 transition-colors">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Card Number Input */}
      <div className="mb-4">
        <label className="block text-sm text-gray-600 mb-2">Card Number</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            className="flex-1 px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            placeholder="Enter card number"
          />
          <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center">
            <span className="text-lg font-bold text-gray-600">VISA</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-md">
          Send Money
        </button>
        <button className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors">
          Save as Draft
        </button>
      </div>
    </div>
  );
};

export default QuickTransfer;
