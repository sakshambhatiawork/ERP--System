import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, Package, Edit, Trash2, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/router';
import Sidebar from '../components/Sidebar';
import ProductModal from '../components/ProductModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Products() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Check authentication
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
      router.push('/');
    }
  }, [router]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [showLocationsModal, setShowLocationsModal] = useState(false);
  const [productLocations, setProductLocations] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, categoryFilter]);

  const fetchProducts = async () => {
    try {
      console.log('🔍 Fetching products from:', `${API_URL}/products`);
      const response = await fetch(`${API_URL}/products`);
      console.log('📡 Response status:', response.status);
      
      const result = await response.json();
      console.log('📦 Raw API response:', result);
      console.log('📦 Result type:', typeof result);
      console.log('📦 Is result an array?:', Array.isArray(result));
      console.log('📦 result.data exists?:', !!result.data);
      
      const data = result.data || result;
      console.log('✅ Processed data:', data);
      console.log('✅ Data length:', data.length);
      
      setProducts(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      showAlert('Failed to fetch products', 'error');
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;
    
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(p => p.category === categoryFilter);
    }
    
    setFilteredProducts(filtered);
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
  };

  const handleAddProduct = async (formData) => {
    try {
      const response = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        showAlert('Product added successfully!', 'success');
        fetchProducts();
      } else {
        showAlert('Failed to add product', 'error');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      showAlert('Error adding product', 'error');
    }
  };

  const handleEditProduct = async (formData) => {
    try {
      const response = await fetch(`${API_URL}/products/${selectedProduct._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        showAlert('Product updated successfully!', 'success');
        fetchProducts();
      } else {
        showAlert('Failed to update product', 'error');
      }
    } catch (error) {
      console.error('Error updating product:', error);
      showAlert('Error updating product', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        showAlert('Product deleted successfully!', 'success');
        fetchProducts();
      } else {
        showAlert('Failed to delete product', 'error');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      showAlert('Error deleting product', 'error');
    }
  };

  const getStockStatus = (quantity, threshold = 20) => {
    if (quantity === 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-700' };
    if (quantity <= threshold) return { label: 'Low Stock', color: 'bg-yellow-100 text-yellow-700' };
    return { label: 'In Stock', color: 'bg-green-100 text-green-700' };
  };

  const viewProductLocations = async (productId) => {
    try {
      const response = await fetch(`${API_URL}/product-locations/product/${productId}`);
      const result = await response.json();
      if (result.success) {
        setSelectedProduct(result.product);
        setProductLocations(result.locations);
        setShowLocationsModal(true);
      }
    } catch (error) {
      console.error('Error fetching product locations:', error);
      showAlert('Error fetching locations', 'error');
    }
  };

  const categories = ['all', ...new Set(products.map(p => p.category))];
  const stats = {
    total: products.length,
    inStock: products.filter(p => p.quantity > 20).length,
    lowStock: products.filter(p => p.quantity > 0 && p.quantity <= 20).length,
    outOfStock: products.filter(p => p.quantity === 0).length
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      
      {/* Alert Notification */}
      {alert.show && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-lg shadow-lg ${
          alert.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white flex items-center gap-3 animate-slide-in`}>
          <AlertCircle className="w-5 h-5" />
          <span>{alert.message}</span>
        </div>
      )}

      {/* Product Modal */}
      <ProductModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedProduct(null);
        }}
        onSave={selectedProduct ? handleEditProduct : handleAddProduct}
        product={selectedProduct}
      />

      {/* Product Locations Modal */}
      {showLocationsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{selectedProduct?.name}</h2>
                <p className="text-sm text-gray-500">SKU: {selectedProduct?.sku} | Total: {selectedProduct?.totalQuantity} units</p>
              </div>
              <button
                onClick={() => setShowLocationsModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {productLocations.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No location data available</p>
              ) : (
                <div className="space-y-3">
                  {productLocations.map((loc, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Package className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{loc.location}</p>
                          {loc.batchNumber && (
                            <p className="text-xs text-gray-500">Batch: {loc.batchNumber}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-gray-900">{loc.quantity}</p>
                        <p className="text-xs text-gray-500">units</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 px-6 py-4">
              <button
                onClick={() => setShowLocationsModal(false)}
                className="w-full px-6 py-2.5 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl hover:shadow-lg transition-all shadow-md font-medium"
              >
                Close
              </button>
            </div>
          </div>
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
      
      <div className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-white sticky top-0 z-10" style={{ borderTopRightRadius: '24px' }}>
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h1 className="text-3xl font-semibold text-gray-800">Inventory</h1>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search products..."
                    className="pl-12 pr-4 py-2.5 w-80 rounded-full bg-gray-100 border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
                
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-4 py-2.5 border-0 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat === 'all' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
                
                <button 
                  onClick={() => setShowModal(true)}
                  className="group flex items-center gap-2 bg-white border-2 border-gray-900 text-gray-900 px-6 py-2.5 rounded-xl hover:border-green-500 hover:text-green-600 transition-all shadow-sm font-medium"
                >
                  <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-8 py-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Total Products</p>
                <Package className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">In Stock</p>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.inStock}</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Low Stock</p>
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.lowStock}</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Out of Stock</p>
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.outOfStock}</p>
            </div>
          </div>

          {/* Products Table */}
          <div className="bg-white rounded-2xl shadow-sm">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">All Products</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">SKU</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Product Name</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Category</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Location</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Price</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Stock</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Status</th>
                    <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                        Loading products...
                      </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                        No products found
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product, index) => {
                      const status = getStockStatus(product.quantity);
                      return (
                        <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <span className="text-sm font-mono text-gray-800">{product.sku || 'N/A'}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                <Package className="w-5 h-5 text-gray-400" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-800">{product.name}</p>
                                {product.barcode && (
                                  <p className="text-xs text-gray-500">{product.barcode}</p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-600">{product.category}</span>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => viewProductLocations(product._id)}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              View Locations
                            </button>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-medium text-gray-800">₹{product.price}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-800">{product.quantity}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                              {status.label}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <button 
                                onClick={() => {
                                  setSelectedProduct(product);
                                  setShowModal(true);
                                }}
                                className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                              >
                                <Edit className="w-4 h-4" />
                                Edit
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(product._id)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-1"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </button>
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
    </div>
  );
}
