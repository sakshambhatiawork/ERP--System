import React, { useState, useEffect } from 'react';
import { Search, Package, DollarSign, TrendingUp, AlertCircle, Plus, ShoppingCart, FileText, Bell } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import FinanceChart from '../components/FinanceChart';
import ExpensesChart from '../components/ExpensesChart';
import { useRouter } from 'next/router';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Dashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalRevenue: 0,
    lowStockCount: 0,
    totalSales: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentSales, setRecentSales] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [userProfile, setUserProfile] = useState({ name: 'Admin User' });
  const [sendingNotification, setSendingNotification] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });

  // Check authentication
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
      router.push('/');
    }
    
    // Load user profile
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
    }
  }, [router]);

  useEffect(() => {
    fetchDashboardData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch products
      const productsResponse = await fetch(`${API_URL}/products`);
      const productsData = await productsResponse.json();
      const products = productsData.data || productsData;

      // Fetch sales
      const salesResponse = await fetch(`${API_URL}/sales`);
      const salesData = await salesResponse.json();
      const sales = salesData.data || salesData;

      // Calculate stats
      const totalProducts = products.length;
      const lowStockCount = products.filter(p => p.quantity <= p.lowStockThreshold).length;
      const totalRevenue = sales.reduce((sum, sale) => sum + (sale.totalAmount || 0), 0);
      const totalSales = sales.length;

      // Get recent 5 sales
      const recent = sales.slice(0, 5);
      setRecentSales(recent);

      // Get low stock products (top 5)
      const lowStock = products
        .filter(p => p.quantity <= p.lowStockThreshold)
        .sort((a, b) => a.quantity - b.quantity)
        .slice(0, 5);
      setLowStockProducts(lowStock);

      setStats({
        totalProducts,
        totalRevenue,
        lowStockCount,
        totalSales
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 4000);
  };

  const handleSendNotifications = async () => {
    if (lowStockProducts.length === 0) {
      showAlert('No low stock products to notify about', 'warning');
      return;
    }

    setSendingNotification(true);
    try {
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        showAlert('Session expired. Please logout and login again.', 'error');
        setSendingNotification(false);
        return;
      }
      
      const response = await fetch(`${API_URL}/notifications/check-low-stock`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      
      if (response.ok) {
        showAlert('Notifications sent successfully! Check your email and WhatsApp.', 'success');
      } else {
        if (response.status === 401) {
          showAlert('Session expired. Please logout and login again.', 'error');
        } else {
          showAlert(data.message || 'Failed to send notifications', 'error');
        }
      }
    } catch (error) {
      showAlert('Error sending notifications. Please try again.', 'error');
      console.error('Notification error:', error);
    } finally {
      setSendingNotification(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Alert Notification */}
      {alert.show && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-xl shadow-2xl ${
          alert.type === 'success' ? 'bg-green-500' : 
          alert.type === 'warning' ? 'bg-yellow-500' : 
          'bg-red-500'
        } text-white flex items-center gap-3 animate-slide-in min-w-[300px]`}>
          {alert.type === 'success' && (
            <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          {alert.type === 'warning' && (
            <AlertCircle className="w-6 h-6 flex-shrink-0" />
          )}
          {alert.type === 'error' && (
            <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          <span className="font-medium">{alert.message}</span>
        </div>
      )}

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

      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content Area */}
      <div className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-white sticky top-0 z-10" style={{ borderTopRightRadius: '24px' }}>
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              {/* Left: Page Title */}
              <div className="flex items-center gap-4">
                <h2 className="text-3xl font-semibold text-gray-800">Dashboard</h2>
              </div>

              {/* Right: Search and Profile */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="pl-12 pr-4 py-2.5 w-96 rounded-full bg-gray-100 border-0 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all"
                  />
                </div>
                
                <button className="p-2.5 hover:bg-gray-100 rounded-full transition-colors">
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </button>

                <button className="p-2.5 hover:bg-gray-100 rounded-full transition-colors">
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>

                <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center text-white font-semibold cursor-pointer hover:bg-black transition-all border-2 border-gray-800">
                  {userProfile.name.charAt(0)}
                </div>
              </div>
            </div>
          </div>
        </header>

      {/* Main Content */}
      <main className="px-8 py-6">
        {/* Quick Stats Section with Modern Cards */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Quick Overview</h2>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Live Data</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Total Products Card */}
            <div className="group bg-gradient-to-br from-blue-50 to-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-blue-100 hover:border-blue-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-blue-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <Package className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">+12%</span>
                </div>
                <p className="text-sm text-gray-600 mb-1">Total Products</p>
                <p className="text-3xl font-bold text-gray-900">{loading ? '...' : stats.totalProducts}</p>
              </div>
            </div>

            {/* Total Revenue Card */}
            <div className="group bg-gradient-to-br from-green-50 to-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-green-100 hover:border-green-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-100 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-green-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                  <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">+8%</span>
                </div>
                <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900">{loading ? '...' : `₹${stats.totalRevenue.toFixed(2)}`}</p>
              </div>
            </div>

            {/* Total Sales Card */}
            <div className="group bg-gradient-to-br from-purple-50 to-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-purple-100 hover:border-purple-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-purple-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                  <span className="text-xs font-medium text-purple-600 bg-purple-100 px-2 py-1 rounded-full">+15%</span>
                </div>
                <p className="text-sm text-gray-600 mb-1">Total Sales</p>
                <p className="text-3xl font-bold text-gray-900">{loading ? '...' : stats.totalSales}</p>
              </div>
            </div>

            {/* Low Stock Card */}
            <div className="group bg-gradient-to-br from-orange-50 to-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-orange-100 hover:border-orange-200 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-100 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="p-3 bg-orange-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <AlertCircle className="w-6 h-6 text-orange-600" />
                  </div>
                  {stats.lowStockCount > 0 && (
                    <span className="text-xs font-medium text-orange-600 bg-orange-100 px-2 py-1 rounded-full animate-pulse">Alert</span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-1">Low Stock Items</p>
                <p className="text-3xl font-bold text-gray-900">{loading ? '...' : stats.lowStockCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            <FinanceChart />
            <ExpensesChart />
          </div>
          
          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Recent Activity Card */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
                <Bell className="w-5 h-5 text-gray-400" />
              </div>
              <div className="space-y-4">
                {loading ? (
                  <p className="text-sm text-gray-500 text-center py-4">Loading...</p>
                ) : recentSales.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
                ) : (
                  recentSales.map((sale, idx) => (
                    <div key={sale._id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">New Sale #{sale.saleNumber}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {sale.totalItems} items • ₹{sale.totalAmount}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(sale.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <button 
                onClick={() => router.push('/sales')}
                className="w-full mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View all activity →
              </button>
            </div>

            {/* Low Stock Alerts Card */}
            <div className="bg-gradient-to-br from-orange-50 to-white rounded-2xl shadow-sm p-6 border border-orange-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Low Stock Alerts</h3>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-orange-600">{stats.lowStockCount}</span>
                </div>
              </div>
              <div className="space-y-3">
                {loading ? (
                  <p className="text-sm text-gray-500 text-center py-4">Loading...</p>
                ) : lowStockProducts.length === 0 ? (
                  <div className="text-center py-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Package className="w-6 h-6 text-green-600" />
                    </div>
                    <p className="text-sm text-gray-500">All stocks are healthy!</p>
                  </div>
                ) : (
                  lowStockProducts.map((product) => (
                    <div key={product._id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-100 hover:border-orange-200 transition-colors">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{product.name}</p>
                        <p className="text-xs text-gray-500 mt-1">{product.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-orange-600">{product.quantity}</p>
                        <p className="text-xs text-gray-400">left</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {lowStockProducts.length > 0 && (
                <div className="mt-4 space-y-2">
                  <button 
                    onClick={() => router.push('/products')}
                    className="w-full text-sm text-orange-600 hover:text-orange-700 font-medium"
                  >
                    Restock items →
                  </button>
                  <button 
                    onClick={handleSendNotifications}
                    disabled={sendingNotification}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-gray-900 to-black text-white px-4 py-2.5 rounded-xl hover:shadow-lg transition-all shadow-md font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Bell className="w-4 h-4" />
                    {sendingNotification ? 'Sending...' : 'Send Alerts'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Section - Removed */}
        <div className="fixed bottom-8 right-8 z-40">
          <div className="relative">
            {showQuickActions && (
              <div className="absolute bottom-16 right-0 bg-white rounded-2xl shadow-2xl p-4 w-56 animate-slide-up">
                <button 
                  onClick={() => { router.push('/products'); setShowQuickActions(false); }}
                  className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors text-left"
                >
                  <Package className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-medium text-gray-800">Add Product</span>
                </button>
                <button 
                  onClick={() => { router.push('/sales'); setShowQuickActions(false); }}
                  className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors text-left"
                >
                  <ShoppingCart className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-gray-800">New Sale</span>
                </button>
                <button 
                  onClick={() => { router.push('/reports'); setShowQuickActions(false); }}
                  className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors text-left"
                >
                  <FileText className="w-5 h-5 text-purple-600" />
                  <span className="text-sm font-medium text-gray-800">Reports</span>
                </button>
              </div>
            )}
            <button
              onClick={() => setShowQuickActions(!showQuickActions)}
              className={`w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center group ${showQuickActions ? 'rotate-45' : ''}`}
            >
              <Plus className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
            </button>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
