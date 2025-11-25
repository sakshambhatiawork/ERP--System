import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, AlertCircle, Eye, Trash2, X } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import QuotationModal from '../components/QuotationModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Quotations() {
    const [quotations, setQuotations] = useState([]);
    const [products, setProducts] = useState([]);
    const [filteredQuotations, setFilteredQuotations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [alert, setAlert] = useState({ show: false, message: '', type: '' });

    useEffect(() => {
        fetchQuotations();
        fetchProducts();
    }, []);

    useEffect(() => {
        filterQuotations();
    }, [quotations, searchTerm]);

    const fetchQuotations = async () => {
        try {
            const response = await fetch(`${API_URL}/quotations`);
            const result = await response.json();
            const data = result.data || result;
            setQuotations(Array.isArray(data) ? data : []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching quotations:', error);
            showAlert('Failed to fetch quotations', 'error');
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

    const filterQuotations = () => {
        if (searchTerm) {
            const filtered = quotations.filter(q =>
                q.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                q.quotationNumber?.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredQuotations(filtered);
        } else {
            setFilteredQuotations(quotations);
        }
    };

    const showAlert = (message, type) => {
        setAlert({ show: true, message, type });
        setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
    };

    const handleCreateQuotation = async (formData) => {
        try {
            const response = await fetch(`${API_URL}/quotations`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: [{
                        product: formData.productId,
                        quantity: formData.quantity,
                        unitPrice: formData.unitPrice,
                    }],
                    customerName: formData.customerName,
                    customerEmail: formData.customerEmail,
                    customerPhone: formData.customerPhone,
                    customerAddress: formData.customerAddress,
                    validUntil: formData.validUntil,
                    notes: formData.notes,
                })
            });

            if (response.ok) {
                showAlert('Quotation created successfully!', 'success');
                fetchQuotations();
                setShowModal(false);
            } else {
                const error = await response.json();
                showAlert(error.message || 'Failed to create quotation', 'error');
            }
        } catch (error) {
            console.error('Error creating quotation:', error);
            showAlert('Error creating quotation', 'error');
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            const response = await fetch(`${API_URL}/quotations/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                showAlert(`Quotation status updated to ${newStatus}`, 'success');
                fetchQuotations();
            } else {
                const error = await response.json();
                showAlert(error.message || 'Failed to update status', 'error');
            }
        } catch (error) {
            console.error('Error updating status:', error);
            showAlert('Error updating status', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this quotation?')) return;

        try {
            const response = await fetch(`${API_URL}/quotations/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                showAlert('Quotation deleted successfully', 'success');
                fetchQuotations();
            } else {
                const error = await response.json();
                showAlert(error.message || 'Failed to delete quotation', 'error');
            }
        } catch (error) {
            console.error('Error deleting quotation:', error);
            showAlert('Error deleting quotation', 'error');
        }
    };

    const handleView = (quotation) => {
        setSelectedQuotation(quotation);
        setShowViewModal(true);
    };

    const stats = {
        total: filteredQuotations.reduce((sum, q) => sum + (q.totalAmount || 0), 0),
        count: filteredQuotations.length,
        draft: filteredQuotations.filter(q => q.status === 'Draft').length,
        sent: filteredQuotations.filter(q => q.status === 'Sent').length,
        accepted: filteredQuotations.filter(q => q.status === 'Accepted').length,
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Draft': return 'bg-gray-100 text-gray-700';
            case 'Sent': return 'bg-blue-100 text-blue-700';
            case 'Accepted': return 'bg-green-100 text-green-700';
            case 'Rejected': return 'bg-red-100 text-red-700';
            case 'Expired': return 'bg-yellow-100 text-yellow-700';
            default: return 'bg-gray-100 text-gray-700';
        }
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

            {/* Quotation Modal */}
            <QuotationModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSave={handleCreateQuotation}
                products={products}
            />

            {/* View Quotation Modal */}
            {showViewModal && selectedQuotation && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[95vh] flex flex-col">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                            <div>
                                <h2 className="text-2xl font-bold text-white">Quotation Details</h2>
                                <p className="text-purple-100 text-sm mt-1">{selectedQuotation.quotationNumber}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <select
                                    value={selectedQuotation.status}
                                    onChange={(e) => {
                                        handleStatusChange(selectedQuotation._id, e.target.value);
                                        setShowViewModal(false);
                                    }}
                                    className="px-4 py-2 rounded-lg text-sm font-medium bg-white text-gray-800 border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-white"
                                >
                                    <option value="Draft">Draft</option>
                                    <option value="Sent">Sent</option>
                                    <option value="Accepted">Accepted</option>
                                    <option value="Rejected">Rejected</option>
                                    <option value="Expired">Expired</option>
                                </select>
                                <button
                                    onClick={() => setShowViewModal(false)}
                                    className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5 text-white" />
                                </button>
                            </div>
                        </div>

                        {/* Content - Scrollable */}
                        <div className="p-6 space-y-6 overflow-y-auto flex-1">
                            {/* Customer Information */}
                            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                <h3 className="text-lg font-semibold text-gray-800 mb-3">Customer Information</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Name</p>
                                        <p className="font-medium text-gray-800">{selectedQuotation.customerName}</p>
                                    </div>
                                    {selectedQuotation.customerEmail && (
                                        <div>
                                            <p className="text-sm text-gray-600">Email</p>
                                            <p className="font-medium text-gray-800">{selectedQuotation.customerEmail}</p>
                                        </div>
                                    )}
                                    {selectedQuotation.customerPhone && (
                                        <div>
                                            <p className="text-sm text-gray-600">Phone</p>
                                            <p className="font-medium text-gray-800">{selectedQuotation.customerPhone}</p>
                                        </div>
                                    )}
                                    {selectedQuotation.customerAddress && (
                                        <div>
                                            <p className="text-sm text-gray-600">Address</p>
                                            <p className="font-medium text-gray-800">{selectedQuotation.customerAddress}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Items */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800 mb-3">Items</h3>
                                <div className="border border-gray-200 rounded-lg overflow-hidden">
                                    <table className="w-full">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="text-left text-sm font-medium text-gray-600 px-4 py-3">Product</th>
                                                <th className="text-right text-sm font-medium text-gray-600 px-4 py-3">Quantity</th>
                                                <th className="text-right text-sm font-medium text-gray-600 px-4 py-3">Unit Price</th>
                                                <th className="text-right text-sm font-medium text-gray-600 px-4 py-3">Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {selectedQuotation.items?.map((item, index) => (
                                                <tr key={index}>
                                                    <td className="px-4 py-3 text-sm text-gray-800">{item.productName}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-800 text-right">{item.quantity}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-800 text-right">₹{item.unitPrice.toFixed(2)}</td>
                                                    <td className="px-4 py-3 text-sm font-medium text-gray-800 text-right">₹{item.subtotal.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Dates */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <p className="text-sm text-gray-600 mb-1">Quotation Date</p>
                                    <p className="font-medium text-gray-800">{new Date(selectedQuotation.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <p className="text-sm text-gray-600 mb-1">Valid Until</p>
                                    <p className="font-medium text-gray-800">{new Date(selectedQuotation.validUntil).toLocaleDateString()}</p>
                                </div>
                            </div>

                            {/* Notes */}
                            {selectedQuotation.notes && (
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-800 mb-2">Notes</h3>
                                    <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{selectedQuotation.notes}</p>
                                </div>
                            )}

                            {/* Total */}
                            <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4">
                                <div className="flex items-center justify-between">
                                    <p className="text-lg font-semibold text-gray-700">Total Amount</p>
                                    <p className="text-3xl font-bold text-purple-600">₹{selectedQuotation.totalAmount.toFixed(2)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 bg-gray-50 rounded-b-2xl flex justify-end">
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="px-6 py-2.5 bg-gray-900 text-white rounded-xl hover:shadow-lg transition-all font-medium"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white sticky top-0 z-10" style={{ borderTopRightRadius: '24px' }}>
                    <div className="px-8 py-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <h1 className="text-3xl font-semibold text-gray-800">Quotations</h1>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Search quotations..."
                                        className="pl-12 pr-4 py-2.5 w-80 rounded-full bg-gray-100 border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                                    />
                                </div>

                                <button
                                    onClick={() => setShowModal(true)}
                                    className="group flex items-center gap-2 bg-gradient-to-r from-gray-900 to-black text-white px-6 py-2.5 rounded-xl hover:shadow-lg transition-all shadow-md font-medium"
                                >
                                    <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    <span>New Quotation</span>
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
                            <p className="text-sm text-gray-600 mb-2">Total Value</p>
                            <p className="text-3xl font-bold text-gray-800">₹{stats.total.toFixed(2)}</p>
                            <p className="text-sm text-gray-500 mt-2">{stats.count} quotations</p>
                        </div>
                        <div className="bg-white rounded-2xl p-6 shadow-md">
                            <p className="text-sm text-gray-600 mb-2">Draft</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.draft}</p>
                            <p className="text-sm text-gray-500 mt-2">Pending review</p>
                        </div>
                        <div className="bg-white rounded-2xl p-6 shadow-md">
                            <p className="text-sm text-gray-600 mb-2">Sent</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.sent}</p>
                            <p className="text-sm text-blue-600 mt-2">Awaiting response</p>
                        </div>
                        <div className="bg-white rounded-2xl p-6 shadow-md">
                            <p className="text-sm text-gray-600 mb-2">Accepted</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.accepted}</p>
                            <p className="text-sm text-green-600 mt-2">Ready to convert</p>
                        </div>
                    </div>

                    {/* Quotations Table */}
                    <div className="bg-white rounded-2xl shadow-md">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-gray-800">All Quotations</h2>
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
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Quotation #</th>
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Customer</th>
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Date</th>
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Valid Until</th>
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Items</th>
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Amount</th>
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Status</th>
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                                                Loading quotations...
                                            </td>
                                        </tr>
                                    ) : filteredQuotations.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                                                No quotations found
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredQuotations.map((quotation) => (
                                            <tr key={quotation._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-medium text-gray-800">{quotation.quotationNumber}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-800">{quotation.customerName}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-600">
                                                        {new Date(quotation.createdAt).toLocaleDateString()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-600">
                                                        {new Date(quotation.validUntil).toLocaleDateString()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-800">{quotation.totalItems || quotation.items?.length || 0}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-medium text-gray-800">
                                                        ₹{(quotation.totalAmount || 0).toFixed(2)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <select
                                                        value={quotation.status}
                                                        onChange={(e) => handleStatusChange(quotation._id, e.target.value)}
                                                        className={`px-3 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${getStatusColor(quotation.status)}`}
                                                    >
                                                        <option value="Draft">Draft</option>
                                                        <option value="Sent">Sent</option>
                                                        <option value="Accepted">Accepted</option>
                                                        <option value="Rejected">Rejected</option>
                                                        <option value="Expired">Expired</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleView(quotation)}
                                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                            View
                                                        </button>
                                                        {quotation.status === 'Draft' && (
                                                            <button
                                                                onClick={() => handleDelete(quotation._id)}
                                                                className="text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-1"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                    </div>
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
