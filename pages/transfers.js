import React, { useState, useEffect } from 'react';
import { Search, Plus, ArrowRightLeft, Package, MapPin, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/router';
import Sidebar from '../components/Sidebar';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Transfers() {
  const router = useRouter();
  const [transfers, setTransfers] = useState([]);
  const [filteredTransfers, setFilteredTransfers] = useState([]);
  const [products, setProducts] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [formData, setFormData] = useState({
    product: '',
    fromLocation: '',
    toLocation: '',
    quantity: '',
    reason: '',
  });

  // Check authentication
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
      router.push('/');
    }
  }, [router]);

  useEffect(() => {
    fetchTransfers();
    fetchProducts();
    fetchLocations();
  }, []);

  useEffect(() => {
    filterTransfers();
  }, [transfers, searchTerm, statusFilter]);

  const fetchTransfers = async () => {
    try {
      const response = await fetch(`${API_URL}/stock-movements`);
      const result = await response.json();
      setTransfers(result.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching transfers:', error);
      showAlert('Failed to fetch transfers', 'error');
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      const result = await response.json();
      setProducts(result.data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await fetch(`${API_URL}/locations`);
      const result = await response.json();
      setLocations(result.data || []);
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  const filterTransfers = () => {
    let filtered = transfers;
    
    if (searchTerm) {
      filtered = filtered.filter(t => 
        t.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.fromLocation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.toLocation?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => t.status === statusFilter);
    }
    
    setFilteredTransfers(filtered);
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.product || !formData.fromLocation || !formData.toLocation || !formData.quantity) {
      showAlert('Please fill all required fields', 'error');
      return;
    }

    if (formData.fromLocation === formData.toLocation) {
      showAlert('Source and destination locations cannot be the same', 'error');
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/stock-movements/transfer`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        showAlert('Transfer initiated successfully!', 'success');
        fetchTransfers();
        closeModal();
      } else {
        showAlert(result.message || 'Failed to create transfer', 'error');
      }
    } catch (error) {
      console.error('Error creating transfer:', error);
      showAlert('Error creating transfer', 'error');
    }
  };

  const handleComplete = async (id) => {
    if (!confirm('Mark this transfer as completed?')) return;
    
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/stock-movements/${id}/complete`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        showAlert('Transfer completed successfully!', 'success');
        fetchTransfers();
      } else {
        const result = await response.json();
        showAlert(result.message || 'Failed to complete transfer', 'error');
      }
    } catch (error) {
      console.error('Error completing transfer:', error);
      showAlert('Error completing transfer', 'error');
    }
  };

  const handleCancel = async (id) => {
    const reason = prompt('Enter cancellation reason:');
    if (!reason) return;
    
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/stock-movements/${id}/cancel`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ reason })
      });
      
      if (response.ok) {
        showAlert('Transfer cancelled successfully!', 'success');
        fetchTransfers();
      } else {
        const result = await response.json();
        showAlert(result.message || 'Failed to cancel transfer', 'error');
      }
    } catch (error) {
      console.error('Error cancelling transfer:', error);
      showAlert('Error cancelling transfer', 'error');
    }
  };

  const openModal = () => {
    setFormData({
      product: '',
      fromLocation: '',
      toLocation: '',
      quantity: '',
      reason: '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
      in_transit: { label: 'In Transit', color: 'bg-blue-100 text-blue-700', icon: ArrowRightLeft },
      completed: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: CheckCircle },
      cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
    };
    return badges[status] || badges.pending;
  };

  const stats = {
    total: transfers.length,
    pending: transfers.filter(t => t.status === 'pending').length,
    inTransit: transfers.filter(t => t.status === 'in_transit').length,
    completed: transfers.filter(t => t.status === 'completed').length,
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

      {/* Main Content */}
      <div className="flex-1 ml-64">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-semibold text-gray-800">Stock Transfers</h1>

              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search transfers..."
                    className="pl-12 pr-4 py-2.5 w-80 rounded-full bg-gray-100 border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
                
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2.5 border-0 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="in_transit">In Transit</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                
                <button 
                  onClick={openModal}
                  className="flex items-center gap-2 bg-white border-2 border-gray-900 text-gray-900 px-6 py-2.5 rounded-xl hover:border-green-500 hover:text-green-600 transition-all shadow-sm font-medium"
                >
                  <Plus className="w-5 h-5" />
                  <span>New Transfer</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="px-8 py-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Total Transfers</p>
                <ArrowRightLeft className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Pending</p>
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">In Transit</p>
                <ArrowRightLeft className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.inTransit}</p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Completed</p>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.completed}</p>
            </div>
          </div>

          {/* Transfers Table */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Product</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">From</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">To</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Quantity</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Status</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Date</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                        Loading transfers...
                      </td>
                    </tr>
                  ) : filteredTransfers.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                        No transfers found
                      </td>
                    </tr>
                  ) : (
                    filteredTransfers.map((transfer) => {
                      const statusBadge = getStatusBadge(transfer.status);
                      const StatusIcon = statusBadge.icon;
                      const date = new Date(transfer.createdAt).toLocaleDateString();
                      
                      return (
                        <tr key={transfer._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                <Package className="w-5 h-5 text-gray-400" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-800">{transfer.product?.name || 'N/A'}</p>
                                <p className="text-xs text-gray-500">{transfer.product?.sku || ''}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-600">{transfer.fromLocation || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-600">{transfer.toLocation || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-medium text-gray-800">{transfer.quantity}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${statusBadge.color}`}>
                              <StatusIcon className="w-3 h-3" />
                              {statusBadge.label}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-600">{date}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {(transfer.status === 'pending' || transfer.status === 'in_transit') && (
                                <button
                                  onClick={() => handleComplete(transfer._id)}
                                  className="text-green-600 hover:text-green-800 text-sm font-medium"
                                >
                                  Complete
                                </button>
                              )}
                              {transfer.status === 'pending' && (
                                <button
                                  onClick={() => handleCancel(transfer._id)}
                                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-2xl font-bold text-gray-800">New Stock Transfer</h2>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                {/* Product Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product *
                  </label>
                  <select
                    value={formData.product}
                    onChange={(e) => {
                      const product = products.find(p => p._id === e.target.value);
                      setFormData({ 
                        ...formData, 
                        product: e.target.value,
                        fromLocation: product?.location || ''
                      });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Product</option>
                    {products.map(product => (
                      <option key={product._id} value={product._id}>
                        {product.name} - {product.sku} (Stock: {product.quantity})
                      </option>
                    ))}
                  </select>
                </div>

                {/* From and To Locations */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      From Location *
                    </label>
                    <select
                      value={formData.fromLocation}
                      onChange={(e) => setFormData({ ...formData, fromLocation: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Location</option>
                      {locations.map(location => (
                        <option key={location._id} value={location.name}>
                          {location.name} ({location.type})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      To Location *
                    </label>
                    <select
                      value={formData.toLocation}
                      onChange={(e) => setFormData({ ...formData, toLocation: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Location</option>
                      {locations.map(location => (
                        <option key={location._id} value={location.name}>
                          {location.name} ({location.type})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    required
                  />
                </div>

                {/* Reason */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason (Optional)
                  </label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="E.g., Restocking retail location, customer order fulfillment..."
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-2.5 bg-white border-2 border-gray-300 text-gray-700 rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl hover:shadow-lg transition-all shadow-md font-medium"
                >
                  Create Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
