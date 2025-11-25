const Sale = require('../models/Sale');
const Product = require('../models/Product');
const SerialNumber = require('../models/SerialNumber');
const mongoose = require('mongoose');

// @desc    Get all sales
// @route   GET /api/sales
// @access  Public
const getAllSales = async (req, res) => {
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
    
    const sales = await Sale.find(query)
      .populate('items.product', 'name category sku')
      .sort(sortOptions);
    
    res.status(200).json({
      success: true,
      count: sales.length,
      data: sales,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching sales',
      error: error.message,
    });
  }
};

// @desc    Get single sale
// @route   GET /api/sales/:id
// @access  Public
const getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id).populate(
      'items.product',
      'name category sku'
    );
    
    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found',
      });
    }
    
    res.status(200).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching sale',
      error: error.message,
    });
  }
};

// @desc    Create new sale
// @route   POST /api/sales
// @access  Public
const createSale = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { items, customerName, customerEmail, paymentMethod, notes, customerPhone } = req.body;
    
    if (!items || items.length === 0) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'At least one item is required',
      });
    }
    
    // Validate and prepare sale items
    const saleItems = [];
    let totalAmount = 0;
    let totalItems = 0;
    
    for (const item of items) {
      const product = await Product.findById(item.product).session(session);
      
      if (!product) {
        await session.abortTransaction();
        return res.status(404).json({
          success: false,
          message: `Product with ID ${item.product} not found`,
        });
      }
      
      if (!product.isActive) {
        await session.abortTransaction();
        return res.status(400).json({
          success: false,
          message: `Product ${product.name} is not active`,
        });
      }

      // Handle serial number tracked products
      if (product.isSerialTracked) {
        if (!item.serialNumbers || item.serialNumbers.length !== item.quantity) {
          await session.abortTransaction();
          return res.status(400).json({
            success: false,
            message: `Product ${product.name} requires ${item.quantity} serial number(s)`,
          });
        }

        // Validate all serial numbers
        for (const serialId of item.serialNumbers) {
          const serial = await SerialNumber.findById(serialId).session(session);
          
          if (!serial) {
            await session.abortTransaction();
            return res.status(404).json({
              success: false,
              message: `Serial number not found`,
            });
          }

          if (serial.status !== 'in_stock') {
            await session.abortTransaction();
            return res.status(400).json({
              success: false,
              message: `Serial number ${serial.serialNumber} is not available (status: ${serial.status})`,
            });
          }

          if (serial.product.toString() !== product._id.toString()) {
            await session.abortTransaction();
            return res.status(400).json({
              success: false,
              message: `Serial number ${serial.serialNumber} does not belong to ${product.name}`,
            });
          }
        }
      } else {
        // Non-serialized products - check quantity
        if (product.quantity < item.quantity) {
          await session.abortTransaction();
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${product.name}. Available: ${product.quantity}, Requested: ${item.quantity}`,
          });
        }
      }
      
      // Update product quantity
      product.quantity -= item.quantity;
      await product.save({ session });
      
      // Prepare sale item
      const subtotal = product.price * item.quantity;
      saleItems.push({
        product: product._id,
        productName: product.name,
        quantity: item.quantity,
        priceAtSale: product.price,
        subtotal,
        serialNumbers: item.serialNumbers || [],
      });
      
      totalAmount += subtotal;
      totalItems += item.quantity;
    }
    
    // Create sale
    const sale = await Sale.create(
      [
        {
          items: saleItems,
          totalAmount,
          totalItems,
          customerName,
          customerEmail,
          paymentMethod,
          notes,
        },
      ],
      { session }
    );

    // Mark serial numbers as sold
    for (const item of items) {
      if (item.serialNumbers && item.serialNumbers.length > 0) {
        for (const serialId of item.serialNumbers) {
          await SerialNumber.findByIdAndUpdate(
            serialId,
            {
              status: 'sold',
              saleDate: new Date(),
              sale: sale[0]._id,
              customer: {
                name: customerName,
                email: customerEmail,
                phone: customerPhone,
              },
            },
            { session }
          );
        }
      }
    }
    
    await session.commitTransaction();
    
    res.status(201).json({
      success: true,
      message: 'Sale created successfully and inventory updated',
      data: sale[0],
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: 'Error creating sale',
      error: error.message,
    });
  } finally {
    session.endSession();
  }
};

// @desc    Update sale status
// @route   PATCH /api/sales/:id/status
// @access  Public
const updateSaleStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { status } = req.body;
    
    if (!['Completed', 'Cancelled', 'Refunded'].includes(status)) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }
    
    const sale = await Sale.findById(req.params.id).session(session);
    
    if (!sale) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Sale not found',
      });
    }
    
    const oldStatus = sale.status;
    
    // If cancelling or refunding a completed sale, restore inventory
    if (
      (status === 'Cancelled' || status === 'Refunded') &&
      oldStatus === 'Completed'
    ) {
      for (const item of sale.items) {
        await Product.findByIdAndUpdate(
          item.product,
          { $inc: { quantity: item.quantity } },
          { session }
        );
      }
    }
    
    sale.status = status;
    await sale.save({ session });
    
    await session.commitTransaction();
    
    res.status(200).json({
      success: true,
      message: `Sale status updated to ${status}`,
      data: sale,
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({
      success: false,
      message: 'Error updating sale status',
      error: error.message,
    });
  } finally {
    session.endSession();
  }
};

module.exports = {
  getAllSales,
  getSaleById,
  createSale,
  updateSaleStatus,
};
