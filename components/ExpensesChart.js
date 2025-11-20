import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const ExpensesChart = () => {
  const [categoryData, setCategoryData] = useState([]);
  const [stats, setStats] = useState({ daily: 0, monthly: 0, yearly: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProductCategories();
  }, []);

  const fetchProductCategories = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      const result = await response.json();
      const products = result.data || result;

      // Group by category and calculate inventory value
      const categoryMap = {};
      let totalValue = 0;

      products.forEach(p => {
        const category = p.category || 'Other';
        const value = p.price * p.quantity;
        categoryMap[category] = (categoryMap[category] || 0) + value;
        totalValue += value;
      });

      // Convert to array with actual values and percentages
      const colors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ef4444'];
      const data = Object.entries(categoryMap).map(([name, value], idx) => ({
        name,
        value: value,
        percentage: parseFloat(((value / totalValue) * 100).toFixed(1)),
        color: colors[idx % colors.length]
      }));

      // Fetch sales for stats
      const salesResponse = await fetch(`${API_URL}/sales`);
      const salesResult = await salesResponse.json();
      const sales = salesResult.data || salesResult;

      const now = new Date();
      const today = new Date(now.setHours(0, 0, 0, 0));
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      const daily = sales
        .filter(s => new Date(s.createdAt) >= today)
        .reduce((sum, s) => sum + (s.totalAmount || 0), 0);

      const monthly = sales
        .filter(s => new Date(s.createdAt) >= monthStart)
        .reduce((sum, s) => sum + (s.totalAmount || 0), 0);

      const yearly = sales
        .reduce((sum, s) => sum + (s.totalAmount || 0), 0);

      setCategoryData(data);
      setStats({ daily, monthly, yearly });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching category data:', error);
      setLoading(false);
    }
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white px-4 py-2 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-800">{payload[0].name}</p>
          <p className="text-sm text-gray-600">Value: ₹{payload[0].value.toFixed(2)}</p>
          <p className="text-sm text-gray-600">{payload[0].payload.percentage}% of inventory</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Inventory Value by Category</h3>
      </div>
      
      {loading ? (
        <div className="h-[200px] flex items-center justify-center text-gray-500">
          Loading...
        </div>
      ) : categoryData.length === 0 ? (
        <div className="h-[200px] flex items-center justify-center text-gray-500">
          No data available
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {categoryData.map((item, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-gray-700 font-medium">{item.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-800">₹{item.value.toFixed(0)}</p>
                  <p className="text-xs text-gray-500">{item.percentage}%</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Revenue Overview</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-xs text-blue-600 font-medium mb-1">Today</p>
                <p className="text-lg font-bold text-blue-700">₹{stats.daily.toFixed(2)}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3">
                <p className="text-xs text-purple-600 font-medium mb-1">This Month</p>
                <p className="text-lg font-bold text-purple-700">₹{stats.monthly.toFixed(2)}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3">
                <p className="text-xs text-green-600 font-medium mb-1">All Time</p>
                <p className="text-lg font-bold text-green-700">₹{stats.yearly.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ExpensesChart;
