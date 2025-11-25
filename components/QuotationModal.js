import React, { useState, useEffect } from 'react';
import { X, Search } from 'lucide-react';

const QuotationModal = ({ isOpen, onClose, onSave, products = [] }) => {
    const [formData, setFormData] = useState({
        productId: '',
        productName: '',
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        customerAddress: '',
        quantity: 1,
        unitPrice: 0,
        totalAmount: 0,
        validUntil: '',
        notes: '',
    });

    const [errors, setErrors] = useState({});
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [showProductList, setShowProductList] = useState(false);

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

    // Set default valid until date (30 days from now)
    useEffect(() => {
        if (isOpen && !formData.validUntil) {
            const date = new Date();
            date.setDate(date.getDate() + 30);
            setFormData(prev => ({
                ...prev,
                validUntil: date.toISOString().split('T')[0]
            }));
        }
    }, [isOpen]);

    const handleProductSelect = (product) => {
        setFormData(prev => ({
            ...prev,
            productId: product.id,
            productName: product.name,
            unitPrice: product.price,
            totalAmount: product.price * prev.quantity,
        }));
        setSearchTerm(product.name);
        setShowProductList(false);

        if (errors.productId) {
            setErrors(prev => ({ ...prev, productId: '' }));
        }
    };

    const handleQuantityChange = (value) => {
        const quantity = parseInt(value) || 1;
        setFormData(prev => ({
            ...prev,
            quantity,
            totalAmount: prev.unitPrice * quantity
        }));
    };

    const handlePriceChange = (value) => {
        const unitPrice = parseFloat(value) || 0;
        setFormData(prev => ({
            ...prev,
            unitPrice,
            totalAmount: unitPrice * prev.quantity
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

    const validate = () => {
        const newErrors = {};
        if (!formData.productId) newErrors.productId = 'Please select a product';
        if (!formData.customerName.trim()) newErrors.customerName = 'Customer name is required';
        if (!formData.quantity || formData.quantity <= 0) newErrors.quantity = 'Valid quantity is required';
        if (!formData.unitPrice || formData.unitPrice <= 0) newErrors.unitPrice = 'Valid price is required';
        if (!formData.validUntil) newErrors.validUntil = 'Valid until date is required';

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
        date.setDate(date.getDate() + 30);
        setFormData({
            productId: '',
            productName: '',
            customerName: '',
            customerEmail: '',
            customerPhone: '',
            customerAddress: '',
            quantity: 1,
            unitPrice: 0,
            totalAmount: 0,
            validUntil: date.toISOString().split('T')[0],
            notes: '',
        });
        setSearchTerm('');
        setErrors({});
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4 flex items-center justify-between rounded-t-2xl sticky top-0 z-10">
                    <h2 className="text-2xl font-bold text-white">Create Quotation</h2>
                    <button
                        onClick={() => { resetForm(); onClose(); }}
                        className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-white" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="space-y-4">
                        {/* Product Search */}
                        <div className="relative">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Search Product <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onFocus={() => searchTerm && setShowProductList(true)}
                                    className={`w-full pl-10 pr-4 py-3 border ${errors.productId ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500`}
                                    placeholder="Search by product name or category..."
                                />
                            </div>
                            {errors.productId && <p className="text-red-500 text-sm mt-1">{errors.productId}</p>}

                            {/* Product Dropdown */}
                            {showProductList && filteredProducts.length > 0 && (
                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                    {filteredProducts.map((product) => (
                                        <button
                                            key={product.id}
                                            type="button"
                                            onClick={() => handleProductSelect(product)}
                                            className="w-full px-4 py-3 text-left hover:bg-purple-50 transition-colors border-b border-gray-100 last:border-b-0"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium text-gray-800">{product.name}</p>
                                                    <p className="text-sm text-gray-500">{product.category}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-semibold text-purple-600">₹{product.price}</p>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Selected Product Info */}
                        {formData.productId && (
                            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                                <p className="font-semibold text-gray-800">{formData.productName}</p>
                                <p className="text-sm text-gray-600">Base Price: ₹{products.find(p => p.id === formData.productId)?.price}</p>
                            </div>
                        )}

                        {/* Customer Information */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Customer Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="customerName"
                                    value={formData.customerName}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-2 border ${errors.customerName ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500`}
                                    placeholder="Enter customer name"
                                />
                                {errors.customerName && <p className="text-red-500 text-sm mt-1">{errors.customerName}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    name="customerEmail"
                                    value={formData.customerEmail}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="customer@email.com"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    name="customerPhone"
                                    value={formData.customerPhone}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="+1 234 567 8900"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Address
                                </label>
                                <input
                                    type="text"
                                    name="customerAddress"
                                    value={formData.customerAddress}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="Customer address"
                                />
                            </div>
                        </div>

                        {/* Quantity and Price */}
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Quantity <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={(e) => handleQuantityChange(e.target.value)}
                                    min="1"
                                    className={`w-full px-4 py-2 border ${errors.quantity ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500`}
                                    placeholder="1"
                                />
                                {errors.quantity && <p className="text-red-500 text-sm mt-1">{errors.quantity}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Unit Price <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="unitPrice"
                                    value={formData.unitPrice}
                                    onChange={(e) => handlePriceChange(e.target.value)}
                                    min="0"
                                    step="0.01"
                                    className={`w-full px-4 py-2 border ${errors.unitPrice ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500`}
                                    placeholder="0.00"
                                />
                                {errors.unitPrice && <p className="text-red-500 text-sm mt-1">{errors.unitPrice}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Valid Until <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="validUntil"
                                    value={formData.validUntil}
                                    onChange={handleChange}
                                    min={new Date().toISOString().split('T')[0]}
                                    className={`w-full px-4 py-2 border ${errors.validUntil ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500`}
                                />
                                {errors.validUntil && <p className="text-red-500 text-sm mt-1">{errors.validUntil}</p>}
                            </div>
                        </div>

                        {/* Notes */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Notes
                            </label>
                            <textarea
                                name="notes"
                                value={formData.notes}
                                onChange={handleChange}
                                rows="3"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="Additional notes or terms..."
                            />
                        </div>

                        {/* Total Amount Display */}
                        <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
                            <div className="flex items-center justify-between">
                                <p className="text-lg font-semibold text-gray-700">Total Amount:</p>
                                <p className="text-3xl font-bold text-purple-600">
                                    ₹{formData.totalAmount.toFixed(2)}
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
                            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:shadow-lg transition-all shadow-md font-medium"
                        >
                            Create Quotation
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default QuotationModal;
