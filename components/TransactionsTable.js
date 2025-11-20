import React from 'react';

const transactions = [
  {
    id: 1,
    name: 'Gearview Williamson',
    company: 'Figma',
    date: '12/02/22',
    time: '10:27:49 AM',
    amount: '₹112',
    status: 'Pending',
    avatar: 'https://i.pravatar.cc/150?img=1'
  },
  {
    id: 2,
    name: 'Courtney Henry',
    company: 'Netflix',
    date: '19/03/22',
    time: '10:22:01 AM',
    amount: '₹18.21',
    status: 'Completed',
    avatar: 'https://i.pravatar.cc/150?img=2'
  },
  {
    id: 3,
    name: 'Eleanor Pena',
    company: 'Spotify',
    date: '16/02/22',
    time: '10:13:34 AM',
    amount: '₹12.18',
    status: 'Completed',
    avatar: 'https://i.pravatar.cc/150?img=3'
  },
];

const TransactionsTable = () => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-md">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Transactions</h3>
        <button className="text-gray-400 text-sm">Recent</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-sm font-medium text-gray-500 pb-3">User</th>
              <th className="text-left text-sm font-medium text-gray-500 pb-3">Date</th>
              <th className="text-left text-sm font-medium text-gray-500 pb-3">Amount</th>
              <th className="text-left text-sm font-medium text-gray-500 pb-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={transaction.avatar} 
                      alt={transaction.name}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-800">{transaction.name}</p>
                      <p className="text-xs text-gray-500">{transaction.company}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4">
                  <div>
                    <p className="text-sm text-gray-800">{transaction.date}</p>
                    <p className="text-xs text-gray-500">{transaction.time}</p>
                  </div>
                </td>
                <td className="py-4">
                  <p className="text-sm font-medium text-gray-800">{transaction.amount}</p>
                </td>
                <td className="py-4">
                  <span 
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      transaction.status === 'Completed' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {transaction.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionsTable;
