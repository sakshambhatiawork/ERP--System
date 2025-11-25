const Supplier = require('../models/Supplier');
const PurchaseOrder = require('../models/PurchaseOrder');

// @desc    Get all suppliers
// @route   GET /api/suppliers
// @access  Public
const getAllSuppliers = async (req, res) => {
    try {
        const { status, search, sortBy } = req.query;

        let query = {};

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Search by name, company name, or email
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { companyName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }

        let sortOptions = {};
        if (sortBy === 'name') sortOptions = { name: 1 };
        else if (sortBy === 'orders') sortOptions = { totalOrders: -1 };
        else if (sortBy === 'spent') sortOptions = { totalAmountSpent: -1 };
        else sortOptions = { createdAt: -1 };

        const suppliers = await Supplier.find(query).sort(sortOptions);

        res.status(200).json({
            success: true,
            count: suppliers.length,
            data: suppliers,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching suppliers',
            error: error.message,
        });
    }
};

// @desc    Get single supplier
// @route   GET /api/suppliers/:id
// @access  Public
const getSupplierById = async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Supplier not found',
            });
        }

        // Get purchase order history for this supplier
        const purchaseOrders = await PurchaseOrder.find({ supplier: req.params.id })
            .sort({ createdAt: -1 })
            .limit(10);

        res.status(200).json({
            success: true,
            data: {
                supplier,
                recentOrders: purchaseOrders,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching supplier',
            error: error.message,
        });
    }
};

// @desc    Create new supplier
// @route   POST /api/suppliers
// @access  Public
const createSupplier = async (req, res) => {
    try {
        const {
            name,
            companyName,
            email,
            phone,
            address,
            contactPerson,
            taxId,
            paymentTerms,
            customPaymentTerms,
            creditLimit,
            notes,
        } = req.body;

        // Check if supplier with same email already exists
        const existingSupplier = await Supplier.findOne({ email });
        if (existingSupplier) {
            return res.status(400).json({
                success: false,
                message: 'Supplier with this email already exists',
            });
        }

        const supplier = await Supplier.create({
            name,
            companyName,
            email,
            phone,
            address,
            contactPerson,
            taxId,
            paymentTerms,
            customPaymentTerms,
            creditLimit,
            notes,
        });

        res.status(201).json({
            success: true,
            message: 'Supplier created successfully',
            data: supplier,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating supplier',
            error: error.message,
        });
    }
};

// @desc    Update supplier
// @route   PUT /api/suppliers/:id
// @access  Public
const updateSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Supplier not found',
            });
        }

        // Check if email is being changed and if it's already taken
        if (req.body.email && req.body.email !== supplier.email) {
            const existingSupplier = await Supplier.findOne({ email: req.body.email });
            if (existingSupplier) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already in use by another supplier',
                });
            }
        }

        const updatedSupplier = await Supplier.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        res.status(200).json({
            success: true,
            message: 'Supplier updated successfully',
            data: updatedSupplier,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error updating supplier',
            error: error.message,
        });
    }
};

// @desc    Delete supplier (soft delete - mark as inactive)
// @route   DELETE /api/suppliers/:id
// @access  Public
const deleteSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Supplier not found',
            });
        }

        // Check if supplier has any purchase orders
        const hasOrders = await PurchaseOrder.countDocuments({ supplier: req.params.id });

        if (hasOrders > 0) {
            // Soft delete - mark as inactive
            supplier.status = 'Inactive';
            await supplier.save();

            return res.status(200).json({
                success: true,
                message: 'Supplier marked as inactive (has existing purchase orders)',
                data: supplier,
            });
        }

        // Hard delete if no orders
        await supplier.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Supplier deleted successfully',
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting supplier',
            error: error.message,
        });
    }
};

// @desc    Get supplier statistics
// @route   GET /api/suppliers/:id/stats
// @access  Public
const getSupplierStats = async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: 'Supplier not found',
            });
        }

        // Get detailed statistics
        const orders = await PurchaseOrder.find({ supplier: req.params.id });

        const stats = {
            totalOrders: orders.length,
            totalSpent: orders.reduce((sum, order) => sum + order.totalAmount, 0),
            pendingOrders: orders.filter(o => o.status === 'Sent' || o.status === 'Confirmed').length,
            completedOrders: orders.filter(o => o.status === 'Received').length,
            cancelledOrders: orders.filter(o => o.status === 'Cancelled').length,
            averageOrderValue: orders.length > 0
                ? orders.reduce((sum, order) => sum + order.totalAmount, 0) / orders.length
                : 0,
        };

        res.status(200).json({
            success: true,
            data: {
                supplier,
                stats,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching supplier statistics',
            error: error.message,
        });
    }
};

module.exports = {
    getAllSuppliers,
    getSupplierById,
    createSupplier,
    updateSupplier,
    deleteSupplier,
    getSupplierStats,
};
