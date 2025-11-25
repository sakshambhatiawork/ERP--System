import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, AlertCircle, Eye, Trash2, X } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import PurchaseOrderModal from '../components/PurchaseOrderModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function PurchaseOrders() {
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [quotations, setQuotations] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [filteredPurchaseOrders, setFilteredPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedPO, setSelectedPO] = useState(null);
    const [alert, setAlert] = useState({ show: false, message: '', type: '' });

    useEffect(() => {
        fetchPurchaseOrders();
        fetchProducts();
        fetchQuotations();
        fetchSuppliers();
    }, []);

    useEffect(() => {
        filterPurchaseOrders();
    }, [purchaseOrders, searchTerm]);

    const fetchPurchaseOrders = async () => {
        try {
            const response = await fetch(`${API_URL}/purchase-orders`);
            const result = await response.json();
            const data = result.data || result;
            setPurchaseOrders(Array.isArray(data) ? data : []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching purchase orders:', error);
            showAlert('Failed to fetch purchase orders', 'error');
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

    const fetchQuotations = async () => {
        try {
            const response = await fetch(`${API_URL}/quotations/accepted`);
            const result = await response.json();
            const data = result.data || result;
            setQuotations(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching quotations:', error);
        }
    };

    const fetchSuppliers = async () => {
        try {
            const response = await fetch(`${API_URL}/suppliers`);
            const result = await response.json();
            const data = result.data || result;
            setSuppliers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching suppliers:', error);
        }
    };

    const filterPurchaseOrders = () => {
        if (searchTerm) {
            const filtered = purchaseOrders.filter(po =>
                po.supplierName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                po.poNumber?.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredPurchaseOrders(filtered);
        } else {
            setFilteredPurchaseOrders(purchaseOrders);
        }
    };

    const showAlert = (message, type) => {
        setAlert({ show: true, message, type });
        setTimeout(() => setAlert({ show: false, message: '', type: '' }), 3000);
    };

    const handleCreatePurchaseOrder = async (formData) => {
        try {
            // Transform items to match backend expected format
            const items = formData.items.map(item => ({
                product: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
            }));

            const response = await fetch(`${API_URL}/purchase-orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items,
                    supplierName: formData.supplierName,
                    supplierEmail: formData.supplierEmail,
                    supplierPhone: formData.supplierPhone,
                    supplierAddress: formData.supplierAddress,
                    expectedDeliveryDate: formData.expectedDeliveryDate,
                    notes: formData.notes,
                    quotationId: formData.quotationId || undefined,
                    supplierId: formData.supplierId || undefined,
                })
            });

            if (response.ok) {
                showAlert('Purchase order created successfully!', 'success');
                fetchPurchaseOrders();
                setShowModal(false);
            } else {
                const error = await response.json();
                showAlert(error.message || 'Failed to create purchase order', 'error');
            }
        } catch (error) {
            console.error('Error creating purchase order:', error);
            showAlert('Error creating purchase order', 'error');
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            const response = await fetch(`${API_URL}/purchase-orders/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                showAlert(`Purchase order status updated to ${newStatus}`, 'success');
                fetchPurchaseOrders();
                fetchProducts(); // Refresh products if status changed to Received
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
        if (!confirm('Are you sure you want to delete this purchase order?')) return;

        try {
            const response = await fetch(`${API_URL}/purchase-orders/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                showAlert('Purchase order deleted successfully', 'success');
                fetchPurchaseOrders();
            } else {
                const error = await response.json();
                showAlert(error.message || 'Failed to delete purchase order', 'error');
            }
        } catch (error) {
            console.error('Error deleting purchase order:', error);
            showAlert('Error deleting purchase order', 'error');
        }
    };

    const handleView = (po) => {
        setSelectedPO(po);
        setShowViewModal(true);
    };

    const stats = {
        total: filteredPurchaseOrders.reduce((sum, po) => sum + (po.totalAmount || 0), 0),
        count: filteredPurchaseOrders.length,
        draft: filteredPurchaseOrders.filter(po => po.status === 'Draft').length,
        sent: filteredPurchaseOrders.filter(po => po.status === 'Sent').length,
        received: filteredPurchaseOrders.filter(po => po.status === 'Received').length,
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Draft': return 'bg-gray-100 text-gray-700';
            case 'Sent': return 'bg-blue-100 text-blue-700';
            case 'Confirmed': return 'bg-purple-100 text-purple-700';
            case 'Received': return 'bg-green-100 text-green-700';
            case 'Cancelled': return 'bg-red-100 text-red-700';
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

            {/* Purchase Order Modal */}
            <PurchaseOrderModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSave={handleCreatePurchaseOrder}
                products={products}
                quotations={quotations}
                suppliers={suppliers}
            />

            {/* View Purchase Order Modal */}
            {showViewModal && selectedPO && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[95vh] flex flex-col">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                            <div>
                                <h2 className="text-2xl font-bold text-white">Purchase Order Details</h2>
                                <p className="text-green-100 text-sm mt-1">{selectedPO.poNumber}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <select
                                    value={selectedPO.status}
                                    onChange={(e) => {
                                        handleStatusChange(selectedPO._id, e.target.value);
                                        setShowViewModal(false);
                                    }}
                                    className="px-4 py-2 rounded-lg text-sm font-medium bg-white text-gray-800 border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-white"
                                >
                                    <option value="Draft">Draft</option>
                                    <option value="Sent">Sent</option>
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Received">Received</option>
                                    <option value="Cancelled">Cancelled</option>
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
                            {/* Supplier Information */}
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                <h3 className="text-lg font-semibold text-gray-800 mb-3">Supplier Information</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Name</p>
                                        <p className="font-medium text-gray-800">{selectedPO.supplierName}</p>
                                    </div>
                                    {selectedPO.supplierEmail && (
                                        <div>
                                            <p className="text-sm text-gray-600">Email</p>
                                            <p className="font-medium text-gray-800">{selectedPO.supplierEmail}</p>
                                        </div>
                                    )}
                                    {selectedPO.supplierPhone && (
                                        <div>
                                            <p className="text-sm text-gray-600">Phone</p>
                                            <p className="font-medium text-gray-800">{selectedPO.supplierPhone}</p>
                                        </div>
                                    )}
                                    {selectedPO.supplierAddress && (
                                        <div>
                                            <p className="text-sm text-gray-600">Address</p>
                                            <p className="font-medium text-gray-800">{selectedPO.supplierAddress}</p>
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
                                            {selectedPO.items?.map((item, index) => (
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
                                    <p className="text-sm text-gray-600 mb-1">Order Date</p>
                                    <p className="font-medium text-gray-800">{new Date(selectedPO.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <p className="text-sm text-gray-600 mb-1">Expected Delivery</p>
                                    <p className="font-medium text-gray-800">{new Date(selectedPO.expectedDeliveryDate).toLocaleDateString()}</p>
                                </div>
                                {selectedPO.actualDeliveryDate && (
                                    <div className="bg-green-50 rounded-lg p-4">
                                        <p className="text-sm text-gray-600 mb-1">Actual Delivery</p>
                                        <p className="font-medium text-gray-800">{new Date(selectedPO.actualDeliveryDate).toLocaleDateString()}</p>
                                    </div>
                                )}
                            </div>

                            {/* Notes */}
                            {selectedPO.notes && (
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-800 mb-2">Notes</h3>
                                    <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{selectedPO.notes}</p>
                                </div>
                            )}

                            {/* Total */}
                            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
                                <div className="flex items-center justify-between">
                                    <p className="text-lg font-semibold text-gray-700">Total Amount</p>
                                    <p className="text-3xl font-bold text-green-600">₹{selectedPO.totalAmount.toFixed(2)}</p>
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
                                <h1 className="text-3xl font-semibold text-gray-800">Purchase Orders</h1>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Search purchase orders..."
                                        className="pl-12 pr-4 py-2.5 w-80 rounded-full bg-gray-100 border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                                    />
                                </div>

                                <button
                                    onClick={() => setShowModal(true)}
                                    className="group flex items-center gap-2 bg-gradient-to-r from-gray-900 to-black text-white px-6 py-2.5 rounded-xl hover:shadow-lg transition-all shadow-md font-medium"
                                >
                                    <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    <span>New Purchase Order</span>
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
                            <p className="text-sm text-gray-500 mt-2">{stats.count} orders</p>
                        </div>
                        <div className="bg-white rounded-2xl p-6 shadow-md">
                            <p className="text-sm text-gray-600 mb-2">Draft</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.draft}</p>
                            <p className="text-sm text-gray-500 mt-2">Pending review</p>
                        </div>
                        <div className="bg-white rounded-2xl p-6 shadow-md">
                            <p className="text-sm text-gray-600 mb-2">Sent</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.sent}</p>
                            <p className="text-sm text-blue-600 mt-2">Awaiting confirmation</p>
                        </div>
                        <div className="bg-white rounded-2xl p-6 shadow-md">
                            <p className="text-sm text-gray-600 mb-2">Received</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.received}</p>
                            <p className="text-sm text-green-600 mt-2">Stock updated</p>
                        </div>
                    </div>

                    {/* Purchase Orders Table */}
                    <div className="bg-white rounded-2xl shadow-md">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-gray-800">All Purchase Orders</h2>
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
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">PO #</th>
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Supplier</th>
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Date</th>
                                        <th className="text-left text-sm font-medium text-gray-600 px-6 py-4">Expected Delivery</th>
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
                                                Loading purchase orders...
                                            </td>
                                        </tr>
                                    ) : filteredPurchaseOrders.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                                                No purchase orders found
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredPurchaseOrders.map((po) => (
                                            <tr key={po._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-medium text-gray-800">{po.poNumber}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-800">{po.supplierName}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-600">
                                                        {new Date(po.createdAt).toLocaleDateString()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-600">
                                                        {new Date(po.expectedDeliveryDate).toLocaleDateString()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-800">{po.totalItems || po.items?.length || 0}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-medium text-gray-800">
                                                        ₹{(po.totalAmount || 0).toFixed(2)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <select
                                                        value={po.status}
                                                        onChange={(e) => handleStatusChange(po._id, e.target.value)}
                                                        className={`px-3 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${getStatusColor(po.status)}`}
                                                    >
                                                        <option value="Draft">Draft</option>
                                                        <option value="Sent">Sent</option>
                                                        <option value="Confirmed">Confirmed</option>
                                                        <option value="Received">Received</option>
                                                        <option value="Cancelled">Cancelled</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => handleView(po)}
                                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                            View
                                                        </button>
                                                        {po.status === 'Draft' && (
                                                            <button
                                                                onClick={() => handleDelete(po._id)}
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
