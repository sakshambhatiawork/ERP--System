const PurchaseOrder = require('../models/PurchaseOrder');
const Product = require('../models/Product');
const mongoose = require('mongoose');

// @desc    Get all purchase orders
// @route   GET /api/purchase-orders
// @access  Public
const getAllPurchaseOrders = async (req, res) => {
    try {
        const { status, startDate, endDate, sortBy } = req.query;

        let query = {};

        if (status) {
            query.status = status;
        }

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        let sortOptions = {};
        if (sortBy === 'amount') sortOptions = { totalAmount: -1 };
        else sortOptions = { createdAt: -1 };

        const purchaseOrders = await PurchaseOrder.find(query)
            .populate('items.product', 'name category sku')
            .populate('supplier', 'name companyName email phone')
            .sort(sortOptions);

        res.status(200).json({
            success: true,
            count: purchaseOrders.length,
            data: purchaseOrders,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching purchase orders',
            error: error.message,
        });
    }
};

// @desc    Get single purchase order
// @route   GET /api/purchase-orders/:id
// @access  Public
const getPurchaseOrderById = async (req, res) => {
    try {
        const purchaseOrder = await PurchaseOrder.findById(req.params.id)
            .populate('items.product', 'name category sku')
            .populate('supplier', 'name companyName email phone address paymentTerms');

        if (!purchaseOrder) {
            return res.status(404).json({
                success: false,
                message: 'Purchase order not found',
            });
        }

        res.status(200).json({
            success: true,
            data: purchaseOrder,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching purchase order',
            error: error.message,
        });
    }
};

// @desc    Create new purchase order
// @route   POST /api/purchase-orders
// @access  Public
const createPurchaseOrder = async (req, res) => {
    try {
        const { items, supplierName, supplierEmail, supplierPhone, supplierAddress, expectedDeliveryDate, notes, quotationId, supplierId } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one item is required',
            });
        }

        if (!expectedDeliveryDate) {
            return res.status(400).json({
                success: false,
                message: 'Expected delivery date is required',
            });
        }

        // Validate quotation if provided
        let quotationRef = null;
        if (quotationId) {
            const Quotation = require('../models/Quotation');
            const quotation = await Quotation.findById(quotationId);

            if (!quotation) {
                return res.status(404).json({
                    success: false,
                    message: 'Quotation not found',
                });
            }

            if (quotation.status !== 'Accepted') {
                return res.status(400).json({
                    success: false,
                    message: 'Only accepted quotations can be linked to purchase orders',
                });
            }

            quotationRef = quotationId;
        }

        // Validate supplier if provided
        let supplierRef = null;
        if (supplierId) {
            const Supplier = require('../models/Supplier');
            const supplier = await Supplier.findById(supplierId);

            if (!supplier) {
                return res.status(404).json({
                    success: false,
                    message: 'Supplier not found',
                });
            }

            if (supplier.status !== 'Active') {
                return res.status(400).json({
                    success: false,
                    message: 'Only active suppliers can be used for purchase orders',
                });
            }

            supplierRef = supplierId;
        }

        // Validate and prepare purchase order items
        const poItems = [];
        let totalAmount = 0;
        let totalItems = 0;

        for (const item of items) {
            const product = await Product.findById(item.product);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: `Product with ID ${item.product} not found`,
                });
            }

            const unitPrice = item.unitPrice || product.price;
            const subtotal = unitPrice * item.quantity;

            poItems.push({
                product: product._id,
                productName: product.name,
                quantity: item.quantity,
                unitPrice,
                subtotal,
            });

            totalAmount += subtotal;
            totalItems += item.quantity;
        }

        // Create purchase order
        const purchaseOrder = await PurchaseOrder.create({
            items: poItems,
            totalAmount,
            totalItems,
            supplierName,
            supplierEmail,
            supplierPhone,
            supplierAddress,
            expectedDeliveryDate: new Date(expectedDeliveryDate),
            notes,
            quotation: quotationRef,
            supplier: supplierRef,
        });

        // Update supplier performance metrics if supplier is linked
        if (supplierRef) {
            const Supplier = require('../models/Supplier');
            await Supplier.findByIdAndUpdate(supplierRef, {
                $inc: {
                    totalOrders: 1,
                    totalAmountSpent: totalAmount,
                },
            });
        }

        res.status(201).json({
            success: true,
            message: 'Purchase order created successfully',
            data: purchaseOrder,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating purchase order',
            error: error.message,
        });
    }
};

// @desc    Update purchase order status
// @route   PATCH /api/purchase-orders/:id/status
// @access  Public
const updatePurchaseOrderStatus = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { status, actualDeliveryDate } = req.body;

        if (!['Draft', 'Sent', 'Confirmed', 'Received', 'Cancelled'].includes(status)) {
            await session.abortTransaction();
            return res.status(400).json({
                success: false,
                message: 'Invalid status',
            });
        }

        const purchaseOrder = await PurchaseOrder.findById(req.params.id).session(session);

        if (!purchaseOrder) {
            await session.abortTransaction();
            return res.status(404).json({
                success: false,
                message: 'Purchase order not found',
            });
        }

        const oldStatus = purchaseOrder.status;

        // If marking as received, update inventory
        if (status === 'Received' && oldStatus !== 'Received') {
            for (const item of purchaseOrder.items) {
                await Product.findByIdAndUpdate(
                    item.product,
                    { $inc: { quantity: item.quantity } },
                    { session }
                );
            }

            if (actualDeliveryDate) {
                purchaseOrder.actualDeliveryDate = new Date(actualDeliveryDate);
            } else {
                purchaseOrder.actualDeliveryDate = new Date();
            }
        }

        purchaseOrder.status = status;
        await purchaseOrder.save({ session });

        await session.commitTransaction();

        res.status(200).json({
            success: true,
            message: `Purchase order status updated to ${status}${status === 'Received' ? ' and inventory updated' : ''}`,
            data: purchaseOrder,
        });
    } catch (error) {
        await session.abortTransaction();
        res.status(500).json({
            success: false,
            message: 'Error updating purchase order status',
            error: error.message,
        });
    } finally {
        session.endSession();
    }
};

// @desc    Delete purchase order
// @route   DELETE /api/purchase-orders/:id
// @access  Public
const deletePurchaseOrder = async (req, res) => {
    try {
        const purchaseOrder = await PurchaseOrder.findById(req.params.id);

        if (!purchaseOrder) {
            return res.status(404).json({
                success: false,
                message: 'Purchase order not found',
            });
        }

        // Only allow deletion of Draft purchase orders
        if (purchaseOrder.status !== 'Draft') {
            return res.status(400).json({
                success: false,
                message: 'Only draft purchase orders can be deleted',
            });
        }

        await purchaseOrder.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Purchase order deleted successfully',
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting purchase order',
            error: error.message,
        });
    }
};

module.exports = {
    getAllPurchaseOrders,
    getPurchaseOrderById,
    createPurchaseOrder,
    updatePurchaseOrderStatus,
    deletePurchaseOrder,
};
