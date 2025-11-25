import React, { useState, useEffect } from 'react';
import { X, Search, Plus, Trash2, Link as LinkIcon } from 'lucide-react';

const PurchaseOrderModal = ({ isOpen, onClose, onSave, products = [], quotations = [], suppliers = [] }) => {
    const [formData, setFormData] = useState({
        items: [],
        supplierId: '',
        supplierName: '',
        supplierEmail: '',
        supplierPhone: '',
        supplierAddress: '',
        expectedDeliveryDate: '',
        notes: '',
        quotationId: '',
    });

    const [currentItem, setCurrentItem] = useState({
        productId: '',
        productName: '',
        quantity: 1,
        unitPrice: 0,
    });

    const [errors, setErrors] = useState({});
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [showProductList, setShowProductList] = useState(false);
    const [selectedQuotation, setSelectedQuotation] = useState(null);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [useManualSupplier, setUseManualSupplier] = useState(false);

    useEffect(() => {
        if (searchTerm) {
            const filtered = products.filter(p =>
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.category.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredProducts(filtered);
            setShowProductList(true);
        } else {
            setFilteredProducts([]);
            setShowProductList(false);
        }
    }, [searchTerm, products]);

    // Set default expected delivery date (7 days from now)
    useEffect(() => {
        if (isOpen && !formData.expectedDeliveryDate) {
            const date = new Date();
            date.setDate(date.getDate() + 7);
            setFormData(prev => ({
                ...prev,
                expectedDeliveryDate: date.toISOString().split('T')[0]
            }));
        }
    }, [isOpen]);

    const handleQuotationSelect = (e) => {
        const quotationId = e.target.value;

        if (!quotationId) {
            setSelectedQuotation(null);
            setFormData(prev => ({
                ...prev,
                items: [],
                quotationId: '',
                notes: '',
            }));
            return;
        }

        const quotation = quotations.find(q => q._id === quotationId);
        if (quotation) {
            setSelectedQuotation(quotation);

            // Auto-populate items from quotation
            const items = quotation.items.map(item => ({
                productId: item.product._id || item.product,
                productName: item.productName,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                subtotal: item.subtotal,
            }));

            setFormData(prev => ({
                ...prev,
                items,
                quotationId: quotation._id,
                notes: `Linked to Quotation: ${quotation.quotationNumber}`,
            }));
        }
    };

    const handleSupplierSelect = (e) => {
        const supplierId = e.target.value;

        if (!supplierId || supplierId === 'manual') {
            setSelectedSupplier(null);
            setUseManualSupplier(true);
            setFormData(prev => ({
                ...prev,
                supplierId: '',
                supplierName: '',
                supplierEmail: '',
                supplierPhone: '',
                supplierAddress: '',
            }));
            return;
        }

        const supplier = suppliers.find(s => s._id === supplierId);
        if (supplier) {
            setSelectedSupplier(supplier);
            setUseManualSupplier(false);

            // Auto-populate supplier details
            setFormData(prev => ({
                ...prev,
                supplierId: supplier._id,
                supplierName: supplier.name,
                supplierEmail: supplier.email,
                supplierPhone: supplier.phone,
                supplierAddress: supplier.fullAddress || `${supplier.address?.street || ''}, ${supplier.address?.city || ''}, ${supplier.address?.state || ''} ${supplier.address?.zipCode || ''}`.trim(),
            }));
        }
    };

    const handleProductSelect = (product) => {
        setCurrentItem({
            productId: product.id,
            productName: product.name,
            quantity: 1,
            unitPrice: product.price,
        });
        setSearchTerm(product.name);
        setShowProductList(false);
    };

    const handleAddItem = () => {
        if (!currentItem.productId) {
            setErrors({ ...errors, product: 'Please select a product' });
            return;
        }

        if (currentItem.quantity <= 0) {
            setErrors({ ...errors, quantity: 'Quantity must be greater than 0' });
            return;
        }

        const subtotal = currentItem.unitPrice * currentItem.quantity;
        const newItem = { ...currentItem, subtotal };

        setFormData(prev => ({
            ...prev,
            items: [...prev.items, newItem]
        }));

        // Reset current item
        setCurrentItem({
            productId: '',
            productName: '',
            quantity: 1,
            unitPrice: 0,
        });
        setSearchTerm('');
        setErrors({});
    };

    const handleRemoveItem = (index) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleCurrentItemChange = (field, value) => {
        setCurrentItem(prev => {
            const updated = { ...prev, [field]: value };
            if (field === 'quantity' || field === 'unitPrice') {
                const qty = field === 'quantity' ? parseFloat(value) || 0 : prev.quantity;
                const price = field === 'unitPrice' ? parseFloat(value) || 0 : prev.unitPrice;
                updated.quantity = qty;
                updated.unitPrice = price;
            }
            return updated;
        });
    };

    const validate = () => {
        const newErrors = {};
        if (formData.items.length === 0) newErrors.items = 'At least one item is required';
        if (!formData.supplierId && !formData.supplierName.trim()) newErrors.supplierName = 'Please select a supplier or enter supplier details';
        if (!formData.expectedDeliveryDate) newErrors.expectedDeliveryDate = 'Expected delivery date is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            onSave(formData);
            resetForm();
        }
    };

    const resetForm = () => {
        const date = new Date();
        date.setDate(date.getDate() + 7);
        setFormData({
            items: [],
            supplierName: '',
            supplierEmail: '',
            supplierPhone: '',
            supplierAddress: '',
            expectedDeliveryDate: date.toISOString().split('T')[0],
            notes: '',
            quotationId: '',
        });
        setCurrentItem({
            productId: '',
            productName: '',
            quantity: 1,
            unitPrice: 0,
        });
        setSearchTerm('');
        setSelectedQuotation(null);
        setErrors({});
    };

    const totalAmount = formData.items.reduce((sum, item) => sum + item.subtotal, 0);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-4 flex items-center justify-between rounded-t-2xl sticky top-0 z-10">
                    <h2 className="text-2xl font-bold text-white">Create Purchase Order</h2>
                    <button
                        onClick={() => { resetForm(); onClose(); }}
                        className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-white" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="space-y-6">
                        {/* Quotation Selection */}
                        {quotations.length > 0 && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <LinkIcon className="w-5 h-5 text-blue-600" />
                                    <label className="text-sm font-medium text-gray-700">
                                        Quotation
                                    </label>
                                </div>
                                <select
                                    value={formData.quotationId}
                                    onChange={handleQuotationSelect}
                                    className="w-full px-4 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">-- Select Accepted Quotation --</option>
                                    {quotations.map(q => (
                                        <option key={q._id} value={q._id}>
                                            {q.quotationNumber} - {q.customerName} - ₹{q.totalAmount.toFixed(2)}
                                        </option>
                                    ))}
                                </select>
                                {selectedQuotation && (
                                    <div className="mt-3 text-sm text-gray-600">
                                        <p><strong>Customer:</strong> {selectedQuotation.customerName}</p>
                                        <p><strong>Items:</strong> {selectedQuotation.items.length}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Supplier Selection */}
                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                                <label className="text-sm font-medium text-gray-700">
                                    Supplier
                                </label>
                            </div>
                            <select
                                value={selectedSupplier ? selectedSupplier._id : (useManualSupplier ? 'manual' : '')}
                                onChange={handleSupplierSelect}
                                className="w-full px-4 py-2 border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 mb-3"
                            >
                                <option value="">-- Select Supplier --</option>
                                {suppliers.filter(s => s.status === 'Active').map(s => (
                                    <option key={s._id} value={s._id}>
                                        {s.name} {s.companyName ? `(${s.companyName})` : ''} - {s.email}
                                    </option>
                                ))}
                                <option value="manual">✏️ Enter Manually</option>
                            </select>

                            {selectedSupplier && (
                                <div className="bg-white rounded-lg p-3 border border-purple-200">
                                    <p className="text-sm text-gray-600"><span className="font-medium">Company:</span> {selectedSupplier.companyName || 'N/A'}</p>
                                    <p className="text-sm text-gray-600"><span className="font-medium">Email:</span> {selectedSupplier.email}</p>
                                    <p className="text-sm text-gray-600"><span className="font-medium">Phone:</span> {selectedSupplier.phone}</p>
                                    <p className="text-sm text-gray-600"><span className="font-medium">Payment Terms:</span> {selectedSupplier.paymentTerms}</p>
                                </div>
                            )}
                        </div>

                        {/* Add Item Section - Only show if no quotation selected */}
                        {!selectedQuotation && (
                            <div className="border border-gray-200 rounded-lg p-4">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Add Items</h3>

                                <div className="grid grid-cols-12 gap-4 items-end">
                                    {/* Product Search */}
                                    <div className="col-span-5 relative">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Product <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                            <input
                                                type="text"
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                onFocus={() => searchTerm && setShowProductList(true)}
                                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                                placeholder="Search product..."
                                            />
                                        </div>
                                        {showProductList && filteredProducts.length > 0 && (
                                            <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                                {filteredProducts.map((product) => (
                                                    <button
                                                        key={product.id}
                                                        type="button"
                                                        onClick={() => handleProductSelect(product)}
                                                        className="w-full px-4 py-2 text-left hover:bg-green-50 transition-colors border-b border-gray-100 last:border-b-0"
                                                    >
                                                        <p className="font-medium text-gray-800">{product.name}</p>
                                                        <p className="text-sm text-gray-500">₹{product.price}</p>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Quantity */}
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Quantity
                                        </label>
                                        <input
                                            type="number"
                                            value={currentItem.quantity}
                                            onChange={(e) => handleCurrentItemChange('quantity', e.target.value)}
                                            min="1"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        />
                                    </div>

                                    {/* Unit Price */}
                                    <div className="col-span-3">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Unit Price
                                        </label>
                                        <input
                                            type="number"
                                            value={currentItem.unitPrice}
                                            onChange={(e) => handleCurrentItemChange('unitPrice', e.target.value)}
                                            min="0"
                                            step="0.01"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        />
                                    </div>

                                    {/* Add Button */}
                                    <div className="col-span-2">
                                        <button
                                            type="button"
                                            onClick={handleAddItem}
                                            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Plus className="w-4 h-4" />
                                            Add
                                        </button>
                                    </div>
                                </div>
                                {errors.product && <p className="text-red-500 text-sm mt-2">{errors.product}</p>}
                            </div>
                        )}

                        {/* Items List */}
                        {formData.items.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800 mb-3">Order Items</h3>
                                <div className="border border-gray-200 rounded-lg overflow-hidden">
                                    <table className="w-full">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="text-left text-sm font-medium text-gray-600 px-4 py-3">Product</th>
                                                <th className="text-right text-sm font-medium text-gray-600 px-4 py-3">Quantity</th>
                                                <th className="text-right text-sm font-medium text-gray-600 px-4 py-3">Unit Price</th>
                                                <th className="text-right text-sm font-medium text-gray-600 px-4 py-3">Subtotal</th>
                                                {!selectedQuotation && (
                                                    <th className="text-center text-sm font-medium text-gray-600 px-4 py-3">Action</th>
                                                )}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {formData.items.map((item, index) => (
                                                <tr key={index}>
                                                    <td className="px-4 py-3 text-sm text-gray-800">{item.productName}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-800 text-right">{item.quantity}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-800 text-right">₹{item.unitPrice.toFixed(2)}</td>
                                                    <td className="px-4 py-3 text-sm font-medium text-gray-800 text-right">₹{item.subtotal.toFixed(2)}</td>
                                                    {!selectedQuotation && (
                                                        <td className="px-4 py-3 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveItem(index)}
                                                                className="text-red-600 hover:text-red-800"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {errors.items && <p className="text-red-500 text-sm mt-2">{errors.items}</p>}
                            </div>
                        )}

                        {/* Supplier Information */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Supplier Information</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Supplier Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="supplierName"
                                        value={formData.supplierName}
                                        onChange={handleChange}
                                        className={`w-full px-4 py-2 border ${errors.supplierName ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500`}
                                        placeholder="Enter supplier name"
                                    />
                                    {errors.supplierName && <p className="text-red-500 text-sm mt-1">{errors.supplierName}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        name="supplierEmail"
                                        value={formData.supplierEmail}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        placeholder="supplier@email.com"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Phone
                                    </label>
                                    <input
                                        type="tel"
                                        name="supplierPhone"
                                        value={formData.supplierPhone}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        placeholder="+1 234 567 8900"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Address
                                    </label>
                                    <input
                                        type="text"
                                        name="supplierAddress"
                                        value={formData.supplierAddress}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        placeholder="Supplier address"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Delivery Date and Notes */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Expected Delivery <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="expectedDeliveryDate"
                                    value={formData.expectedDeliveryDate}
                                    onChange={handleChange}
                                    min={new Date().toISOString().split('T')[0]}
                                    className={`w-full px-4 py-2 border ${errors.expectedDeliveryDate ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500`}
                                />
                                {errors.expectedDeliveryDate && <p className="text-red-500 text-sm mt-1">{errors.expectedDeliveryDate}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Notes
                                </label>
                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    rows="1"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    placeholder="Additional notes..."
                                />
                            </div>
                        </div>

                        {/* Total Amount Display */}
                        <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg">
                            <div className="flex items-center justify-between">
                                <p className="text-lg font-semibold text-gray-700">Total Amount:</p>
                                <p className="text-3xl font-bold text-green-600">
                                    ₹{totalAmount.toFixed(2)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={() => { resetForm(); onClose(); }}
                            className="px-6 py-2.5 bg-white border-2 border-gray-300 text-gray-700 rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-lg transition-all shadow-md font-medium"
                        >
                            Create Purchase Order
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PurchaseOrderModal;
