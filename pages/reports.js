import React, { useState, useEffect } from 'react';
import { Search, TrendingUp, Package, DollarSign, AlertTriangle, Download } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalProducts: 0,
    totalSales: 0,
    lowStockCount: 0
  });
  const [topProducts, setTopProducts] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [salesTrendData, setSalesTrendData] = useState([]);

  const handleExportSales = () => {
    window.open(`${API_URL}/reports/export/sales?format=csv`, '_blank');
  };

  const handleExportInventory = () => {
    window.open(`${API_URL}/reports/export/inventory?format=csv`, '_blank');
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  const fetchReportsData = async () => {
    try {
      // Use the dedicated reports API endpoints
      const [inventoryRes, salesRes, trendRes] = await Promise.all([
        fetch(`${API_URL}/reports/inventory-summary`),
        fetch(`${API_URL}/reports/sales-summary`),
        fetch(`${API_URL}/reports/sales-trend?days=7`)
      ]);

      const inventoryData = await inventoryRes.json();
      const salesData = await salesRes.json();
      const trendData = await trendRes.json();

      const inventory = inventoryData.data || {};
      const sales = salesData.data || {};
      const trend = trendData.data || [];

      // Set stats from backend reports
      setStats({
        totalRevenue: sales.totalRevenue || 0,
        totalProducts: inventory.totalProducts || 0,
        totalSales: sales.totalSales || 0,
        lowStockCount: inventory.lowStockProducts || 0
      });

      // Format trend data for chart
      const formattedTrend = trend.map(t => {
        const date = new Date(t._id);
        return {
          month: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          sales: t.totalSales,
          revenue: t.totalRevenue
        };
      });
      setSalesTrendData(formattedTrend);

      // Set top products from backend
      const topProds = (sales.topSellingProducts || []).slice(0, 5).map(p => ({
        name: p.productName,
        sales: p.totalQuantitySold,
        revenue: `₹${p.totalRevenue.toFixed(2)}`
      }));
      setTopProducts(topProds);

      // Get low stock products
      const productsRes = await fetch(`${API_URL}/reports/product-stock?lowStock=true`);
      const productsData = await productsRes.json();
      const products = productsData.data || [];

      const lowStockList = products.slice(0, 5).map(p => ({
        name: p.name,
        stock: p.quantity,
        threshold: p.lowStockThreshold,
        status: p.quantity === 0 ? 'Critical' : 'Low'
      }));
      setLowStockItems(lowStockList);

      // Set category data from inventory
      const categories = (inventory.stockByCategory || []).map((cat, idx) => ({
        name: cat._id,
        value: cat.totalProducts,
        color: ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ef4444'][idx % 6]
      }));
      setCategoryData(categories);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching reports data:', error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Logo and Name - Above Sidebar */}
      <div className="fixed top-0 left-0 z-20 bg-white px-6 py-6 w-64 flex items-center gap-3">
        <div className="bg-white p-2.5 rounded-xl">
          <div className="grid grid-cols-2 gap-1">
            <div className="w-2 h-2 bg-gray-900 rounded-sm"></div>
            <div className="w-2 h-2 bg-gray-900 rounded-sm"></div>
            <div className="w-2 h-2 bg-gray-900 rounded-sm"></div>
            <div className="w-2 h-2 bg-gray-900 rounded-sm"></div>
          </div>
        </div>
        <h1 className="text-lg font-bold text-gray-900">ERP System</h1>
      </div>

      <Sidebar />
      
      <div className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-white sticky top-0 z-10" style={{ borderTopRightRadius: '24px' }}>
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-semibold text-gray-800">Reports & Analytics</h1>
              <div className="flex gap-3">
                <button
                  onClick={handleExportSales}
                  className="group flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-gray-200 text-gray-700 rounded-xl hover:border-green-500 hover:text-green-600 hover:shadow-lg transition-all font-medium"
                >
                  <Download className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Sales Report
                </button>
                <button
                  onClick={handleExportInventory}
                  className="group flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl hover:shadow-xl transition-all font-medium"
                >
                  <Download className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  Inventory Report
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-8 py-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 shadow-lg text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white bg-opacity-20 rounded-lg">
                  <DollarSign className="w-6 h-6" />
                </div>
                <TrendingUp className="w-5 h-5 text-gray-300" />
              </div>
              <p className="text-sm text-gray-300 mb-1">Total Revenue</p>
              <p className="text-3xl font-bold">{loading ? 'Loading...' : `₹${stats.totalRevenue.toFixed(2)}`}</p>
              <p className="text-sm text-gray-300 mt-2">From all sales</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-md">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <Package className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">Total Products</p>
              <p className="text-3xl font-bold text-gray-800">{loading ? 'Loading...' : stats.totalProducts}</p>
              <p className="text-sm text-green-600 mt-2">{stats.totalProducts - stats.lowStockCount} in stock</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-md">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">Total Sales</p>
              <p className="text-3xl font-bold text-gray-800">{loading ? 'Loading...' : stats.totalSales}</p>
              <p className="text-sm text-purple-600 mt-2">All time</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-md">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <AlertTriangle className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">Low Stock Items</p>
              <p className="text-3xl font-bold text-gray-800">{loading ? 'Loading...' : stats.lowStockCount}</p>
              <p className="text-sm text-yellow-600 mt-2">Needs attention</p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Sales Trend Chart */}
            <div className="bg-white rounded-2xl p-6 shadow-md">
              <h3 className="text-lg font-semibold text-gray-800 mb-6">Sales & Revenue Trend (Last 7 Days)</h3>
              {loading || salesTrendData.length === 0 ? (
                <div className="h-[300px] flex items-center justify-center text-gray-500">
                  {loading ? 'Loading chart data...' : 'No sales data available'}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={salesTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month" stroke="#999" />
                    <YAxis stroke="#999" />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="sales" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="Sales Count"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      name="Revenue (₹)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Category Distribution */}
            <div className="bg-white rounded-2xl p-6 shadow-md">
              <h3 className="text-lg font-semibold text-gray-800 mb-6">Sales by Category</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Products and Low Stock */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Selling Products */}
            <div className="bg-white rounded-2xl shadow-md">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Top Selling Products</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {topProducts.map((product, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                          <span className="text-gray-700 font-bold">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{product.name}</p>
                          <p className="text-sm text-gray-500">{product.sales} units sold</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-800">{product.revenue}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Low Stock Alerts */}
            <div className="bg-white rounded-2xl shadow-md">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800">Low Stock Alerts</h3>
                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                  {lowStockItems.length} items
                </span>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {lowStockItems.map((item, index) => (
                    <div key={index} className="p-4 border-l-4 border-yellow-500 bg-yellow-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-5 h-5 text-yellow-600" />
                          <p className="font-medium text-gray-800">{item.name}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          item.status === 'Critical' 
                            ? 'bg-red-100 text-red-700' 
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <p className="text-gray-600">Current Stock: <span className="font-semibold">{item.stock}</span></p>
                        <p className="text-gray-600">Threshold: <span className="font-semibold">{item.threshold}</span></p>
                      </div>
                      <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${item.status === 'Critical' ? 'bg-red-500' : 'bg-yellow-500'}`}
                          style={{ width: `${(item.stock / item.threshold) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="w-full mt-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors">
                  View All Trends
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
