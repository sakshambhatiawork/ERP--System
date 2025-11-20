import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const FinanceChart = () => {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalesData();
  }, []);

  const fetchSalesData = async () => {
    try {
      const response = await fetch(`${API_URL}/sales`);
      const result = await response.json();
      const sales = result.data || result;

      // Group sales by date (last 7 days)
      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        last7Days.push({
          date: date.toISOString().split('T')[0],
          day: date.getDate(),
          sales: 0,
          revenue: 0
        });
      }

      // Aggregate sales data
      sales.forEach(sale => {
        const saleDate = new Date(sale.createdAt).toISOString().split('T')[0];
        const dayData = last7Days.find(d => d.date === saleDate);
        if (dayData) {
          dayData.sales += 1;
          dayData.revenue += sale.totalAmount || 0;
        }
      });

      // Format for chart (convert revenue to thousands for better display)
      const formattedData = last7Days.map(d => ({
        day: d.day.toString(),
        sales: d.sales,
        revenue: parseFloat((d.revenue / 1000).toFixed(2))
      }));

      setChartData(formattedData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching sales data:', error);
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Sales & Revenue (Last 7 Days)</h3>
        <div className="flex gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-600"></div>
            <span className="text-gray-600">Sales Count</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-gray-600">Revenue (K)</span>
          </div>
        </div>
      </div>
      {loading ? (
        <div className="h-[250px] flex items-center justify-center text-gray-500">
          Loading chart data...
        </div>
      ) : chartData.length === 0 ? (
        <div className="h-[250px] flex items-center justify-center text-gray-500">
          No sales data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="day" stroke="#999" />
            <YAxis stroke="#999" />
            <Tooltip />
            <Line 
              type="monotone" 
              dataKey="sales" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={{ fill: '#3b82f6', r: 4 }}
              name="Sales"
            />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke="#ef4444" 
              strokeWidth={2}
              dot={{ fill: '#ef4444', r: 4 }}
              name="Revenue (K)"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default FinanceChart;
