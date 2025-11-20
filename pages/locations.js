import React, { useState, useEffect } from 'react';
import { Search, Plus, MapPin, Edit, Trash2, AlertCircle, Warehouse, Store, Package } from 'lucide-react';
import { useRouter } from 'next/router';
import Sidebar from '../components/Sidebar';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Locations() {
  const router = useRouter();
  const [locations, setLocations] = useState([]);
  const [filteredLocations, setFilteredLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [formData, setFormData] = useState({
    name: '',
    type: 'warehouse',
    address: { street: '', city: '', state: '', zipCode: '', country: '' },
    contact: { manager: '', phone: '', email: '' },
    capacity: '',
    currentStock: 0,
  });

  // Check authentication
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn) {
      router.push('/');
    }
  }, [router]);

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    filterLocations();
  }, [locations, searchTerm, typeFilter]);

  const fetchLocations = async () => {
    try {
      const response = await fetch(`${API_URL}/locations`);
      const result = await response.json();
      setLocations(result.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching locations:', error);
      showAlert('Failed to fetch locations', 'error');
      setLoading(false);
    }
  };

  const filterLocations = () => {
    let filtered = locations;
    
    if (searchTerm) {
      filtered = filtered.filter(l => 
        l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.address?.city?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (typeFilter !== 'all') {
      filtered = filtered.filter(l => l.type === typeFilter);
    }
    
    setFilteredLocations(filtered);
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const url = selectedLocation 
        ? `${API_URL}/locations/${selectedLocation._id}`
        : `${API_URL}/locations`;
      
      const method = selectedLocation ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        showAlert(`Location ${selectedLocation ? 'updated' : 'added'} successfully!`, 'success');
        fetchLocations();
        closeModal();
      } else {
        showAlert(`Failed to ${selectedLocation ? 'update' : 'add'} location`, 'error');
      }
    } catch (error) {
      console.error('Error:', error);
      showAlert('Error saving location', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this location?')) return;
    
    try {
      const response = await fetch(`${API_URL}/locations/${id}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        showAlert('Location deleted successfully!', 'success');
        fetchLocations();
      } else {
        showAlert('Failed to delete location', 'error');
      }
    } catch (error) {
      console.error('Error deleting location:', error);
      showAlert('Error deleting location', 'error');
    }
  };

  const openModal = (location = null) => {
    if (location) {
      setSelectedLocation(location);
      setFormData({
        name: location.name || '',
        type: location.type || 'warehouse',
        address: location.address || { street: '', city: '', state: '', zipCode: '', country: '' },
        contact: location.contact || { manager: '', phone: '', email: '' },
        capacity: location.capacity || '',
        currentStock: location.currentStock || 0,
      });
    } else {
      setSelectedLocation(null);
      setFormData({
        name: '',
        type: 'warehouse',
        address: { street: '', city: '', state: '', zipCode: '', country: '' },
        contact: { manager: '', phone: '', email: '' },
        capacity: '',
        currentStock: 0,
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedLocation(null);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'warehouse': return <Warehouse className="w-5 h-5 text-blue-600" />;
      case 'store': return <Store className="w-5 h-5 text-green-600" />;
      case 'distribution_center': return <Package className="w-5 h-5 text-purple-600" />;
      default: return <MapPin className="w-5 h-5 text-gray-600" />;
    }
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
              <h1 className="text-3xl font-semibold text-gray-800">Locations</h1>

              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search locations..."
                    className="pl-12 pr-4 py-2.5 w-80 rounded-full bg-gray-100 border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
                
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-4 py-2.5 border-0 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                >
                  <option value="all">All Types</option>
                  <option value="warehouse">Warehouse</option>
                  <option value="store">Store</option>
                  <option value="distribution_center">Distribution Center</option>
                  <option value="virtual">Virtual</option>
                </select>
                
                <button 
                  onClick={() => openModal()}
                  className="flex items-center gap-2 bg-white border-2 border-gray-900 text-gray-900 px-6 py-2.5 rounded-xl hover:border-green-500 hover:text-green-600 transition-all shadow-sm font-medium"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Location</span>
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
                <p className="text-sm text-gray-600">Total Locations</p>
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{locations.length}</p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Warehouses</p>
                <Warehouse className="w-5 h-5 text-purple-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {locations.filter(l => l.type === 'warehouse').length}
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Stores</p>
                <Store className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {locations.filter(l => l.type === 'store').length}
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600">Distribution Centers</p>
                <Package className="w-5 h-5 text-orange-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {locations.filter(l => l.type === 'distribution_center').length}
              </p>
            </div>
          </div>

          {/* Locations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full text-center py-12 text-gray-500">
                Loading locations...
              </div>
            ) : filteredLocations.length === 0 ? (
              <div className="col-span-full text-center py-12 text-gray-500">
                No locations found
              </div>
            ) : (
              filteredLocations.map((location) => (
                <div key={location._id} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getTypeIcon(location.type)}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{location.name}</h3>
                        <p className="text-sm text-gray-500 capitalize">{location.type.replace('_', ' ')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openModal(location)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(location._id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>

                  {location.address && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600">
                        {location.address.street && `${location.address.street}, `}
                        {location.address.city && `${location.address.city}, `}
                        {location.address.state} {location.address.zipCode}
                      </p>
                    </div>
                  )}

                  {location.contact && (
                    <div className="mb-4 space-y-1">
                      {location.contact.manager && (
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Manager:</span> {location.contact.manager}
                        </p>
                      )}
                      {location.contact.phone && (
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Phone:</span> {location.contact.phone}
                        </p>
                      )}
                    </div>
                  )}

                  {location.capacity && (
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div>
                        <p className="text-xs text-gray-500">Capacity</p>
                        <p className="text-lg font-semibold text-gray-900">{location.capacity}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Current Stock</p>
                        <p className="text-lg font-semibold text-gray-900">{location.currentStock || 0}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Utilization</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {location.capacity ? Math.round((location.currentStock || 0) / location.capacity * 100) : 0}%
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </main>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-2xl font-bold text-gray-800">
                {selectedLocation ? 'Edit Location' : 'Add New Location'}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                {/* Name and Type */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type *
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="warehouse">Warehouse</option>
                      <option value="store">Store</option>
                      <option value="distribution_center">Distribution Center</option>
                      <option value="virtual">Virtual</option>
                    </select>
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <input
                    type="text"
                    placeholder="Street"
                    value={formData.address.street}
                    onChange={(e) => setFormData({ ...formData, address: { ...formData.address, street: e.target.value } })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="City"
                      value={formData.address.city}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, city: e.target.value } })}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={formData.address.state}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, state: e.target.value } })}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="ZIP"
                      value={formData.address.zipCode}
                      onChange={(e) => setFormData({ ...formData, address: { ...formData.address, zipCode: e.target.value } })}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Contact */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contact Information</label>
                  <input
                    type="text"
                    placeholder="Manager Name"
                    value={formData.contact.manager}
                    onChange={(e) => setFormData({ ...formData, contact: { ...formData.contact, manager: e.target.value } })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="tel"
                      placeholder="Phone"
                      value={formData.contact.phone}
                      onChange={(e) => setFormData({ ...formData, contact: { ...formData.contact, phone: e.target.value } })}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={formData.contact.email}
                      onChange={(e) => setFormData({ ...formData, contact: { ...formData.contact, email: e.target.value } })}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Capacity */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Capacity
                  </label>
                  <input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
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
                  {selectedLocation ? 'Update Location' : 'Add Location'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
