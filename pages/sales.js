import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, AlertCircle, Eye } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import SaleModal from '../components/SaleModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    fetchSales();
    fetchProducts();
  }, []);

  useEffect(() => {
    filterSales();
  }, [sales, searchTerm]);

  const fetchSales = async () => {
    try {
      console.log('🔍 Fetching sales from:', `${API_URL}/sales`);
      const response = await fetch(`${API_URL}/sales`);
      console.log('📡 Response status:', response.status);
      
      const result = await response.json();
      console.log('📦 Raw API response:', result);
      console.log('📦 Result type:', typeof result);
      console.log('📦 Is result an array?:', Array.isArray(result));
      console.log('📦 result.data exists?:', !!result.data);
      
      const data = result.data || result;
      console.log('✅ Processed data:', data);
      console.log('✅ Data length:', data.length);
      
      setSales(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (error) {
      console.error('❌ Error fetching sales:', error);
      showAlert('Failed to fetch sales', 'error');
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      const result = await response.json();
      const data = result.data || result;
      setProducts(Array.isArray(data) ? data.map(p => ({
        ...p,
        id: p._id,
        stock: p.quantity
      })) : []);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const filterSales = () => {
    if (searchTerm) {
      const filtered = sales.filter(s => 
        s.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.items?.some(item => item.productName?.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredSales(filtered);
    } else {
      setFilteredSales(sales);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
  };

  const handleCreateSale = async (formData) => {
    try {
      const response = await fetch(`${API_URL}/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{
            product: formData.productId,
            quantity: formData.quantity,
            priceAtSale: formData.unitPrice
          }],
          customerName: formData.customer,
          totalAmount: formData.totalAmount,
          paymentMethod: 'Cash',
          status: 'Completed'
        })
      });
      
      if (response.ok) {
        showAlert('Sale recorded successfully! Stock updated.', 'success');
        fetchSales();
        fetchProducts(); // Refresh products to show updated stock
        setShowModal(false);
      } else {
        const error = await response.json();
        showAlert(error.message || 'Failed to record sale', 'error');
      }
    } catch (error) {
      console.error('Error recording sale:', error);
      showAlert('Error recording sale', 'error');
    }
  };

  const stats = {
    total: filteredSales.reduce((sum, sale) => sum + (sale.totalAmount || 0), 0),
    orders: filteredSales.length,
    pending: filteredSales.filter(s => s.status === 'Pending').length,
    completed: filteredSales.filter(s => s.status === 'Completed' || !s.status).length
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      
      {/* Alert Notification */}
      {alert.show && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-lg shadow-lg ${
          alert.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white flex items-center gap-3`}>
          <AlertCircle className="w-5 h-5" />
          <span>{alert.message}</span>
        </div>
      )}

      {/* Sale Modal */}
      <SaleModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleCreateSale}
        products={products}
      />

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
      
      <div className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-white sticky top-0 z-10" style={{ borderTopRightRadius: '24px' }}>
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h1 className="text-3xl font-semibold text-gray-800">Sales</h1>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search sales..."
                    className="pl-12 pr-4 py-2.5 w-80 rounded-full bg-gray-100 border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
                
                <button 
                  onClick={() => setShowModal(true)}
                  className="group flex items-center gap-2 bg-gradient-to-r from-gray-900 to-black text-white px-6 py-2.5 rounded-xl hover:shadow-lg transition-all shadow-md font-medium"
                >
                  <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span>New Sale</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-8 py-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 shadow-md">
              <p className="text-sm text-gray-600 mb-2">Total Sales</p>
              <p className="text-3xl font-bold text-gray-800">₹{stats.total.toFixed(2)}</p>
              <p className="text-sm text-green-600 mt-2">+12.5% from last month</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-md">
              <p className="text-sm text-gray-600 mb-2">Orders</p>
              <p className="text-3xl font-bold text-gray-800">{stats.orders}</p>
              <p className="text-sm text-green-600 mt-2">+8.2% from last month</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-md">
              <p className="text-sm text-gray-600 mb-2">Pending</p>
              <p className="text-3xl font-bold text-gray-800">{stats.pending}</p>
              <p className="text-sm text-yellow-600 mt-2">Requires attention</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-md">
              <p className="text-sm text-gray-600 mb-2">Completed</p>
              <p className="text-3xl font-bold text-gray-800">{stats.completed}</p>
              <p className="text-sm text-gray-500 mt-2">{((stats.completed/stats.orders)*100).toFixed(1)}% completion rate</p>
            </div>
          </div>

          {/* Sales Table */}
          <div className="bg-white rounded-2xl shadow-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-800">Recent Sales</h2>
                <button className="flex items-center gap-2 text-gray-600 hover:text-gray-800 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors">
                  <Filter className="w-4 h-4" />
                  <span className="text-sm">Filter</span>
                </button>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Order ID</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Product</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Customer</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Date</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Quantity</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Amount</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Status</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                        Loading sales...
                      </td>
                    </tr>
                  ) : filteredSales.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                        No sales found
                      </td>
                    </tr>
                  ) : (
                    filteredSales.map((sale, index) => (
                      <tr key={sale._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-gray-800">{sale.saleNumber || `#${index + 1}`}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-800">
                            {sale.items && sale.items.length > 0 
                              ? sale.items.map(item => item.productName).join(', ')
                              : 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-800">{sale.customerName || 'Guest'}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">
                            {new Date(sale.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-800">{sale.totalItems || sale.items?.length || 0}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-gray-800">
                            ₹{(sale.totalAmount || 0).toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span 
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              sale.status === 'Completed' || !sale.status
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {sale.status || 'Completed'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
