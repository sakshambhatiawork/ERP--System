const Quotation = require('../models/Quotation');
const Product = require('../models/Product');

// @desc    Get all quotations
// @route   GET /api/quotations
// @access  Public
const getAllQuotations = async (req, res) => {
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

        const quotations = await Quotation.find(query)
            .populate('items.product', 'name category sku')
            .sort(sortOptions);

        res.status(200).json({
            success: true,
            count: quotations.length,
            data: quotations,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching quotations',
            error: error.message,
        });
    }
};

// @desc    Get single quotation
// @route   GET /api/quotations/:id
// @access  Public
const getQuotationById = async (req, res) => {
    try {
        const quotation = await Quotation.findById(req.params.id).populate(
            'items.product',
            'name category sku'
        );

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found',
            });
        }

        res.status(200).json({
            success: true,
            data: quotation,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching quotation',
            error: error.message,
        });
    }
};

// @desc    Create new quotation
// @route   POST /api/quotations
// @access  Public
const createQuotation = async (req, res) => {
    try {
        const { items, customerName, customerEmail, customerPhone, customerAddress, validUntil, notes } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one item is required',
            });
        }

        if (!validUntil) {
            return res.status(400).json({
                success: false,
                message: 'Valid until date is required',
            });
        }

        // Validate and prepare quotation items
        const quotationItems = [];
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

            quotationItems.push({
                product: product._id,
                productName: product.name,
                quantity: item.quantity,
                unitPrice,
                subtotal,
            });

            totalAmount += subtotal;
            totalItems += item.quantity;
        }

        // Create quotation
        const quotation = await Quotation.create({
            items: quotationItems,
            totalAmount,
            totalItems,
            customerName,
            customerEmail,
            customerPhone,
            customerAddress,
            validUntil: new Date(validUntil),
            notes,
        });

        res.status(201).json({
            success: true,
            message: 'Quotation created successfully',
            data: quotation,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating quotation',
            error: error.message,
        });
    }
};

// @desc    Update quotation status
// @route   PATCH /api/quotations/:id/status
// @access  Public
const updateQuotationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status',
            });
        }

        const quotation = await Quotation.findById(req.params.id);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found',
            });
        }

        quotation.status = status;
        await quotation.save();

        res.status(200).json({
            success: true,
            message: `Quotation status updated to ${status}`,
            data: quotation,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating quotation status',
            error: error.message,
        });
    }
};

// @desc    Delete quotation
// @route   DELETE /api/quotations/:id
// @access  Public
const deleteQuotation = async (req, res) => {
    try {
        const quotation = await Quotation.findById(req.params.id);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found',
            });
        }

        // Only allow deletion of Draft quotations
        if (quotation.status !== 'Draft') {
            return res.status(400).json({
                success: false,
                message: 'Only draft quotations can be deleted',
            });
        }

        await quotation.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Quotation deleted successfully',
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting quotation',
            error: error.message,
        });
    }
};

// @desc    Get accepted quotations
// @route   GET /api/quotations/accepted
// @access  Public
const getAcceptedQuotations = async (req, res) => {
    try {
        const quotations = await Quotation.find({ status: 'Accepted' })
            .populate('items.product', 'name category sku')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: quotations.length,
            data: quotations,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching accepted quotations',
            error: error.message,
        });
    }
};

module.exports = {
    getAllQuotations,
    getQuotationById,
    createQuotation,
    updateQuotationStatus,
    deleteQuotation,
    getAcceptedQuotations,
};
