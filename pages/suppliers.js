import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, AlertCircle, Building2, TrendingUp, DollarSign, Package } from 'lucide-react';
import { useRouter } from 'next/router';
import Sidebar from '../components/Sidebar';
import SupplierModal from '../components/SupplierModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Suppliers() {
    const router = useRouter();
    const [suppliers, setSuppliers] = useState([]);
    const [filteredSuppliers, setFilteredSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [showModal, setShowModal] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [alert, setAlert] = useState({ show: false, message: '', type: '' });

    // Check authentication
    useEffect(() => {
        const isLoggedIn = localStorage.getItem('isLoggedIn');
        if (!isLoggedIn) {
            router.push('/');
        }
    }, [router]);

    useEffect(() => {
        fetchSuppliers();
    }, []);

    useEffect(() => {
        filterSuppliers();
    }, [suppliers, searchTerm, statusFilter]);

    const fetchSuppliers = async () => {
        try {
            const response = await fetch(`${API_URL}/suppliers`);
            const result = await response.json();
            setSuppliers(result.data || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching suppliers:', error);
            showAlert('Failed to fetch suppliers', 'error');
            setLoading(false);
        }
    };

    const filterSuppliers = () => {
        let filtered = suppliers;

        if (searchTerm) {
            filtered = filtered.filter(s =>
                s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.companyName?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (statusFilter !== 'all') {
            filtered = filtered.filter(s => s.status === statusFilter);
        }

        setFilteredSuppliers(filtered);
    };

    const showAlert = (message, type) => {
        setAlert({ show: true, message, type });
        setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
    };

    const handleSave = async (formData) => {
        try {
            const url = selectedSupplier
                ? `${API_URL}/suppliers/${selectedSupplier._id}`
                : `${API_URL}/suppliers`;

            const method = selectedSupplier ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                showAlert(`Supplier ${selectedSupplier ? 'updated' : 'added'} successfully!`, 'success');
                fetchSuppliers();
                setShowModal(false);
                setSelectedSupplier(null);
            } else {
                const error = await response.json();
                showAlert(error.message || `Failed to ${selectedSupplier ? 'update' : 'add'} supplier`, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showAlert('Error saving supplier', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this supplier?')) return;

        try {
            const response = await fetch(`${API_URL}/suppliers/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (response.ok) {
                showAlert(result.message || 'Supplier deleted successfully!', 'success');
                fetchSuppliers();
            } else {
                showAlert(result.message || 'Failed to delete supplier', 'error');
            }
        } catch (error) {
            console.error('Error deleting supplier:', error);
            showAlert('Error deleting supplier', 'error');
        }
    };

    const openModal = (supplier = null) => {
        setSelectedSupplier(supplier);
        setShowModal(true);
    };

    const stats = {
        total: suppliers.length,
        active: suppliers.filter(s => s.status === 'Active').length,
        totalSpent: suppliers.reduce((sum, s) => sum + (s.totalAmountSpent || 0), 0),
        totalOrders: suppliers.reduce((sum, s) => sum + (s.totalOrders || 0), 0),
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <Sidebar />

            {/* Alert Notification */}
            {alert.show && (
                <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-lg shadow-lg ${alert.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                    } text-white flex items-center gap-3`}>
                    <AlertCircle className="w-5 h-5" />
                    <span>{alert.message}</span>
                </div>
            )}

            {/* Supplier Modal */}
            <SupplierModal
                isOpen={showModal}
                onClose={() => { setShowModal(false); setSelectedSupplier(null); }}
                onSave={handleSave}
                supplier={selectedSupplier}
            />

            {/* Main Content */}
            <div className="flex-1 ml-64">
                <header className="bg-white sticky top-0 z-10" style={{ borderTopRightRadius: '24px' }}>
                    <div className="px-8 py-6">
                        <div className="flex items-center justify-between">
                            <h1 className="text-3xl font-semibold text-gray-800">Suppliers</h1>

                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Search suppliers..."
                                        className="pl-12 pr-4 py-2.5 w-80 rounded-full bg-gray-100 border-0 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
                                    />
                                </div>

                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="px-4 py-2.5 border-0 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-700"
                                >
                                    <option value="all">All Status</option>
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>

                                <button
                                    onClick={() => openModal()}
                                    className="group flex items-center gap-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-2.5 rounded-xl hover:shadow-lg transition-all shadow-md font-medium"
                                >
                                    <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    <span>Add Supplier</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="px-8 py-6">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-2xl p-6 shadow-md">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm text-gray-600">Total Suppliers</p>
                                <Building2 className="w-5 h-5 text-purple-600" />
                            </div>
                            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                            <p className="text-sm text-gray-500 mt-2">{stats.active} active</p>
                        </div>

                        <div className="bg-white rounded-2xl p-6 shadow-md">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm text-gray-600">Total Spent</p>
                                <DollarSign className="w-5 h-5 text-green-600" />
                            </div>
                            <p className="text-3xl font-bold text-gray-900">₹{stats.totalSpent.toFixed(2)}</p>
                            <p className="text-sm text-gray-500 mt-2">All time</p>
                        </div>

                        <div className="bg-white rounded-2xl p-6 shadow-md">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm text-gray-600">Total Orders</p>
                                <Package className="w-5 h-5 text-blue-600" />
                            </div>
                            <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
                            <p className="text-sm text-gray-500 mt-2">Purchase orders</p>
                        </div>

                        <div className="bg-white rounded-2xl p-6 shadow-md">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-sm text-gray-600">Avg. Rating</p>
                                <TrendingUp className="w-5 h-5 text-orange-600" />
                            </div>
                            <p className="text-3xl font-bold text-gray-900">
                                {suppliers.length > 0
                                    ? (suppliers.reduce((sum, s) => sum + (s.reliabilityRating || 0), 0) / suppliers.length).toFixed(1)
                                    : '0.0'}
                            </p>
                            <p className="text-sm text-gray-500 mt-2">Out of 5.0</p>
                        </div>
                    </div>

                    {/* Suppliers Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {loading ? (
                            <div className="col-span-full text-center py-12 text-gray-500">
                                Loading suppliers...
                            </div>
                        ) : filteredSuppliers.length === 0 ? (
                            <div className="col-span-full text-center py-12 text-gray-500">
                                No suppliers found
                            </div>
                        ) : (
                            filteredSuppliers.map((supplier) => (
                                <div key={supplier._id} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                                                <Building2 className="w-6 h-6 text-purple-600" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-gray-900">{supplier.name}</h3>
                                                {supplier.companyName && (
                                                    <p className="text-sm text-gray-500">{supplier.companyName}</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => openModal(supplier)}
                                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                            >
                                                <Edit className="w-4 h-4 text-gray-600" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(supplier._id)}
                                                className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4 text-red-600" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-2 mb-4">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <span className="font-medium">Email:</span>
                                            <span>{supplier.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <span className="font-medium">Phone:</span>
                                            <span>{supplier.phone}</span>
                                        </div>
                                        {supplier.paymentTerms && (
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <span className="font-medium">Payment:</span>
                                                <span>{supplier.paymentTerms}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                        <div>
                                            <p className="text-xs text-gray-500">Orders</p>
                                            <p className="text-lg font-semibold text-gray-900">{supplier.totalOrders || 0}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Total Spent</p>
                                            <p className="text-lg font-semibold text-gray-900">₹{(supplier.totalAmountSpent || 0).toFixed(0)}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Rating</p>
                                            <p className="text-lg font-semibold text-gray-900">{(supplier.reliabilityRating || 5).toFixed(1)}</p>
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${supplier.status === 'Active'
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-gray-100 text-gray-700'
                                            }`}>
                                            {supplier.status}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
